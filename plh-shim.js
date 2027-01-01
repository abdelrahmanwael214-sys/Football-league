// plh-shim.js - the Firestore-shaped API the app already uses, backed by Supabase Postgres.
//
// The app talks to Firestore through one write layer (addDoc/setDoc/updateDoc/deleteDoc
// wrappers) and one read layer (plhWatch -> onSnapshot), so this module only has to
// provide the same names with the same shapes. Screens do not change.
//
// Design notes that matter when reading this file:
//  * A row holds the document twice: `data` jsonb is the document exactly as Firestore
//    held it, the columns are a projection used by indexes, RLS and the SQL functions.
//    Reads come from `data`; writes keep both in step.
//  * Timestamps travel as {"__type":"timestamp","iso":...} in jsonb and are turned back
//    into Timestamp-shaped objects ({seconds, nanoseconds, toDate()}) on the way out,
//    because the app calls .seconds and .toDate() on them.
//  * Realtime is polling. Twelve players do not need websockets, and a poll cannot
//    desynchronise a mirror the way a delta stream can.

/* v317: the data layer is versioned with the page — a cached copy of this file under a new
   index.html was silently writing rows without their document (presence looked dead). */
const PLH_SHIM_V = (() => { try { return new URL(import.meta.url).searchParams.get('v') || ''; } catch (e) { return ''; } })();
/* v394: خريطة الجداول بتتحمّل بنفس نسخة الصفحة — قبل كده كان الرقم مكتوب بالإيد ويفضل قديم للأبد */
const { MAP } = await import('./map.js' + (PLH_SHIM_V ? '?v=' + encodeURIComponent(PLH_SHIM_V) : ''));

// ---------------------------------------------------------------------------
// config
// ---------------------------------------------------------------------------
export const CFG = {
  url: '',                  // https://<ref>.supabase.co
  key: '',                  // publishable/anon key
  getToken: async () => '', // returns the Firebase ID token, or '' when signed out
  pollMs: 5000,
  lightPlayers: false,   // v401: قراءة قائمة اللاعبين بدون الحقل الثقيل squad (نفس الصفوف، أعمدة أقل)
  lightSettings: false,  // v700: قراءة إعدادات التطبيق من غير صف اللوجو (44 كيلو في كل قراءة)
  lightPosts: false,     // v701: قائمة البوستات بالصورة المصغّرة — الصورة الكاملة تتقرا لما البوست يتفتح
  readOnly: false,          // true = refuse every write (a demo or a rehearsal against real data)
  fs: null,                 // the real Firestore module, for the collections that stay there
  fsOnly: [],               // collections the shim sends to Firestore instead of Postgres
  shadow: [],               // collections written to both (the coach reads them from Firestore)
  sinkUnmapped: false,      // true = a collection with no table reads empty and swallows writes
                            //        instead of throwing (a rehearsal build touches one database only)
  log: (...a) => { try { console.warn('[shim]', ...a); } catch (e) {} },
};

export function configure(cfg) { Object.assign(CFG, cfg); return CFG; }

// Columns the SQL functions own. They are read from the column, not from `data`,
// so a server-side points change shows up even before `data` is patched.
const OWNED = {
  players: ['points', 'free_packs', 'owned_frames', 'active_frame_id', 'gold_frame',
            'custom_title', 'custom_title_expires_at', 'certificates', 'trophies'],
  packs: ['opened_counts'],
  market_prices: ['price', 'prev_close', 'day_open', 'day_key', 'day_match_pct', 'day_demand_pct', 'series'],
  quiz_attempts: ['status', 'score', 'points', 'paid'],
  predictions: ['status', 'won', 'points_paid'],
};

const specOf = (name) => MAP[name] || null;

// ---------------------------------------------------------------------------
// value conversion
// ---------------------------------------------------------------------------
function makeTimestamp(iso) {
  const ms = Date.parse(iso);
  const t = {
    seconds: Math.floor(ms / 1000),
    nanoseconds: (ms % 1000) * 1e6,
    toDate: () => new Date(ms),
    toMillis: () => ms,
    toJSON: () => ({ __type: 'timestamp', iso }),
    isEqual: (o) => !!o && o.toMillis && o.toMillis() === ms,
  };
  return t;
}

function isTimestampLike(v) {
  return !!v && typeof v === 'object' && typeof v.toMillis === 'function';
}

function toIso(v) {
  if (v == null || v === '') return null;
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v.toISOString();
  if (typeof v.getTime === 'function' && typeof v.getTime() === 'function' && typeof v.getSeconds === 'function') {
    const d = v.getTime(); return isNaN(d) ? null : new Date(d).toISOString();
  }
  if (isTimestampLike(v)) return new Date(v.toMillis()).toISOString();
  if (typeof v === 'number') return new Date(v).toISOString();
  if (typeof v === 'string') {
    const d = Date.parse(v);
    return isNaN(d) ? null : new Date(d).toISOString();
  }
  if (v && v.__type === 'timestamp' && v.iso) return v.iso;
  if (v && typeof v.seconds === 'number') return new Date(v.seconds * 1000).toISOString();
  return null;
}

function toCol(type, v) {
  if (v === undefined) return undefined;
  if (v === null) return null;
  switch (type) {
    case 'num': { const n = Number(v); return isNaN(n) ? null : n; }
    case 'int': { const n = Math.trunc(Number(v)); return isNaN(n) ? null : n; }
    case 'bool': return !!v && v !== 'false';
    case 'json': return v;
    case 'ts': return toIso(v);
    default: return typeof v === 'string' ? v : (v == null ? null : String(v));
  }
}

// document -> jsonb-safe value (timestamps become markers, sentinels resolve)
function normalise(v, nowIso) {
  if (v && v.__op === 'serverTimestamp') return { __type: 'timestamp', iso: nowIso };
  if (v && v.__op === 'increment') return { __op: 'increment', n: Number(v.n) || 0 };
  if (v && v.__op === 'arrayUnion') return { __op: 'arrayUnion', a: v.a };
  if (isTimestampLike(v)) return { __type: 'timestamp', iso: new Date(v.toMillis()).toISOString() };
  if (v instanceof Date) return { __type: 'timestamp', iso: isNaN(v.getTime()) ? null : v.toISOString() };
  if (v && typeof v === 'object' && typeof v.getTime === 'function') {
    const ms = v.getTime();
    if (!isNaN(ms)) return { __type: 'timestamp', iso: new Date(ms).toISOString() };
  }
  if (Array.isArray(v)) return v.map((x) => normalise(x, nowIso));
  if (v && typeof v === 'object') {
    const out = {};
    for (const k of Object.keys(v)) out[k] = normalise(v[k], nowIso);
    return out;
  }
  return v;
}

// jsonb -> document value (markers become Timestamp-shaped objects)
function revive(v) {
  if (Array.isArray(v)) return v.map(revive);
  if (v && typeof v === 'object') {
    if (v.__type === 'timestamp' && v.iso) return makeTimestamp(v.iso);
    const out = {};
    for (const k of Object.keys(v)) out[k] = revive(v[k]);
    return out;
  }
  return v;
}

// ---------------------------------------------------------------------------
// refs
// ---------------------------------------------------------------------------
let idCounter = 0;
function newId() {
  idCounter += 1;
  const rnd = (globalThis.crypto && crypto.randomUUID)
    ? crypto.randomUUID().replace(/-/g, '').slice(0, 20)
    : Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  return rnd;
}

export function getFirestore() { return { __pg: true }; }

export function collection(_db, name) {
  return { type: 'collection', id: null, path: name, __col: name };
}

export function doc(a, b, c) {
  if (a && a.type === 'collection') {           // doc(collectionRef[, id])
    const id = b != null ? String(b) : newId();
    return { type: 'doc', id, path: a.__col + '/' + id, __col: a.__col };
  }
  const name = String(b);                        // doc(db, 'players'[, id])
  const id = c != null ? String(c) : newId();
  return { type: 'doc', id, path: name + '/' + id, __col: name };
}

export function query(ref, ...constraints) {
  return { ...ref, __q: constraints.filter(Boolean) };
}
export const where = (field, op, value) => ({ __c: 'where', field, op, value });
export const orderBy = (field, dir) => ({ __c: 'orderBy', field, dir: dir || 'asc' });
export const limit = (n) => ({ __c: 'limit', n });
export const startAt = () => null;
export const startAfter = () => null;

export const increment = (n) => ({ __op: 'increment', n });
export const arrayUnion = (a) => ({ __op: 'arrayUnion', a: Array.isArray(a) ? a : [a] });
export const serverTimestamp = () => ({ __op: 'serverTimestamp' });

// ---------------------------------------------------------------------------
// http
// ---------------------------------------------------------------------------
/* v606: التوكن بيتطلب مرة واحدة. قبل كده كل قراءة كانت بتطلب getIdToken من Firebase،
   وطلبين في نفس اللحظة كانوا بيعملوا refresh مرتين (~360ms لكل واحد) قبل أي كتابة. */
let __TK = { v: '', at: 0 };
let __TK_INFLIGHT = null;
async function token(force) {
  const now = Date.now();
  if (!force && __TK.v && (now - __TK.at) < 45000) return __TK.v;
  if (__TK_INFLIGHT) return __TK_INFLIGHT;
  __TK_INFLIGHT = (async () => {
    try {
      const v = (await CFG.getToken(!!force)) || '';
      if (v) __TK = { v, at: Date.now() };
      return v;
    } catch (e) { return ''; }
    finally { __TK_INFLIGHT = null; }
  })();
  return __TK_INFLIGHT;
}

/* v400: نفس القراءة بالظبط اللي بتتطلب في نفس اللحظة بتتنفذ مرة واحدة — كان بيحصل players?select=* مرتين */
const PLH_INFLIGHT = new Map();
/* v696: كاش قراءة قصير. الـ polling كان بيعيد نفس القراءات كل ٥ ثواني، وده كان بيضاعف
   الـ egress عشرات المرات من غير أي فايدة. النافذة ٣٠ ثانية، وأي كتابة من الجهاز ده
   بتمسح الكاش فورًا، والبومة بتتمسح كمان مع أي تحديث قسري — فالنقط والترتيب بيتحدّثوا
   مع أول تغيير، وبحد أقصى نص دقيقة لو التغيير جاي من جهاز تاني. */
const PLH_GETCACHE = new Map();
const PLH_GET_TTL_MS = 60000;
export function clearReadCache() { try { PLH_GETCACHE.clear(); } catch (e) {} }
async function http(method, path, { body, prefer, retry = true, forceToken = false } = {}) {
  if (method === 'GET' && body === undefined) {
    const c = PLH_GETCACHE.get(path);
    if (c && (Date.now() - c.at) < PLH_GET_TTL_MS) {
      try { return JSON.parse(c.json); } catch (e) { PLH_GETCACHE.delete(path); }
    }
    const k = path;
    const hit = PLH_INFLIGHT.get(k);
    if (hit) return hit;
    const p = httpRaw(method, path, { body, prefer, retry, forceToken });
    PLH_INFLIGHT.set(k, p);
    try { return await p; } finally { PLH_INFLIGHT.delete(k); }
  }
  return httpRaw(method, path, { body, prefer, retry, forceToken });
}
async function httpRaw(method, path, { body, prefer, retry = true, forceToken = false } = {}) {
  const tk = await token(forceToken);
  const headers = {
    apikey: CFG.key,
    Authorization: 'Bearer ' + (tk || CFG.key),
    'Content-Type': 'application/json',
  };
  if (prefer) headers.Prefer = prefer;
  const res = await fetch(CFG.url + path, {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body),
  });
  /* v703 (غير منشور): ٤٠٢ معناها إن المشروع اتقفل مؤقتاً (الحصة خلصت). بنقولها للشاشة
     بحدث واحد، وبنرمي خطأ معناه «الخدمة واقفة» بدل ما نرجّع صفر أو جدول فاضي.
     الكاشات والبيانات المعروضة بتفضل زي ما هي — مفيش تصفير ومفيش فقدان للي اللاعب كتبه. */
  if (res.status === 402) {
    try { if (!window.__PLH_DOWN) { window.__PLH_DOWN = true; window.dispatchEvent(new CustomEvent('plh:serviceDown')); } } catch (e) {}
    const down = new Error('plh-shim: 402 service unavailable');
    down.status = 402; down.serviceDown = true;
    throw down;
  }
  try { if (typeof window !== 'undefined' && window.__PLH_DOWN) { window.__PLH_DOWN = false; window.dispatchEvent(new CustomEvent('plh:serviceUp')); } } catch (e) {}
  if (res.status === 401 && retry) {
    // the ID token expires hourly; ask for a fresh one once
    try { await CFG.getToken(true); } catch (e) {}
    return httpRaw(method, path, { body, prefer, retry: false });
  }
  const text = await res.text();
  if (method !== 'GET' && !String(path).startsWith('/rest/v1/rpc/')) {
    try { PLH_GETCACHE.clear(); } catch (e) {}
    try { PLH_POLL.token = null; } catch (e) {}
  }
  if (!res.ok) {
    let msg = text;
    try { msg = JSON.parse(text).message || text; } catch (e) {}
    /* v485: رد HTML مش JSON معناه إن الطلب ماراحش لـ PostgREST أصلاً (راوت غلط أو 404 من الاستضافة).
       التفاصيل التقنية بتتسجل في الكونسول بس، واللي بيوصل الشاشة جملة عربي قصيرة. */
    const _isHtml = /^\s*<(?:!doctype|html)/i.test(String(text || ''));
    if (_isHtml) {
      try { CFG.log('non-JSON response', method, path, res.status, String(text).slice(0, 120)); } catch (e) {}
      if (retry) {
        try { await new Promise((r) => setTimeout(r, 400)); } catch (e) {}
        return httpRaw(method, path, { body, prefer, retry: false, forceToken: true });
      }
      const err = new Error('plh-shim ' + method + ' ' + path.split('?')[0] + ': ' + res.status + ' non-json');
      err.status = res.status; err.nonJson = true;
      throw err;
    }
    /* v361: التوكن ساعات بيكو منتهي والسيرفر بيرد «unauthenticated» — بنجدد مرة ونعيد */
    if (method === 'GET' && res.ok && text) {
    try { PLH_GETCACHE.set(path, { at: Date.now(), json: text }); } catch (e) {}
  }
  if (retry && /unauthenticated/i.test(String(msg))) {
      try { await CFG.getToken(true); } catch (e) {}
      return http(method, path, { body, prefer, retry: false, forceToken: true });
    }
    const err = new Error('plh-shim ' + method + ' ' + path.split('?')[0] + ': ' + res.status + ' ' + msg);
    err.status = res.status;
    throw err;
  }
  return text ? JSON.parse(text) : null;
}

function colOf(spec, field) {
  const hit = spec && spec.cols.find((c) => Array.isArray(c[1]) ? c[1].includes(field) : c[1] === field);
  return hit ? hit[0] : null;
}

function typeOf(spec, col) {
  const hit = spec && spec.cols.find((c) => c[0] === col);
  return hit ? hit[2] : 'text';
}

function filtersFor(name, spec, ref) {
  const parts = [];
  const order = [];
  let lim = null;
  for (const c of (ref && ref.__q) || []) {
    if (!c) continue;
    if (c.__c === 'where') {
      const col = colOf(spec, c.field);
      const key = col || ('data->>' + c.field);
      const v = c.value;
      if (c.op === '==') parts.push(key + '=eq.' + enc(v));
      else if (c.op === '!=') parts.push(key + '=neq.' + enc(v));
      else if (c.op === '>') parts.push(key + '=gt.' + enc(v));
      else if (c.op === '>=') parts.push(key + '=gte.' + enc(v));
      else if (c.op === '<') parts.push(key + '=lt.' + enc(v));
      else if (c.op === '<=') parts.push(key + '=lte.' + enc(v));
      else if (c.op === 'in') parts.push(key + '=in.(' + (v || []).map(enc).join(',') + ')');
      else if (c.op === 'array-contains') parts.push('data->' + c.field + '=cs.' + enc(JSON.stringify([v])));
      else CFG.log('unsupported where op', c.op, c.field);
    } else if (c.__c === 'orderBy') {
      const col = colOf(spec, c.field);
      order.push((col || ('data->>' + c.field)) + '.' + (c.dir === 'desc' ? 'desc' : 'asc'));
    } else if (c.__c === 'limit') {
      lim = c.n;
    }
  }
  return { parts, order, lim };
}

function enc(v) {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'boolean') return String(v);
  return encodeURIComponent(String(v));
}

// ---------------------------------------------------------------------------
// row <-> document
// ---------------------------------------------------------------------------
function rowToDoc(name, spec, row) {
  const data = spec.hasData && row.data && typeof row.data === 'object' ? revive(row.data) : {};
  const docOut = { ...data };
  const owned = OWNED[name] || [];
  for (const [col, fields, type] of spec.cols) {
    const list = Array.isArray(fields) ? fields : [fields];
    const field = list[0];
    if (field === 'id' || col === spec.id) continue;
    const raw = row[col];
    if (raw === undefined) continue;
    const present = list.find((f) => f in docOut);
    if (present && !owned.includes(col)) continue; // data wins unless the column owns it
    if (raw === null) { if (!present) continue; docOut[present] = null; continue; }
    docOut[present || field] = type === 'ts' ? makeTimestamp(raw) : raw;
  }
  docOut.id = row[spec.id];
  return { id: String(row[spec.id]), data: docOut };
}

function docToRow(name, spec, docData, nowIso) {
  const row = {};
  for (const [col, fields, type] of spec.cols) {
    const list = Array.isArray(fields) ? fields : [fields];
    if (list[0] === 'id' || col === spec.id) continue;
    const field = list.find((f) => f in docData);
    if (!field) continue;
    const raw = docData[field];
    /* v315: a sentinel (increment / arrayUnion / serverTimestamp) stays a sentinel until the
       write is resolved — converting it here turned it into null and the insert was refused. */
    if (raw && typeof raw === 'object' && raw.__op) { row[col] = raw; continue; }
    const v = toCol(type, raw);
    if (v === undefined) continue;
    /* v315: an empty string in a foreign key is "no relation", not a key of "" (409 FK). */
    if (type === 'text' && /_id$/.test(col) && v === '') { row[col] = null; continue; }
    row[col] = v;
  }
  if (spec.hasData) {
    const full = normalise(docData, nowIso);
    delete full.id;
    row.data = full;
  }
  return row;
}

function refuseWrite(what, name) {
  const e = new Error('plh-shim: read-only build, ' + what + ' on ' + name + ' was blocked');
  e.code = 'READ_ONLY';
  CFG.log(e.message);
  throw e;
}

// ---------------------------------------------------------------------------
// reads
// ---------------------------------------------------------------------------
function snapOf(docs) {
  return {
    docs,
    size: docs.length,
    empty: docs.length === 0,
    forEach: (fn) => docs.forEach(fn),
    docChanges: () => [],
    metadata: { fromCache: false, hasPendingWrites: false },
  };
}

function sinkRead(name, id) {
  CFG.log('no table for ' + name + ' — treated as empty');
  if (id != null) return { id, exists: () => false, data: () => undefined, ref: { id, path: name + '/' + id } };
  return snapOf([]);
}

const wrap = (name, d) => ({ id: d.id, data: () => d.data, exists: () => true, ref: { id: d.id, path: name + '/' + d.id } });


// ---------------------------------------------------------------------------
// v719: incremental reads for the three tables that cost the most egress.
// First load is a full fetch (exactly today's behaviour). After that a cheap
// id+updated_at list says what moved, and only those rows are fetched.
// Anything unexpected — no cache, a rejected token, a big share of rows moving,
// a storage failure — falls back to the full fetch.
// ---------------------------------------------------------------------------
const SYNC_TABLES = {
  posts_light:   { tokTable: 'posts',        tokCols: 'id,updated_at' },
  players_light: { tokTable: 'players',      tokCols: 'id,updated_at' },
  comp_matches:  { tokTable: 'comp_matches', tokCols: 'id,updated_at' },
};
const SYNC_VER = 'v2';
const SYNC_RECONCILE_MS = 10 * 60 * 1000;   // reconcile the id list this often so a delete cannot hide
const syncKey = (t) => 'plh_sync_' + SYNC_VER + '_' + t;
function syncRead(t) {
  try {
    const raw = localStorage.getItem(syncKey(t));
    if (!raw) return null;
    const o = JSON.parse(raw);
    if (!o || o.v !== SYNC_VER || !Array.isArray(o.rows) || !Array.isArray(o.tok)) return null;
    return o;
  } catch (e) { return null; }
}
function syncWrite(t, tok, rows, mx) {
  try { localStorage.setItem(syncKey(t), JSON.stringify({ v: SYNC_VER, at: Date.now(), mx: String(mx || ''), tok, rows })); return true; }
  catch (e) { CFG.log('sync: cache full, staying on full fetches'); return false; }
}
async function syncProbe(s) {
  const r = await http('GET', '/rest/v1/' + s.tokTable + '?select=updated_at&order=updated_at.desc.nullslast&limit=1');
  if (!Array.isArray(r)) return null;
  return r.length ? String(r[0].updated_at || '') : '';
}
async function syncIncremental(readTable) {
  const s = SYNC_TABLES[readTable];
  const cache = syncRead(readTable);
  if (!cache) return null;                                   // first load on this device: full fetch
  const mx = await syncProbe(s);
  if (mx === null) return null;                              // probe failed: full fetch
  const fresh = (Date.now() - Number(cache.at || 0)) < SYNC_RECONCILE_MS;
  if (fresh && String(cache.mx || '') === mx) return { rows: cache.rows };   // nothing moved
  const tok = await http('GET', '/rest/v1/' + s.tokTable + '?select=' + s.tokCols);
  if (!Array.isArray(tok)) return null;
  const prev = new Map(cache.tok.map((r) => [String(r.id), String(r.updated_at || '')]));
  const now = new Map(tok.map((r) => [String(r.id), String(r.updated_at || '')]));
  const added = [], changed = [];
  for (const [id, t] of now) { if (!prev.has(id)) added.push(id); else if (prev.get(id) !== t) changed.push(id); }
  const removed = new Set();
  for (const id of prev.keys()) if (!now.has(id)) removed.add(id);
  if (!added.length && !changed.length && !removed.size) { syncWrite(readTable, tok, cache.rows, mx); return { rows: cache.rows }; }
  const need = added.concat(changed);
  if (need.length > 40 || need.length > Math.ceil(now.size * 0.4)) return null;   // too much moved: full fetch
  let fresh_rows = [];
  if (need.length) {
    const q = need.map((x) => '"' + String(x).replace(/"/g, '') + '"').join(',');
    fresh_rows = await http('GET', '/rest/v1/' + readTable + '?select=*&id=in.(' + q + ')');
    if (!Array.isArray(fresh_rows)) return null;
  }
  const byId = new Map();
  for (const r of cache.rows) byId.set(String(r.id), r);
  for (const id of removed) byId.delete(String(id));
  for (const r of fresh_rows) byId.set(String(r.id), r);
  const rows = Array.from(byId.values());
  syncWrite(readTable, tok, rows, mx);
  return { rows, tok };
}

export async function getDocs(ref) {
  const name = ref.__col;
  if (CFG.fsOnly.includes(name) && CFG.fs) return CFG.fs.getDocs(CFG.fs.collection(CFG.fs.getFirestore(), name));   /* v388: مرجع الشيم مايتسلمش للـ SDK */
  const spec = specOf(name);
  if (!spec) { if (CFG.sinkUnmapped) return sinkRead(name); throw new Error('plh-shim: no table for collection ' + name); }
  const { parts, order, lim } = filtersFor(name, spec, ref);
  const readTable = (name === 'players' && CFG.lightPlayers) ? 'players_light'
    : (name === 'app_settings' && CFG.lightSettings) ? 'app_settings_light'
    : (name === 'posts' && CFG.lightPosts) ? 'posts_light' : spec.table;
  let path = '/rest/v1/' + readTable + '?select=*';
  for (const p of parts) path += '&' + p;
  if (order.length) path += '&order=' + order.join(',');
  if (lim) path += '&limit=' + lim;
  const _plain = !parts.length && !order.length && !lim && !!SYNC_TABLES[readTable];
  if (_plain) {
    try {
      const inc = await syncIncremental(readTable);
      if (inc) return snapOf(inc.rows.map((r) => wrap(name, rowToDoc(name, spec, r))));
    } catch (e) { CFG.log('sync: full fetch — ' + ((e && e.message) || e)); }
  }
  const rows = await http('GET', path);
  if (_plain && Array.isArray(rows)) {
    try {
      const t = await http('GET', '/rest/v1/' + SYNC_TABLES[readTable].tokTable + '?select=' + SYNC_TABLES[readTable].tokCols);
      const mx = await syncProbe(SYNC_TABLES[readTable]);
      if (Array.isArray(t) && mx !== null) syncWrite(readTable, t, rows, mx);
    } catch (e) {}
  }
  return snapOf((rows || []).map((r) => wrap(name, rowToDoc(name, spec, r))));
}

export async function getDoc(ref) {
  const name = ref.__col;
  if (CFG.fsOnly.includes(name) && CFG.fs) return CFG.fs.getDoc(fsRef(name, ref.id));
  const spec = specOf(name);
  if (!spec) { if (CFG.sinkUnmapped) return sinkRead(name, ref.id); throw new Error('plh-shim: no table for collection ' + name); }
  const readTable = (name === 'players' && CFG.lightPlayers) ? 'players_light' : spec.table;
  const rows = await http('GET', '/rest/v1/' + readTable + '?select=*&' + spec.id + '=eq.' + enc(ref.id) + '&limit=1');
  const row = (rows || [])[0];
  if (!row) {
    return { id: ref.id, exists: () => false, data: () => undefined, ref };
  }
  const d = rowToDoc(name, spec, row);
  return wrap(name, d);
}

// ---------------------------------------------------------------------------
// writes
// ---------------------------------------------------------------------------
async function readRow(name, spec, id) {
  const rows = await http('GET', '/rest/v1/' + spec.table + '?select=*&' + spec.id + '=eq.' + enc(id) + '&limit=1');
  return (rows || [])[0] || null;
}

function resolveSentinels(row, existing, incsOut) {
  const nowIso = new Date().toISOString();
  const out = { ...row };
  for (const k of Object.keys(out)) {
    const v = out[k];
    if (v && typeof v === 'object' && v.__op === 'increment') {
      /* v394: الزيادة بتحصل في SQL (plh_incr) مش على العميل — قراءة قديمة كانت بتضيّع تغيير من جهازين */
      if (incsOut) { incsOut[k] = Number(v.n || 0); delete out[k]; }
      else { out[k] = Number(v.n || 0); }   /* مستند جديد: الزيادة من صفر */
    } else if (v && typeof v === 'object' && v.__op === 'arrayUnion') {
      const base = Array.isArray((existing || {})[k]) ? existing[k] : [];
      out[k] = Array.from(new Set([...base, ...v.a]));
    } else if (v && typeof v === 'object' && v.__op === 'serverTimestamp') {
      /* v315: a timestamp sentinel becomes the current time — it used to reach the column raw. */
      out[k] = nowIso;
    } else if (v && typeof v === 'object' && v.__op === 'delete') {
      delete out[k];
    }
  }
  return { row: out, nowIso };
}

/* Firestore writes may use dotted field paths ("trophyBonus.manual"); expand them
   into nested maps so the row keeps the same shape Firestore would have written. */
function expandDotted(obj) {
  const flat = {}; const deep = [];
  for (const k of Object.keys(obj || {})) {
    if (k.includes('.')) deep.push([k.split('.'), obj[k]]);
    else flat[k] = obj[k];
  }
  return { flat, deep };
}
function applyDeep(target, parts, v) {
  let cur = target;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (!cur[p] || typeof cur[p] !== 'object' || Array.isArray(cur[p])) cur[p] = {};
    cur = cur[p];
  }
  cur[parts[parts.length - 1]] = v;
  return target;
}

async function put(name, spec, id, docData, { merge }) {
  const nowIso = new Date().toISOString();
  /* v315: append-only tables (bigint identity id) must not receive the random doc id, and
     must not be looked up by it — that cast fails and the row then lands with a broken key. */
  const existing = spec.autoId ? null : await readRow(name, spec, id);
  const { flat, deep } = expandDotted(docData);
  let finalDoc;
  if (merge && existing) {
    const base = rowToDoc(name, spec, existing).data;
    finalDoc = { ...base, ...flat };
  } else {
    finalDoc = { ...flat };
  }
  for (const [parts, v] of deep) applyDeep(finalDoc, parts, v);
  let row = docToRow(name, spec, finalDoc, nowIso);
  if (!spec.autoId) row[spec.id] = id;
  const incs = {};
  if (existing) {
    const resolved = resolveSentinels(row, existing, incs);
    row = resolved.row;
    /* v316: sentinels inside the stored document are resolved on UPDATE too, against the
       document that is already there — an arrayUnion field was being stored as a raw object. */
    if (spec.hasData && row.data && typeof row.data === 'object') {
      const baseDoc = (existing && existing.data && typeof existing.data === 'object') ? revive(existing.data) : {};
      row.data = resolveSentinels(row.data, baseDoc, incs).row;
    }
    /* v315: an UPDATE never sends a null timestamp — created_at is not ours to clear. */
    for (const k of Object.keys(row)) { if (row[k] == null && /(_at)$/.test(k)) delete row[k]; }
    /* v394: return=minimal كان بيخلي تحديث مستند مش موجود يعدّي كنجاح (204 من غير أي صف) */
    const _patched = await http('PATCH', '/rest/v1/' + spec.table + '?' + spec.id + '=eq.' + enc(id), { body: row, prefer: 'return=representation' });
    if (Array.isArray(_patched) && _patched.length === 0) throw new Error('plh-shim: no row updated for ' + name + '/' + id);
    if (Object.keys(incs || {}).length) await http('POST', '/rest/v1/rpc/plh_incr', { body: { p_table: spec.table, p_id: id, p_incs: incs } });
  } else {
    /* v313: a create never sends an empty timestamp column — a not-null created_at with no
       value was refusing the whole insert (the buy request hit this: 400 null value in
       column "created_at"). Sent values are left alone; only empty ones get now(). */
    for (const [col, , type] of spec.cols) { if (type === 'ts' && (row[col] == null || row[col] === '')) row[col] = nowIso; }
    /* v315: sentinels inside the stored document are resolved too, so an arrayUnion field with
       no column is stored as an array and not as {"a":[…],"__op":"arrayUnion"}. */
    if (spec.hasData && row.data && typeof row.data === 'object') row.data = resolveSentinels(row.data, null).row;
    const resolved = resolveSentinels(row, null);
    row = resolved.row;
    await http('POST', '/rest/v1/' + spec.table, { body: [row], prefer: 'return=minimal' });
  }
  return { id, path: name + '/' + id };
}


/* v383: الكتابة على Firestore (fsOnly) كانت بتمرّر مرجع الشيم زي ما هو للـ SDK الحقيقي،
   فيرجّع "Expected type 'ta', but it was a custom Object object". بنبني المرجع والقيم من الـ SDK نفسه. */
function fsRef(name, id) {
  return CFG.fs.doc(CFG.fs.getFirestore(), name, id);
}
function fsValue(v) {
  if (v === null || v === undefined) return v;
  if (typeof v !== 'object') return v;
  if (v instanceof Date) return v;
  if (v._methodName) return v;
  if (Array.isArray(v)) return v.map(fsValue);
  if (v.__op === 'serverTimestamp') return CFG.fs.serverTimestamp ? CFG.fs.serverTimestamp() : v;
  if (v.__op === 'increment') return CFG.fs.increment ? CFG.fs.increment(Number(v.n) || 0) : v;
  if (v.__op === 'arrayUnion') return CFG.fs.arrayUnion ? CFG.fs.arrayUnion.apply(null, Array.isArray(v.a) ? v.a : [v.a]) : v;
  if (v.__op === 'delete') return CFG.fs.deleteField ? CFG.fs.deleteField() : v;
  if (v.__op) return v;
  const o = {};
  Object.keys(v).forEach((k) => { o[k] = fsValue(v[k]); });
  return o;
}

function shadowWrite(name, fn) {
  if (!CFG.fs || !CFG.shadow.includes(name)) return;
  try {
    const p = fn(CFG.fs);
    if (p && p.catch) p.catch((e) => CFG.log('shadow write failed', name, e && e.message));
  } catch (e) { CFG.log('shadow write failed', name, e && e.message); }
}

export async function setDoc(ref, data, opts) {
  if (CFG.readOnly) refuseWrite('set', ref.__col);
  const name = ref.__col;
  if (CFG.fsOnly.includes(name) && CFG.fs) return CFG.fs.setDoc(fsRef(name, ref.id), fsValue(data || {}), opts);
  const spec = specOf(name);
  if (!spec) { if (CFG.sinkUnmapped) { CFG.log('write to ' + name + ' ignored (no table)'); return null; } throw new Error('plh-shim: no table for collection ' + name); }
  const r = await put(name, spec, ref.id, data || {}, { merge: !!(opts && opts.merge) });
  shadowWrite(name, (fs) => fs.setDoc(fs.doc(fs.getFirestore(), name, ref.id), fsValue(data || {}), opts));
  return r;
}

export async function updateDoc(ref, patch) {
  if (CFG.readOnly) refuseWrite('update', ref.__col);
  const name = ref.__col;
  if (CFG.fsOnly.includes(name) && CFG.fs) return CFG.fs.updateDoc(fsRef(name, ref.id), fsValue(patch || {}));
  const spec = specOf(name);
  if (!spec) { if (CFG.sinkUnmapped) { CFG.log('write to ' + name + ' ignored (no table)'); return null; } throw new Error('plh-shim: no table for collection ' + name); }
  const r = await put(name, spec, ref.id, patch || {}, { merge: true });
  shadowWrite(name, (fs) => fs.updateDoc(fs.doc(fs.getFirestore(), name, ref.id), fsValue(patch || {})));
  return r;
}

export async function addDoc(ref, data) {
  if (CFG.readOnly) refuseWrite('add', ref.__col);
  const name = ref.__col;
  if (CFG.fsOnly.includes(name) && CFG.fs) {
    const r = CFG.fs.doc(CFG.fs.collection(CFG.fs.getFirestore(), name));
    await CFG.fs.setDoc(r, fsValue(data || {}));
    return r;
  }
  const spec = specOf(name);
  if (!spec) { if (CFG.sinkUnmapped) { CFG.log('write to ' + name + ' ignored (no table)'); return null; } throw new Error('plh-shim: no table for collection ' + name); }
  const id = newId();
  const r = await put(name, spec, id, data || {}, { merge: false });
  shadowWrite(name, (fs) => fs.addDoc(fs.collection(fs.getFirestore(), name), fsValue(data || {})));
  return r;
}

export async function deleteDoc(ref) {
  if (CFG.readOnly) refuseWrite('delete', ref.__col);
  const name = ref.__col;
  if (CFG.fsOnly.includes(name) && CFG.fs) return CFG.fs.deleteDoc(fsRef(name, ref.id));
  const spec = specOf(name);
  if (!spec) { if (CFG.sinkUnmapped) { CFG.log('write to ' + name + ' ignored (no table)'); return null; } throw new Error('plh-shim: no table for collection ' + name); }
  await http('DELETE', '/rest/v1/' + spec.table + '?' + spec.id + '=eq.' + enc(ref.id), { prefer: 'return=minimal' });
  shadowWrite(name, (fs) => fs.deleteDoc(fs.doc(fs.getFirestore(), name, ref.id)));
  return null;
}

export async function runTransaction(_db, fn) {
  // The app uses this once (frame purchase). Supabase does the real work in a SQL
  // function; here the transaction body simply runs in order.
  const tx = {
    get: (ref) => getDoc(ref),
    set: (ref, data, opts) => setDoc(ref, data, opts),
    update: (ref, patch) => updateDoc(ref, patch),
    delete: (ref) => deleteDoc(ref),
  };
  return fn(tx);
}

// ---------------------------------------------------------------------------
// listeners (polling)
// ---------------------------------------------------------------------------
const listeners = new Set();
let timer = null;
let lastTick = 0;
function kick() { try { tick(); } catch (e) {} }

function schedule() {
  if (timer || !listeners.size) return;
  /* v400: مش بنقرا والتطبيق في الخلفية — ده كان بيستهلك قراءات وهو مش على الشاشة */
  timer = setInterval(() => { if (typeof window !== 'undefined' && window.PLH_MAINT) return; try { if (document.hidden) return; } catch (e) {} tick(); }, CFG.pollMs);
  try { if (typeof window !== 'undefined') { window.__plhShimKick = kick; window.__plhShimLastTick = () => lastTick; } } catch (e) {}
  if (timer.unref) timer.unref();
}

function sig(snap) {
  try { return JSON.stringify(snap.docs.map((d) => [d.id, d.data()])); } catch (e) { return String(Math.random()); }
}


/* v394: لو القراءة فشلت ومفيش معالج خطأ، اللاعب لازم يعرف إن الشاشة على بيانات قديمة */
let staleOn = false;
function staleBanner(on) {
  try {
    if (on === staleOn) return;
    staleOn = on;
    let el = document.getElementById('plhStaleBanner');
    if (!on) { if (el) el.remove(); return; }
    if (el) return;
    el = document.createElement('div');
    el.id = 'plhStaleBanner';
    el.setAttribute('style', 'position:fixed;left:0;right:0;top:0;z-index:2147483000;background:#b45309;color:#fff;font:800 12px/1.6 system-ui,sans-serif;text-align:center;padding:6px 10px;direction:rtl');
    el.textContent = 'البيانات مش محدثة — بنحاول نرجع الاتصال';
    (document.body || document.documentElement).appendChild(el);
  } catch (e) {}
}

/* v701: البول بقى يسأل سؤال صغير الأول. قبل كده كل ٥ ثواني كانت بتتعاد قراءة كل
   مجموعة (لاعبين، بطولات، ماتشات، إشعارات، إعدادات) — ده كان مصدر معظم الـ egress.
   دلوقتي: طلب واحد ~٢٠٠ بايت بيرجّع بصمة صغيرة، ولو مفيش حاجة اتغيرت مفيش أي قراءة تانية. */
const PLH_POLL = { token: null };
async function pollToken() {
  try {
    const r = await http('POST', '/rest/v1/rpc/plh_poll_token', { body: {} });
    if (r === undefined || r === null) return null;
    return JSON.stringify(r);
  } catch (e) { return null; }
}
async function tick() {
  lastTick = Date.now();
  if (!listeners.size) return;
  let tok = null;
  try { tok = await pollToken(); } catch (e) { tok = null; }
  if (tok && PLH_POLL.token && tok === PLH_POLL.token) return;
  PLH_POLL.token = tok;
  for (const l of Array.from(listeners)) {
    try {
      const snap = l.isDoc ? await getDoc(l.ref) : await getDocs(l.ref);
      const s = sig(l.isDoc ? { docs: [snap] } : snap);
      if (s !== l.last) { l.last = s; l.cb(snap); }
      staleBanner(false);
    } catch (e) {
      if (l.err) { try { l.err(e); } catch (x) {} } else { CFG.log('listener error', l.name, e && e.message); staleBanner(true); }
    }
  }
}

export function onSnapshot(ref, cb, errCb) {
  const name = ref.__col;
  if (CFG.fsOnly.includes(name) && CFG.fs) {
    const target = (ref && ref.type === 'doc') ? fsRef(name, ref.id) : CFG.fs.collection(CFG.fs.getFirestore(), name);
    return CFG.fs.onSnapshot(target, cb, errCb);      /* v388: نفس الحكاية — مرجع حقيقي مش مرجع الشيم */
  }
  const l = { ref, cb, err: errCb, name, last: null, isDoc: ref.type === 'doc' };
  listeners.add(l);
  const fetchOne = () => (l.isDoc ? getDoc(ref) : getDocs(ref));
  fetchOne().then((snap) => { l.last = sig(l.isDoc ? { docs: [snap] } : snap); cb(snap); })
    .catch((e) => { if (errCb) errCb(e); else CFG.log('listener start failed', name, e && e.message); });
  schedule();
  return () => { listeners.delete(l); };
}

export const __shim = { listeners, http, rowToDoc, docToRow, MAP };


// ---------------------------------------------------------------------------
// server functions
// ---------------------------------------------------------------------------
export async function rpc(fn, args) {
  if (CFG.readOnly) refuseWrite('rpc ' + fn, 'server');
  const body = args || {};
  /* v361: دوال السيرفر لازم تعرف مين اللي بينادي. قبل كده، لو مفيش توكن Firebase
     الطلب كان بيروح بالـ anon key، والدالة ترفضه بـ unauthenticated بعد ما التطبيق
     يكون عرض للمستخدم إن العملية نجحت. دلوقتي بنجدد التوكن، ولو مفيش توكن خالص
     بنرمي خطأ واضح بدل ما نبعت طلب مجهول. */
  let tk = '';
  try { tk = await token(true); } catch (e) { tk = ''; }
  if (!tk) {
    const err = new Error('محتاج تسجيل دخول من جديد');
    err.code = 'auth_required';
    throw err;
  }
  return await http('POST', '/rest/v1/rpc/' + fn, { body, forceToken: true });
}
