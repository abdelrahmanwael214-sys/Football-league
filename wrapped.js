/* ملخص السنة — ستوري عمودي لكل لاعب + إحصائيات التطبيق كله.
   كل رقم من الداتا الحقيقية. الصور والأرقام بتتولد من نفس المصدر اللي الشاشات بتقرا منه. */

const ACC = "#F2E900";
const INK = "#0A0A0A";
const CREAM = "#F2EFE6";
const nrm = (x) => String(x == null ? "" : x).trim().toLowerCase().replace(/[\s_\-]+/g, "");
const num = (x) => { const v = Number(x); return isFinite(v) ? v : 0; };
const r2 = (n) => Math.round(num(n) * 100) / 100;
const fmt = (n) => (Math.round(num(n) * 100) / 100).toLocaleString("en-US");
/* جمع عربي صح: ١ ماتش، ٢ ماتشين، ٣-١٠ ماتشات، ١١+ ماتش */
function pl(n, one, two, few) { const v = Math.abs(Math.round(num(n))); if (v === 1) return one; if (v === 2) return two; if (v >= 3 && v <= 10) return few; return one; }
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const tsMs = (t) => { try { if (!t) return 0; if (typeof t === "number") return t; if (t.seconds) return t.seconds * 1000; if (t.__type === "timestamp" && t.iso) return new Date(t.iso).getTime(); return new Date(t).getTime() || 0; } catch (e) { return 0; } };
const day = (t) => { const ms = tsMs(t); if (!ms) return ""; try { return new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "short" }).format(new Date(ms)); } catch (e) { return ""; } };

/* بنستخدم شيم التطبيق نفسه (المظبوط بالتوكن والعنوان) — مش نسخة تانية من الملف.
   استيراد نسخة تانية بـ?v مختلف بيعمل instance جديد فاضي، وكل قراءة ترجع 404. */
let SHC = null;
async function SH() {
  if (SHC && typeof SHC.getDocs === "function") return SHC;
  for (let i = 0; i < 100; i++) {
    const s = window.__plhShim;
    if (s && typeof s.getDocs === "function") { SHC = s; return s; }
    await new Promise(r => setTimeout(r, 100));
  }
  return null;
}
const dget = (r, k) => (r && r[k] !== undefined && r[k] !== null) ? r[k] : (r && r.data ? r.data[k] : undefined);

/* أسماء عربية للعرض */
const AR_NAMES = { abdelrahman: "عبد الرحمن", hamza: "حمزة", yousef: "يوسف", belal: "بلال", aser: "آسر", body: "بودي", adam: "آدم", moaaz: "معاذ", alshewe: "الشيوي", zz_uitest2: "اختبار" };
function arName(n) { const k = nrm(n); return AR_NAMES[k] || String(n || ""); }

function css() {
  if (document.getElementById("plhWrCss")) return;
  const st = document.createElement("style");
  st.id = "plhWrCss";
  st.textContent = [
    "#plhWr{position:fixed;inset:0;width:100vw;height:100dvh;z-index:100050;overflow:hidden;display:none;background:#0A0A0A;color:#fff;font-family:inherit;overscroll-behavior:none;touch-action:none}",
    "#plhWr.on{display:block}",
    "#plhWr canvas.wr-dots{position:absolute;inset:0;width:100%;height:100%;display:block}",
    "#plhWr .wr-top{position:absolute;top:0;left:0;right:0;padding:9px 12px 0;z-index:7;display:flex;gap:3px}",
    "#plhWr .wr-seg{height:2.5px;flex:1;border-radius:2px;background:#ffffff22;overflow:hidden}",
    "#plhWr .wr-seg i{display:block;height:100%;width:0;background:" + ACC + "}",
    "#plhWr .wr-seg.done i,#plhWr .wr-seg.cur i{width:100%}",
    "#plhWr .wr-bar{position:absolute;top:22px;left:12px;right:12px;z-index:8;display:flex;align-items:center;justify-content:space-between}",
    "#plhWr .wr-brand{font-size:15px;font-weight:900;color:" + ACC + ";letter-spacing:.02em}",
    "#plhWr .wr-tools{display:flex;gap:10px;align-items:center}",
    "#plhWr .wr-ic{background:transparent;border:0;color:#fff;font-size:17px;cursor:pointer;font-family:inherit;opacity:.9;padding:4px}",
    "#plhWr .wr-stage{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:78px 26px 120px;z-index:5;text-align:center}",
    "#plhWr .wr-slide{max-width:560px;width:100%;animation:wrIn .45s cubic-bezier(.2,.85,.2,1) both}",
    "@keyframes wrIn{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}",
    "#plhWr .wr-cap{font-size:13.5px;font-weight:700;color:#fff;opacity:.92;margin-bottom:14px;line-height:1.6}",
    "#plhWr .wr-num{font-size:clamp(74px,27vw,180px);font-weight:900;line-height:.9;color:" + ACC + ";letter-spacing:-.04em;font-variant-numeric:tabular-nums}",
    "#plhWr .wr-txt{font-size:clamp(30px,8.6vw,54px);font-weight:900;line-height:1.25;color:" + ACC + ";word-spacing:.08em}",
    "#plhWr .wr-sub{font-size:13px;font-weight:700;color:#ffffffcc;margin-top:12px;line-height:1.9;word-spacing:.16em}"
    ,"#plhWr .wr-sup{font-size:clamp(17px,4.6vw,24px);font-weight:800;color:#fff;margin-top:14px;line-height:1.5}"
    ,"#plhWr .wr-cream .sup{font-size:clamp(16px,4.2vw,22px);font-weight:800;color:#0A0A0A;margin-top:12px;line-height:1.5}",
    "#plhWr .wr-rowline{display:flex;justify-content:space-between;gap:12px;font-size:13.5px;font-weight:700;color:#fff;opacity:.92;border-bottom:1px solid #ffffff1f;padding:7px 0;word-spacing:.16em}",
    "#plhWr .wr-rowline b{color:" + ACC + ";font-weight:900}",
    "#plhWr .wr-cover{position:absolute;inset:0;background:" + ACC + ";display:flex;align-items:center;justify-content:center;z-index:4;text-align:center;padding:80px 24px 120px}",
    "#plhWr .wr-cover .in{max-width:520px}",
    "#plhWr .wr-cover .hi{font-size:13.5px;font-weight:800;color:#0A0A0A;opacity:.8;margin-bottom:12px}"
    ,"#plhWr .wr-cover .hl{font-size:clamp(25px,7.8vw,42px);font-weight:900;color:#0A0A0A;line-height:1.25;margin-bottom:4px}"
    ,"#plhWr .wr-cover .yrow{position:relative;display:inline-block;margin-top:30px}"
    ,"#plhWr .wr-cover .yrow:before{content:'';position:absolute;inset:-14px -22px;border:3px dotted #0A0A0A55;border-radius:50%;transform:rotate(-6deg)}"
    ,"#plhWr .wr-cover .swipe{position:absolute;bottom:86px;left:0;right:0;text-align:center;font-size:12px;font-weight:800;color:#0A0A0A;opacity:.75}"
    ,"#plhWr .wr-cover .swipe .arw{transform:rotate(-135deg);margin:0 0 3px 6px;width:6px;height:6px}"
    ,"#plhWr .wr-cover .big{font-size:clamp(34px,10vw,58px);font-weight:900;line-height:1.2;color:#0A0A0A}",
    "#plhWr .wr-cover .yr{margin-top:18px;font-size:clamp(56px,20vw,130px);font-weight:900;color:#0A0A0A;letter-spacing:-.04em;line-height:.9}",
    "#plhWr .wr-cover .sm{font-size:12px;font-weight:700;color:#0A0A0A;opacity:.65;margin-top:22px}",
    "#plhWr .wr-cream{position:absolute;inset:0;background:" + CREAM + ";z-index:4;display:flex;align-items:center;justify-content:center;padding:80px 24px 120px;text-align:center}",
    "#plhWr .wr-cream .cap{font-size:13.5px;font-weight:800;color:#0A0A0A;opacity:.75;margin-bottom:10px}",
    "#plhWr .wr-cream .big{font-size:clamp(26px,7.4vw,40px);font-weight:900;color:#0A0A0A;line-height:1.2}",
    "#plhWr .wr-cream .num{font-size:clamp(60px,20vw,120px);font-weight:900;color:#0A0A0A;letter-spacing:-.04em;line-height:.95;margin-top:6px}",
    "#plhWr .wr-cream .sub{font-size:13.5px;font-weight:700;color:#0A0A0A;opacity:.72;margin-top:12px}"
    ,"#plhWr .wr-cream .txt{font-size:clamp(26px,7.4vw,42px);font-weight:900;color:#0A0A0A;line-height:1.25}"
    ,"#plhWr .wr-cream .wr-rowline{color:#0A0A0A;border-bottom:1px solid #0A0A0A26}"
    ,"#plhWr .wr-cream .wr-rowline b{color:#0A0A0A}"
    ,"#plhWr.oncream .wr-count{color:#0A0A0A99}"
    ,"#plhWr.oncream .wr-brand,#plhWr.oncream .wr-ic{color:#0A0A0A}"
    ,"#plhWr.oncream .wr-seg{background:#0A0A0A2e}"
    ,"#plhWr.oncream .wr-circ{color:#0A0A0A;border-color:#0A0A0A55}"
    ,"#plhWr.oncream .wr-pill{background:#0A0A0A;color:" + CREAM + "}"
    ,"#plhWr.oncream .wr-pill i{background:" + CREAM + ";color:#0A0A0A}"
    ,"#plhWr .wr-foot{position:absolute;bottom:0;left:0;right:0;padding:0 20px 26px;z-index:8;display:flex;align-items:center;justify-content:space-between;gap:10px}",
    "#plhWr .wr-pill{background:" + CREAM + ";color:#0A0A0A;border:0;border-radius:999px;padding:7px 8px 7px 22px;font-family:inherit;font-weight:900;font-size:13.5px;cursor:pointer;display:inline-flex;align-items:center;gap:10px}"
    ,"#plhWr .wr-pill i{width:28px;height:28px;border-radius:50%;background:#0A0A0A;color:" + CREAM + ";display:inline-flex;align-items:center;justify-content:center;font-size:15px;font-style:normal;line-height:1}",
    "#plhWr .wr-circ{width:42px;height:42px;border-radius:50%;border:1.5px solid #ffffff55;background:transparent;color:#fff;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;justify-content:center}"
    ,"#plhWr .arw{display:inline-block;width:7px;height:7px;border-style:solid;border-width:0 2px 2px 0;border-color:currentColor;transform:rotate(135deg);margin:0 2px 0 0}"
    ,"#plhWr .arw.r{transform:rotate(-45deg);margin:0 0 0 2px}"
    ,"#plhWr .wr-count{font-size:11px;font-weight:800;color:#ffffff66;direction:ltr}"
    ,"#plhWr.oncover .wr-brand{color:#0A0A0A}"
    ,"#plhWr.oncover .wr-ic{color:#0A0A0A}"
    ,"#plhWr.oncover .wr-seg{background:#0A0A0A2e}"
    ,"#plhWr.oncover .wr-seg i{background:#0A0A0A}"
    ,"#plhWr.oncover .wr-count{color:#0A0A0A99}",
    "#plhWr .wr-art{position:absolute;left:50%;transform:translateX(-50%);bottom:120px;z-index:5;opacity:.95}"
  ].join("\n");
  document.head.appendChild(st);
}

function shell() {
  css();
  const old = document.getElementById("plhWr");
  if (old) old.remove();
  const el = document.createElement("div");
  el.id = "plhWr";
  el.innerHTML = '<canvas class="wr-dots" id="plhWrDots"></canvas>'
    + '<div class="wr-top" id="plhWrSegs"></div>'
    + '<div class="wr-bar"><div class="wr-brand">دوري المحترفين</div>'
    + '<div class="wr-tools"><button type="button" class="wr-ic" id="plhWrMute" title="الصوت">🔊</button>'
    + '<button type="button" class="wr-ic" id="plhWrClose" title="إغلاق">✕</button></div></div>'
    + '<div id="plhWrBody" style="position:absolute;inset:0"></div>'
    + '<div class="wr-stage" id="plhWrStage"></div>'
    + '<div class="wr-foot"><span class="wr-count" id="plhWrCount"></span>'
    + '<div style="display:flex;gap:10px;align-items:center" id="plhWrNav"></div></div>';
  document.body.appendChild(el);
  return el;
}

/* ---------- حقل النقط المتحرك ---------- */
let DOTS = { raf: 0, pts: [] };
function dotsStart(cv) {
  try {
    const c = cv.getContext("2d");
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = () => cv.clientWidth, H = () => cv.clientHeight;
    const fit = () => { cv.width = W() * dpr; cv.height = H() * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); };
    fit();
    window.addEventListener("resize", fit);
    DOTS.pts = [];
    const n = 240;
    for (let i = 0; i < n; i++) {
      DOTS.pts.push({ x: Math.random() * W(), y: Math.random() * H(), r: 1 + Math.random() * 3.2, s: 0.12 + Math.random() * 0.5, a: 0.25 + Math.random() * 0.65, y2: Math.random() < 0.22 });
    }
    const draw = () => {
      c.clearRect(0, 0, W(), H());
      for (let i = 0; i < DOTS.pts.length; i++) {
        const p = DOTS.pts[i];
        p.y -= p.s;
        if (p.y < -6) { p.y = H() + 6; p.x = Math.random() * W(); }
        c.beginPath();
        c.fillStyle = p.y2 ? "rgba(242,233,0," + p.a + ")" : "rgba(255,255,255," + (p.a * 0.8) + ")";
        c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        c.fill();
      }
      DOTS.raf = requestAnimationFrame(draw);
    };
    cancelAnimationFrame(DOTS.raf);
    draw();
  } catch (e) {}
}
function dotsStop() { try { cancelAnimationFrame(DOTS.raf); DOTS.raf = 0; } catch (e) {} }

/* ---------- قراءة البيانات ---------- */
const RCACHE = {};
let WRFAIL = [];
/* قراءة موثوقة: ٣ محاولات + كاش. لو فشلت كلها بترجع null (مش []),
   وبكده الشاشات مبتتشالش في صمت — الشوت كله بيعيد المحاولة بدل ما يعرض عدد ناقص. */
async function readAll(coll, filters) {
  const key = coll + "|" + JSON.stringify(filters || []);
  if (Object.prototype.hasOwnProperty.call(RCACHE, key)) return RCACHE[key];
  for (let a = 0; a < 3; a++) {
    try {
      const S = await SH();
      if (!S) { if (a < 2) { await new Promise(r => setTimeout(r, 400)); continue; } return null; }
      const cons = (filters || []).map(f => S.where(f[0], "==", f[1]));
      const ref = cons.length ? S.query(S.collection(S.db, coll), ...cons) : S.collection(S.db, coll);
      const snap = await S.getDocs(ref);
      if (!snap || !snap.docs) { if (a < 2) { await new Promise(r => setTimeout(r, 400)); continue; } return null; }
      const rows = (snap.docs || []).map(d => Object.assign({ id: d.id }, d.data() || {}));
      RCACHE[key] = rows;
      return rows;
    } catch (e) {
      console.warn("wrapped read " + coll + " try " + (a + 1), e && e.message);
      if (a < 2) await new Promise(r => setTimeout(r, 500 * (a + 1)));
    }
  }
  return null;
}
function wrFail(list) {
  const bad = (list || []).filter(x => x === null).length;
  if (bad) throw new Error("WRREAD " + bad);
}

/* ---------- تطبيع البيانات ---------- */
function normMatches(rows) {
  return (rows || []).map(m => ({
    id: m.id, compId: dget(m, "compId"), round: dget(m, "roundName"),
    home: dget(m, "homeName"), away: dget(m, "awayName"),
    hg: num(dget(m, "homeGoals")), ag: num(dget(m, "awayGoals")),
    status: String(dget(m, "status") || ""), at: tsMs(dget(m, "completedAt")) || tsMs(dget(m, "createdAt")),
    penH: num(dget(m, "penHome")), penA: num(dget(m, "penAway")),
    walkover: !!dget(m, "isWalkover")
  })).filter(m => m.home && m.away);
}
function normPlayers(rows) {
  return (rows || []).filter(p => p && (p.name || p.username)).map(p => ({
    id: String(p.id || ""), name: String(p.name || p.username || p.id || ""),
    points: num(dget(p, "points")), trophies: num(dget(p, "trophies")),
    streak: num(dget(p, "checkinStreak")), lastLogin: tsMs(dget(p, "lastLoginAt")),
    coach: dget(p, "coach") || null
  }));
}

const INCOME_RULES = [
  [/اختبار كروي|كويز/i, "الكويز"],
  [/مشاهدة لايف/i, "مشاهدة اللايف"],
  [/توقع صحيح/i, "توقعات الماتشات"],
  [/توزيع أرباح/i, "أرباح من حصصك"],
  [/بيع حصة/i, "بيع حصص"],
  [/جائزة باكدج/i, "جوائز الباكدجات"],
  [/مكافأة الدخول|حضور/i, "مكافآت الدخول"],
  [/تحقيق \d+ انتصار|مكافأة تحقيق/i, "مكافآت الانتصارات"],
  [/المطلوب|مطلوب للعدالة/i, "المطلوب للعدالة"],
  [/كأس|بطولة|مركز/i, "البطولات والجوائز"],
  [/ضريبة/i, "إرجاع ضريبة"],
  [/اعتذار/i, "اعتذارات التطبيق"],
  [/هدية|إضافة يدوية|بونص|مكافأة/i, "إدارة ومكافآت يدوية"],
  [/فوز في ماتش|ماتش/i, "الماتشات"]
];
const SPEND_RULES = [
  [/فتح باكدج|فخ باكدج|باكدج/i, "الباكدجات"],
  [/شراء حصة|شراء/i, "شراء حصص في السوق"],
  [/ضريبة/i, "الضريبة"],
  [/حصة المستثمرين/i, "حصص المستثمرين (20%)"],
  [/رهان تحدي/i, "رهانات التحدي"],
  [/خصم/i, "خصومات"],
  [/اشتراك|برو|خطة/i, "الاشتراكات"],
  [/إطار|فريم/i, "الإطارات"],
  [/كويز/i, "الكويز"]
];
function classify(reason, rules, fallback) {
  const t = String(reason || "");
  for (let i = 0; i < rules.length; i++) if (rules[i][0].test(t)) return rules[i][1];
  return fallback;
}

/* ---------- ستوري اللاعب ---------- */
async function buildPlayer(pid) {
  const [playersRaw, matchesRaw, compsRaw, ledger, clipsAll, votesAll, quiz, holdOut, holdIn, pricesAll, hist, finalsRaw, settingsRaw] = await Promise.all([
    readAll("players"), readAll("comp_matches"), readAll("competitions"),
    readAll("points_log", [["playerId", pid]]),
    readAll("clips"), readAll("clip_votes"), readAll("quiz_attempts", [["playerId", pid]]),
    readAll("market_holdings", [["playerId", pid]]), readAll("market_holdings", [["investorId", pid]]),
    readAll("market_prices"), readAll("market_history", [["playerId", pid]]),
    readAll("champions_finals"), readAll("app_settings")
  ]);
  wrFail([playersRaw, matchesRaw, compsRaw, ledger, clipsAll, votesAll, quiz, holdOut, holdIn, pricesAll, hist, finalsRaw, settingsRaw]);
  const players = normPlayers(playersRaw);
  const me = players.find(p => nrm(p.id) === nrm(pid)) || { id: pid, name: pid, points: 0, trophies: 0, streak: 0, coach: null };
  const matches = normMatches(matchesRaw).filter(m => m.status === "completed");
  const compName = (id) => { const c = (compsRaw || []).find(x => nrm(x.id) === nrm(id)); return String((c && (c.name || c.title)) || "بطولة"); };
  const priceOf = (id) => { const p = (pricesAll || []).find(x => nrm(x.playerId || x.id) === nrm(id)); return num(p && (p.price)); };

  const mine = matches.filter(m => nrm(m.home) === nrm(me.name) || nrm(m.away) === nrm(me.name));
  let w = 0, d = 0, l = 0, gf = 0, ga = 0, cs = 0;
  const results = [];
  mine.forEach(m => {
    const home = nrm(m.home) === nrm(me.name);
    const my = home ? m.hg : m.ag, op = home ? m.ag : m.hg;
    gf += my; ga += op; if (op === 0) cs++;
    if (my > op) w++; else if (my < op) l++; else d++;
    results.push({ my, op, opp: home ? m.away : m.home, m });
  });
  const byDiff = results.slice().sort((a, b) => (b.my - b.op) - (a.my - a.op));
  const best = byDiff[0], worst = byDiff[byDiff.length - 1];

  const earned = ledger.filter(x => num(x.delta) > 0).reduce((s, x) => s + num(x.delta), 0);
  const spent = ledger.filter(x => num(x.delta) < 0).reduce((s, x) => s + Math.abs(num(x.delta)), 0);
  const inc = {}, out = {};
  ledger.forEach(x => {
    const dv = num(x.delta);
    if (dv > 0) { const k = classify(x.reason, INCOME_RULES, "دخل تاني"); inc[k] = (inc[k] || 0) + dv; }
    else if (dv < 0) { const k = classify(x.reason, SPEND_RULES, "مصروف تاني"); out[k] = (out[k] || 0) + Math.abs(dv); }
  });
  const negs = ledger.filter(x => num(x.delta) < 0).sort((a, b) => Math.abs(num(b.delta)) - Math.abs(num(a.delta)));
  const bigSpend = negs[0], smallSpend = negs[negs.length - 1];
  const buys = ledger.filter(x => /شراء حصة|شراء/i.test(String(x.reason || "")) && num(x.delta) < 0);
  const sells = ledger.filter(x => /بيع حصة/i.test(String(x.reason || "")) && num(x.delta) > 0);
  const packsOpened = ledger.filter(x => /فتح باكدج/i.test(String(x.reason || "")));
  const proPacks = packsOpened.filter(x => /pro|برو/i.test(String(x.reason || "")));
  const bountyRows = ledger.filter(x => /المطلوب|مطلوب للعدالة/i.test(String(x.reason || "")));

  const clips = (clipsAll || []).filter(c => nrm(dget(c, "playerId")) === nrm(pid));
  const vc = {};
  (votesAll || []).forEach(v => { const k = String(dget(v, "clipId") || ""); if (k) vc[k] = (vc[k] || 0) + 1; });
  const myVotes = clips.reduce((s, c) => s + (vc[String(c.id)] || 0), 0);
  const bestClip = clips.slice().sort((a, b) => (vc[String(b.id)] || 0) - (vc[String(a.id)] || 0))[0];

  const quizPlayed = quiz.length;
  const quizPassed = quiz.filter(q => String(dget(q, "status") || "") === "finished" || num(dget(q, "score")) > 0).length;
  const quizPts = quiz.reduce((s, q) => s + num(dget(q, "points")), 0);
  const quizPaid = quiz.filter(q => dget(q, "paid") === true || String(dget(q, "paid")) === "true").length;

  const price = priceOf(pid);
  const pricesList = (hist || []).map(h => num(dget(h, "price"))).filter(x => x > 0);
  if (price > 0) pricesList.push(price);
  const hi = pricesList.length ? Math.max.apply(null, pricesList) : 0;
  const lo = pricesList.length ? Math.min.apply(null, pricesList) : 0;
  const holdings = holdIn.map(h => ({ id: dget(h, "playerId") || h.id, pct: num(dget(h, "pct")), cost: num(dget(h, "cost")) }));
  const myHoldings = holdOut.map(h => {
    const hpid = String(dget(h, "playerId") || "");
    const pct = num(dget(h, "pct")), cost = num(dget(h, "cost")), px = priceOf(hpid);
    return { pid: hpid, pct: pct, cost: cost, px: px, val: pct * px, pl: (pct * px) - cost };
  }).sort((a, b) => b.pl - a.pl);

  const S = [];
  const put = (kicker, value, big, sub) => S.push({ kicker: kicker, value: value, big: big, sub: sub || "" });
  const rows = (kicker, big, list, sub) => S.push({ kicker: kicker, big: big, list: list, sub: sub || "" });
  opensCount = await readOpens(pid);

  /* البطولات بنوعها — الأنواع من جدول البطولات نفسه مش من دماغنا */
  const trhCfg = (() => {
    const st = (settingsRaw || []).find(x => String(x.key || x.id) === "trophy_awards");
    const d = st && (st.data || st);
    return { boot: num(d && d.thresholds && d.thresholds.boot) || 50, glove: num(d && d.thresholds && d.thresholds.glove) || 5 };
  })();
  const champOf = {};
  (compsRaw || []).forEach(c => {
    const ch = String(c.champion_name || (c.data && c.data.championName) || "");
    if (!ch || nrm(ch) !== nrm(me.name)) return;
    const t = String(c.type || (c.data && c.data.type) || "");
    const label = t === "league" ? "درع الدوري" : "كأس الإقصاء";
    champOf[label] = (champOf[label] || 0) + 1;
  });
  (finalsRaw || []).forEach(f => {
    if (String(f.status || (f.data && f.data.status) || "") !== "completed") return;
    const wn = String(f.winner_name || (f.data && f.data.winnerName) || "");
    if (wn && nrm(wn) === nrm(me.name)) champOf["نهائي الأبطال"] = (champOf["نهائي الأبطال"] || 0) + 1;
  });
  if (gf >= trhCfg.boot) champOf["الحذاء الذهبي"] = Math.floor(gf / trhCfg.boot);
  if (cs >= trhCfg.glove) champOf["القفاز النظيف"] = Math.floor(cs / trhCfg.glove);
  if (packsOpened.length) champOf["كأس الباكدجات"] = packsOpened.length;

  S.push({ hero: true, meName: true, kicker: "٢٠٢٦", big: me.name, sub: "سنتك في دوري المحترفين" });
  Object.keys(champOf).sort((a, b) => champOf[b] - champOf[a]).forEach(k => {
    put("بطولات", champOf[k], k);
  });

  if (mine.length) {
    put("الماتشات", mine.length, pl(mine.length, "ماتش لعبته", "ماتشين لعبتهم", "ماتشات لعبتهم"));
    put("كسبت", w, pl(w, "ماتش كسبته", "ماتشين كسبتهم", "ماتشات كسبتها"));
    put("تعادلت", d, pl(d, "ماتش تعادلت فيه", "ماتشين تعادلت فيهم", "ماتشات تعادلت فيها"));
    put("خسرت", l, pl(l, "ماتش خسرته", "ماتشين خسرتهم", "ماتشات خسرتها"));
    put("جون سجلت", gf, pl(gf, "جون سجلته", "جونين سجلتهم", "جونات سجلتهم"));
    put("عليك", ga, pl(ga, "جون دخل عليك", "جونين دخلوا عليك", "جونات دخلت عليك"));
    if (cs) put("شباك نظيفة", cs, pl(cs, "ماتش من غير ما تدخل فيك", "ماتشين من غير ما تدخل فيك", "ماتشات من غير ما تدخل فيك"));
    if (best && best.my > best.op) put("أحسن نتيجة", best.my + "-" + best.op, "قدام " + best.opp);
    if (worst && worst.my < worst.op) put("أوحش نتيجة", worst.my + "-" + worst.op, "قدام " + worst.opp);
    const byComp = {};
    mine.forEach(m => {
      const k = String(m.compId || "—");
      const b = byComp[k] = byComp[k] || { n: 0, w: 0, d: 0, l: 0, name: compName(k) };
      b.n++;
      const home = nrm(m.home) === nrm(me.name);
      const my = home ? m.hg : m.ag, op = home ? m.ag : m.hg;
      if (my > op) b.w++; else if (my < op) b.l++; else b.d++;
    });
    Object.keys(byComp).sort((a, b) => byComp[b].n - byComp[a].n).forEach(k => {
      const b = byComp[k];
      rows("بطولة", b.name, [["لعب", fmt(b.n)], ["كسب", fmt(b.w)], ["تعادل", fmt(b.d)], ["خسر", fmt(b.l)]]);
    });
  }
  if (me.trophies > 0) put("البطولات", me.trophies, pl(me.trophies, "بطولة معاك", "بطولتين معاك", "بطولات معاك"));
  if (me.streak > 0) put("أطول سلسلة حضور", me.streak, pl(me.streak, "يوم متتالي", "يومين متتالين", "أيام متتالية"));

  if (price > 0) {
    put("سعرك النهاردة", price, "نقطة");
    if (hi) put("أعلى سعر وصلته", hi, "نقطة");
    if (lo) put("أقل سعر", lo, "نقطة");
  }
  if (myHoldings.length) {
    const tot = myHoldings.reduce((s, h) => s + h.pl, 0);
    put("السوق", Math.abs(tot), tot >= 0 ? "نقطة مكسب في السوق" : "نقطة خسارة في السوق");
    myHoldings.forEach(h => {
      rows("حصتك في", String(h.pid), [["النسبة", fmt(h.pct) + "%"], ["اتكلفت", fmt(h.cost)], ["قيمتها", fmt(h.val)], [(h.pl >= 0 ? "مكسب" : "خسارة"), fmt(Math.abs(h.pl))]]);
    });
    if (myHoldings[0] && myHoldings[0].pl > 0) put("أحسن صفقة", myHoldings[0].pl, myHoldings[0].pid);
    const lastH = myHoldings[myHoldings.length - 1];
    if (lastH && lastH.pl < 0) put("أوحش صفقة", Math.abs(lastH.pl), lastH.pid);
  }
  buys.slice(0, 12).forEach(b => put("شراء", Math.abs(num(b.delta)), String(b.reason || "").slice(0, 60), day(b.createdAt)));
  sells.slice(0, 12).forEach(b => put("بيع", num(b.delta), String(b.reason || "").slice(0, 60), day(b.createdAt)));
  if (holdings.length) put("اللي شاريين فيك", holdings.length, pl(holdings.length, "مستثمر", "مستثمرين", "مستثمرين"));
  if (clips.length) {
    put("كليبات", clips.length, pl(clips.length, "كليب نزلت بيه", "كليبين نزلت بيهم", "كليبات نزلت بيهم"));
    put("أصوات جتك", myVotes, pl(myVotes, "صوت", "صوتين", "أصوات"));
    if (bestClip) put("أحسن كليب", vc[String(bestClip.id)] || 0, "صوت على كليب واحد");
  }
  if (quizPlayed) {
    put("كويز", quizPlayed, pl(quizPlayed, "مرة لعبت", "مرتين لعبت", "مرات لعبت"));
    if (quizPassed) put("كويز عديت", quizPassed, pl(quizPassed, "مرة عديتها", "مرتين عديتهم", "مرات عديتهم"));
    if (quizPts) put("نقاط الكويز", quizPts, "نقطة");
    if (quizPaid) put("كويز وانت مشترك", quizPaid, "مرة على خطة مدفوعة");
  }
  const plan = me.coach && me.coach.plan;
  if (plan && (plan.pro || num(plan.price) > 0)) {
    rows("الاشتراك", plan.pro ? "خطة برو" : "خطة مدفوعة", [
      ["من", day(plan.startsAt) || "—"], ["لحد", day(plan.endsAt) || "—"],
      ["دفعت", fmt(num(plan.price)) + " نقطة"], ["كويز وانت مشترك", fmt(quizPaid)]
    ]);
  }
  if (packsOpened.length) {
    put("باكدجات فتحتها", packsOpened.length, pl(packsOpened.length, "باكدج فتحته", "باكدجين فتحتهم", "باكدجات فتحتهم"));
    if (proPacks.length) put("باكدجات برو", proPacks.length, "باكدج برو");
  }
  put("كسبت في مشوارك", earned, "نقطة");
  Object.keys(inc).sort((a, b) => inc[b] - inc[a]).forEach(k => put("من " + k, inc[k], "نقطة"));
  put("صرفت في مشوارك", spent, "نقطة");
  Object.keys(out).sort((a, b) => out[b] - out[a]).forEach(k => put("على " + k, out[k], "نقطة"));
  if (bigSpend) put("أكبر مصروف", Math.abs(num(bigSpend.delta)), String(bigSpend.reason || "").slice(0, 60));
  if (smallSpend && String(smallSpend.id) !== String(bigSpend.id)) put("أصغر مصروف", Math.abs(num(smallSpend.delta)), String(smallSpend.reason || "").slice(0, 60));
  put("معاك دلوقتي", me.points, "نقطة");
  if (bountyRows.length) {
    put("المطلوب للعدالة", bountyRows.length, pl(bountyRows.length, "مرة اتحدد عليك مكافأة", "مرتين اتحدد عليك مكافأة", "مرات اتحدد عليك مكافأة"));
    const bin = bountyRows.filter(x => num(x.delta) > 0).reduce((s, x) => s + num(x.delta), 0);
    if (bin) put("قبضت من المكافآت", bin, "نقطة");
  }
  /* كل العمليات متعددة بالنوع */
  const txn = {};
  ledger.forEach(x => {
    let t = String(x.reason || "").split(":")[0].split("(")[0].trim();
    t = t.replace(/\d+/g, "").replace(/\s+/g, " ").trim() || "عملية";
    if (t.length > 42) t = t.slice(0, 42);
    const b = txn[t] = txn[t] || { n: 0, s: 0 };
    b.n++; b.s += num(x.delta);
  });
  const txnKeys = Object.keys(txn).sort((a, b) => txn[b].n - txn[a].n).slice(0, 14);
  if (txnKeys.length) {
    put("عمليات", ledger.length, pl(ledger.length, "عملية على حسابك", "عمليتين على حسابك", "عمليات على حسابك"));
    txnKeys.forEach(k => {
      S.push({ kicker: "عمليات", big: k, list: [["عدد المرات", fmt(txn[k].n)], ["الصافي", (txn[k].s >= 0 ? "+" : "-") + fmt(Math.abs(txn[k].s))]], sub: "" });
    });
  }
  /* كل كليب وأصواته */
  clips.slice(0, 15).forEach(c => {
    const v = vc[String(c.id)] || 0;
    S.push({ kicker: "كليب", value: v, big: pl(v, "صوت", "صوتين", "أصوات"), sub: String(c.title || c.type || "كليب") + (day(c.createdAt) ? " • " + day(c.createdAt) : "") });
  });
  /* مرات فتح التطبيق من العدّاد الجديد */
  S.push({ kicker: "التطبيق", value: num(opensCount), big: "مرة فتحت التطبيق", sub: "من ٣١ ديسمبر — العدّاد بيبدأ من اليوم ده" });
  S.push({ hero: true, meName: true, kicker: "٢٠٢٦", big: me.name, sub: "دي كانت سنتك" });
  return S;
}

/* ---------- ستوري التطبيق كله ---------- */
async function buildLeague() {
  const [playersRaw, mt, comps, ledger, prices, clips, votes] = await Promise.all([
    readAll("players"), readAll("comp_matches"), readAll("competitions"),
    readAll("points_log"), readAll("market_prices"), readAll("clips"), readAll("clip_votes")
  ]);
  wrFail([playersRaw, mt, comps, ledger, prices, clips, votes]);
  const players = normPlayers(playersRaw).filter(p => !/^zz_/i.test(p.id));
  const matches = normMatches(mt).filter(m => m.status === "completed");
  const S = [];
  const put = (kicker, value, big, sub) => S.push({ kicker: kicker, value: value, big: big, sub: sub || "" });
  const rows = (kicker, big, list, sub) => S.push({ kicker: kicker, big: big, list: list, sub: sub || "" });
  const txt = (kicker, big, sub) => S.push({ kicker: kicker, big: big, sub: sub || "" });
  /* عزل الأسماء: عربي + لاتيني في سطر واحد لازم كل اسم يتعزل لوحده */
  const iso = (x) => "\u2068" + String(x == null ? "" : x) + "\u2069";
  const byId = {};
  players.forEach(p => { byId[nrm(p.id)] = p.name; });
  const disp = (n) => byId[nrm(n)] || String(n || "");
  const vs = (a, b) => iso(disp(a)) + " ضد " + iso(disp(b));

  S.push({ hero: true, kicker: "٢٠٢٦", big: "دوري المحترفين", sub: "السنة كلها في كام شاشة" });

  /* ---------- أرقام الدوري العامة ---------- */
  if ((comps || []).length) put("البطولات", comps.length, "بطولة اتلعبت");
  if (matches.length) put("الماتشات", matches.length, "ماتش خلص");
  let goals = 0; const sc = {}; let bigWin = null, topMatch = null, draws = 0, oneGoal = 0;
  matches.forEach(m => {
    const d = m.hg + m.ag;
    goals += d;
    sc[nrm(m.home)] = (sc[nrm(m.home)] || 0) + m.hg;
    sc[nrm(m.away)] = (sc[nrm(m.away)] || 0) + m.ag;
    if (m.hg === m.ag) draws++;
    if (Math.abs(m.hg - m.ag) === 1) oneGoal++;
    const diff = Math.abs(m.hg - m.ag);
    if (diff > 0 && (!bigWin || diff > Math.abs(bigWin.hg - bigWin.ag))) bigWin = m;
    if (!topMatch || d > (topMatch.hg + topMatch.ag)) topMatch = m;
  });
  if (goals) put("الأهداف", goals, "جون اتسجل");
  if (matches.length && goals) put("متوسط الأهداف", r2(goals / matches.length), "جون في الماتش");
  if (players.length) put("اللاعبين", players.length, "لاعب في الدوري");
  const trophies = players.reduce((s, p) => s + p.trophies, 0);
  if (trophies) put("البطولات المكتسبة", trophies, "بطولة عند اللاعبين");
  if (draws) put("تعادلات", draws, "ماتش انتهى بتعادل");
  if (oneGoal) put("ماتشات بفارق جون", oneGoal, "ماتش");

  const topScorerK = Object.keys(sc).sort((a, b) => sc[b] - sc[a])[0];
  if (topScorerK) txt("الهداف", iso(disp(topScorerK)), sc[topScorerK] + " جون في الدوري");
  if (bigWin) txt("أكبر فوز", iso(bigWin.hg + " - " + bigWin.ag), vs(bigWin.home, bigWin.away));
  if (topMatch) txt("أكتر ماتش أهداف", (topMatch.hg + topMatch.ag) + " جون", vs(topMatch.home, topMatch.away) + " • " + iso(topMatch.hg + "-" + topMatch.ag));

  /* ---------- السوق ---------- */
  const priceOf = {};
  (prices || []).forEach(x => { const k = nrm(x.playerId || x.id); if (k) priceOf[k] = num(x.price); });
  const priced = Object.keys(priceOf).map(k => ({ k: k, id: byId[k] || k, price: priceOf[k] })).filter(x => x.price > 0).sort((a, b) => b.price - a.price);
  const marketTotal = priced.reduce((s, x) => s + x.price, 0);
  if (priced[0]) txt("أغلى لاعب", iso(priced[0].id), fmt(priced[0].price) + " نقطة سعر السهم");
  if (priced.length > 1) txt("أرخص لاعب", iso(priced[priced.length - 1].id), fmt(priced[priced.length - 1].price) + " نقطة سعر السهم");
  if (marketTotal) put("قيمة السوق", marketTotal, "نقطة مجموع أسعار اللاعبين");
  if (priced.length) put("لاعبين ليهم سعر", priced.length, "لاعب متسجل في السوق");

  /* ---------- الكليبس ---------- */
  const vc = {}; (votes || []).forEach(v => { const k = String(dget(v, "clipId") || ""); if (k) vc[k] = (vc[k] || 0) + 1; });
  const totalVotes = (votes || []).length;
  if ((clips || []).length) put("كليبس", clips.length, "كليب اتنزل");
  if (totalVotes) put("أصوات الكليبس", totalVotes, "صوت");
  const clipOwner = {}, clipCount = {}, clipVotes = {};
  (clips || []).forEach(c => {
    const k = nrm(dget(c, "playerId") || "");
    if (!k) return;
    clipOwner[String(c.id)] = k;
    clipCount[k] = (clipCount[k] || 0) + 1;
  });
  (votes || []).forEach(v => {
    const k = clipOwner[String(dget(v, "clipId") || "")];
    if (k) clipVotes[k] = (clipVotes[k] || 0) + 1;
  });
  const bestClip = (clips || []).slice().sort((a, b) => (vc[String(b.id)] || 0) - (vc[String(a.id)] || 0))[0];
  if (bestClip && (vc[String(bestClip.id)] || 0) > 0) txt("أشهر كليب", iso(String(bestClip.title || bestClip.type || "كليب")), fmt(vc[String(bestClip.id)] || 0) + " صوت");

  /* ---------- الفلوس ---------- */
  const tin = ledger.filter(x => num(x.delta) > 0).reduce((s, x) => s + num(x.delta), 0);
  const tout = ledger.filter(x => num(x.delta) < 0).reduce((s, x) => s + Math.abs(num(x.delta)), 0);
  const theld = players.reduce((s, p) => s + p.points, 0);
  if (ledger.length) {
    put("التطبيق كله كسب", tin, "نقطة");
    put("التطبيق كله صرف", tout, "نقطة");
    put("قاعد في الحسابات", theld, "نقطة عند كل اللاعبين");
    put("حركات السجل", ledger.length, "حركة في السجل");
  }
  const biggestIn = ledger.filter(x => num(x.delta) > 0).sort((a, b) => num(b.delta) - num(a.delta))[0];
  const biggestOut = ledger.filter(x => num(x.delta) < 0).sort((a, b) => num(a.delta) - num(b.delta))[0];
  if (biggestIn) txt("أكبر دخل مرة واحدة", fmt(num(biggestIn.delta)) + " نقطة", iso(String(biggestIn.reason || "")));
  if (biggestOut) txt("أكبر صرف مرة واحدة", fmt(Math.abs(num(biggestOut.delta))) + " نقطة", iso(String(biggestOut.reason || "")));
  const inBy = {}, outBy = {};
  ledger.forEach(x => {
    const k = nrm(x.playerId || "");
    if (!k) return;
    if (num(x.delta) > 0) inBy[k] = (inBy[k] || 0) + num(x.delta);
    if (num(x.delta) < 0) outBy[k] = (outBy[k] || 0) + Math.abs(num(x.delta));
  });
  const topIn = Object.keys(inBy).sort((a, b) => inBy[b] - inBy[a])[0];
  const topOut = Object.keys(outBy).sort((a, b) => outBy[b] - outBy[a])[0];
  if (topIn) txt("أكتر لاعب كسب", iso(byId[topIn] || topIn), fmt(inBy[topIn]) + " نقطة دخلت له");
  if (topOut) txt("أكتر لاعب صرف", iso(byId[topOut] || topOut), fmt(outBy[topOut]) + " نقطة خرجت منه");

  /* ---------- الماتشات لكل لاعب ---------- */
  const mPlayed = {}, mWins = {}, mDraws = {}, mLoss = {}, gf = {}, ga = {};
  matches.forEach(m => {
    const h = nrm(m.home), a = nrm(m.away);
    [[h, m.hg, m.ag], [a, m.ag, m.hg]].forEach(([k, f, g]) => {
      if (!k) return;
      mPlayed[k] = (mPlayed[k] || 0) + 1;
      gf[k] = (gf[k] || 0) + f; ga[k] = (ga[k] || 0) + g;
      if (f > g) mWins[k] = (mWins[k] || 0) + 1; else if (f === g) mDraws[k] = (mDraws[k] || 0) + 1; else mLoss[k] = (mLoss[k] || 0) + 1;
    });
  });
  const activeK = Object.keys(mPlayed).sort((a, b) => mPlayed[b] - mPlayed[a])[0];
  const winsK = Object.keys(mWins).sort((a, b) => mWins[b] - mWins[a])[0];
  if (activeK) txt("أكتر لاعب لعب", iso(byId[activeK] || activeK), fmt(mPlayed[activeK]) + " ماتش");
  if (winsK) txt("أكتر لاعب فوز", iso(byId[winsK] || winsK), fmt(mWins[winsK]) + " فوز");
  const gdK = Object.keys(gf).sort((a, b) => (gf[b] - ga[b]) - (gf[a] - ga[a]))[0];
  if (gdK) txt("أحسن فارق أهداف", iso(byId[gdK] || gdK), "+" + fmt((gf[gdK] || 0) - (ga[gdK] || 0)));

  /* ---------- الترتيب الكامل ---------- */
  const ranked = players.slice().sort((a, b) => (num(b.points) - num(a.points)) || (num(b.trophies) - num(a.trophies)));
  for (let i = 0; i < ranked.length; i += 6) {
    const end = Math.min(i + 6, ranked.length);
    const chunk = ranked.slice(i, end).map((p, j) => ["#" + (i + j + 1) + " " + iso(p.name), fmt(p.points) + " نقطة"]);
    rows("الترتيب بالنقاط — من " + (i + 1) + " لـ " + end, "", chunk);
  }
  if (ranked[0]) txt("متصدر الدوري", iso(ranked[0].name), fmt(ranked[0].points) + " نقطة");

  /* ---------- رول كول: شاشة لكل لاعب ---------- */
  const roll = players.filter(p => {
    const k = nrm(p.id);
    return (mPlayed[k] || 0) > 0 || num(p.points) > 0 || priceOf[k] > 0 || num(p.trophies) > 0 || (clipCount[k] || 0) > 0;
  });
  roll.sort((a, b) => (num(b.points) - num(a.points)) || ((priceOf[nrm(b.id)] || 0) - (priceOf[nrm(a.id)] || 0)));
  roll.forEach((p, i) => {
    const k = nrm(p.id);
    rows("لاعب " + (i + 1) + " من " + roll.length, iso(p.name), [
      ["ماتشات", fmt(mPlayed[k] || 0)],
      ["فوز", fmt(mWins[k] || 0)],
      ["تعادل", fmt(mDraws[k] || 0)],
      ["خسارة", fmt(mLoss[k] || 0)],
      ["أهداف له", fmt(gf[k] || 0)],
      ["نقاط معاه", fmt(p.points)],
      ["سعر السهم", priceOf[k] ? fmt(priceOf[k]) : "—"],
      ["بطولات", fmt(p.trophies)],
      ["كليبس", fmt(clipCount[k] || 0) + (clipVotes[k] ? " • " + fmt(clipVotes[k]) + " صوت" : "")]
    ], "");
  });

  /* ---------- البطولات وأبطالها ---------- */
  const champ = (comps || []).filter(c => dget(c, "championName"));
  if (champ.length) {
    for (let i = 0; i < champ.length; i += 4) {
      const chunk = champ.slice(i, i + 4).map(c => [iso(String(dget(c, "championName") || "")), (dget(c, "scope") === "seasonal" ? "موسم" : "خاص") + " • " + fmt(dget(c, "winnerPoints") || 0) + " نقطة"]);
      rows("أبطال البطولات", "", chunk);
    }
    txt("آخر بطل", iso(String(dget(champ[champ.length - 1], "championName") || "")), "من " + champ.length + " بطولة لها بطل مسجل");
  }
  /* ---------- أغلى اللاعبين ---------- */
  if (priced.length) {
    for (let i = 0; i < priced.length; i += 4) {
      const chunk = priced.slice(i, i + 4).map((x, j) => ["#" + (i + j + 1) + " " + iso(x.id), fmt(x.price) + " نقطة"]);
      rows("أسعار السوق", "", chunk);
    }
  }
  /* ---------- أكتر اللاعبين كليبس ---------- */
  const clipRank = Object.keys(clipCount).sort((a, b) => clipCount[b] - clipCount[a]).slice(0, 8);
  if (clipRank.length) {
    for (let i = 0; i < clipRank.length; i += 4) {
      const chunk = clipRank.slice(i, i + 4).map((k, j) => ["#" + (i + j + 1) + " " + iso(byId[k] || k), fmt(clipCount[k]) + " كليب" + (clipVotes[k] ? " • " + fmt(clipVotes[k]) + " صوت" : "")]);
      rows("أكتر كليبس", "", chunk);
    }
  }
  /* ---------- أكتر اللاعبين لعب ---------- */
  const playRank = Object.keys(mPlayed).sort((a, b) => mPlayed[b] - mPlayed[a]).slice(0, 8);
  if (playRank.length) {
    for (let i = 0; i < playRank.length; i += 4) {
      const chunk = playRank.slice(i, i + 4).map((k, j) => ["#" + (i + j + 1) + " " + iso(byId[k] || k), fmt(mPlayed[k]) + " ماتش • " + fmt(mWins[k] || 0) + " فوز"]);
      rows("أكتر لاعبين لعبوا", "", chunk);
    }
  }
  S.push({ hero: true, kicker: "٢٠٢٦", big: "دوري المحترفين", sub: "سنة تانية على الطريق" });
  return S;
}

/* ---------- الصوت ---------- */
let AUD = { ctx: null, on: true, timer: null, step: 0 };
function audioStart() {
  try {
    if (!AUD.on) return;
    if (!AUD.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; AUD.ctx = new C(); }
    const ctx = AUD.ctx;
    if (ctx.state === "suspended") ctx.resume();
    if (AUD.timer) return;
    const bass = [0, 0, 3, 5, 7, 5, 3, 0];
    AUD.timer = setInterval(() => {
      try {
        const t = ctx.currentTime;
        const g = ctx.createGain(); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        const o = ctx.createOscillator(); o.type = "sine"; o.connect(g);
        const root = 110 * Math.pow(2, (bass[AUD.step % bass.length]) / 12);
        o.frequency.setValueAtTime(root, t); o.start(t); o.stop(t + 0.24);
        const h = ctx.createGain(); h.connect(ctx.destination);
        h.gain.setValueAtTime(0.05, t); h.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
        const o2 = ctx.createOscillator(); o2.type = "triangle"; o2.connect(h); o2.frequency.setValueAtTime(2400, t);
        o2.start(t); o2.stop(t + 0.07);
        AUD.step++;
      } catch (e) {}
    }, 320);
  } catch (e) {}
}
function audioStop() { try { if (AUD.timer) clearInterval(AUD.timer); AUD.timer = null; } catch (e) {} }
function whoosh() {
  try {
    if (!AUD.on || !AUD.ctx) return;
    const ctx = AUD.ctx, t = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) * 0.6;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1200; bp.Q.value = 1.2;
    const g = ctx.createGain(); g.gain.value = 0.12;
    src.connect(bp); bp.connect(g); g.connect(ctx.destination); src.start(t);
  } catch (e) {}
}

/* ---------- الرسم ---------- */
let WR = { slides: [], i: 0, busy: false };
function slideHTML(s, idx) {
  const cream = (idx % 9 === 5) && !s.hero;
  if (s.hero) {
    return '<div class="wr-cover"><div class="in">'
      + '<div class="hi">' + (s.meName ? 'أهلاً ' + esc(arName(s.big)) : esc(s.kicker || "")) + '</div>'
      + (s.meName ? '<div class="hl">' + esc(s.sub || "") + '</div>' : '<div class="big">' + esc(s.big || "") + '</div>')
      + '<div class="yrow"><div class="yr">2026</div></div>'
      + (s.meName ? '' : (s.sub ? '<div class="sm">' + esc(s.sub) + '</div>' : ''))
      + '<div class="swipe">اسحب لأعلى<span class="arw"></span></div>'
      + '</div></div>';
  }
  if (s.list) {
    const head = (s.big ? '<div class="big">' + esc(s.big) + '</div>' : '');
    const inner = '<div class="cap">' + esc(s.kicker || "") + '</div>' + head
      + '<div style="margin-top:18px;text-align:start">' + s.list.map(r => '<div class="wr-rowline"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>').join("") + '</div>'
      + (s.sub ? '<div class="sub">' + esc(s.sub) + '</div>' : '');
    return cream ? '<div class="wr-cream"><div style="width:100%;max-width:520px;color:#0A0A0A">' + inner + '</div></div>'
      : '<div class="wr-slide">' + inner.replace(/class="cap"/, 'class="wr-cap"').replace(/class="big"/, 'class="wr-txt"').replace(/class="sub"/, 'class="wr-sub"') + '</div>';
  }
  if (s.value === undefined || s.value === null) {
    const t2 = '<div class="cap">' + esc(s.kicker || "") + '</div>'
      + '<div class="txt">' + esc(s.big || "") + '</div>'
      + (s.sub ? '<div class="sub">' + esc(s.sub) + '</div>' : '');
    return cream ? '<div class="wr-cream"><div style="width:100%;max-width:520px">' + t2 + '</div></div>'
      : '<div class="wr-slide">' + t2.replace(/class="cap"/, 'class="wr-cap"').replace(/class="txt"/, 'class="wr-txt"').replace(/class="sub"/, 'class="wr-sub"') + '</div>';
  }
  const inner = '<div class="cap">' + esc(s.kicker || "") + '</div>'
    + '<div class="num wr-cd" data-to="' + num(s.value) + '">0</div>'
    + '<div class="sup">' + esc(s.big || "") + '</div>'
    + (s.sub ? '<div class="sub">' + esc(s.sub) + '</div>' : '');
  return cream ? '<div class="wr-cream"><div style="width:100%;max-width:520px">' + inner + '</div></div>'
    : '<div class="wr-slide">' + inner.replace(/class="cap"/, 'class="wr-cap"').replace(/class="num/, 'class="wr-num').replace(/class="sup"/, 'class="wr-sup"').replace(/class="sub"/, 'class="wr-sub"') + '</div>';
}
function countUp(el, to) {
  try {
    const dur = 650, t0 = performance.now();
    const dec = Math.abs(to % 1) > 0.001 ? 2 : 0;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      const v = to * e;
      el.textContent = (dec ? v.toFixed(2) : Math.round(v)).toLocaleString("en-US");
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  } catch (e) { el.textContent = fmt(to); }
}
function render() {
  const stage = document.getElementById("plhWrStage");
  const segs = document.getElementById("plhWrSegs");
  const nav = document.getElementById("plhWrNav");
  const cnt = document.getElementById("plhWrCount");
  if (!stage || !segs) return;
  const n = WR.slides.length;
  segs.innerHTML = WR.slides.map((s, k) => '<div class="wr-seg ' + (k < WR.i ? "done" : k === WR.i ? "cur" : "") + '"><i></i></div>').join("");
  const cur = WR.slides[WR.i] || { hero: true, big: "" };
  const root = document.getElementById("plhWr");
  if (root) { root.classList.toggle("oncover", !!cur.hero); root.classList.toggle("oncream", (WR.i % 9 === 5) && !cur.hero); }
  stage.innerHTML = slideHTML(cur, WR.i);
  const cd = stage.querySelector(".wr-cd");
  if (cd) countUp(cd, num(cd.getAttribute("data-to")));
  if (cnt) cnt.textContent = (WR.i + 1) + " / " + n;
  if (nav) {
    const last = WR.i >= n - 1;
    nav.innerHTML = (last
      ? '<button type="button" class="wr-pill" data-nav="save">احفظ الصورة <i><span class="arw"></span></i></button>'
      : '<button type="button" class="wr-pill" data-nav="next">التالي <i><span class="arw"></span></i></button>')
      + (WR.i > 0 ? '<button type="button" class="wr-circ" data-nav="prev"><span class="arw r"></span></button>' : '');
  }
}
window.plhWrNext = function () { if (WR.i < WR.slides.length - 1) { WR.i++; whoosh(); render(); } };
window.plhWrPrev = function () { if (WR.i > 0) { WR.i--; whoosh(); render(); } };
window.plhWrClose = function () { const el = document.getElementById("plhWr"); if (el) el.classList.remove("on"); audioStop(); dotsStop(); try { document.documentElement.style.overflow = ""; document.body.style.overflow = ""; document.body.style.height = ""; } catch (e) {} };

window.plhWrappedOpen = async function (pid, mode) {
  try {
    const el = shell();
    el.classList.add("on");
    try { document.documentElement.style.overflow = "hidden"; document.body.style.overflow = "hidden"; document.body.style.height = "100dvh"; } catch (e) {}
    requestAnimationFrame(function () { try { dotsStart(el.querySelector("#plhWrDots")); } catch (e) {} });
    audioStart();
    const stage = document.getElementById("plhWrStage");
    const closeBtn = document.getElementById("plhWrClose");
    if (closeBtn) closeBtn.onclick = function () { window.plhWrClose(); };
    const mute = document.getElementById("plhWrMute");
    if (mute) mute.onclick = function () {
      AUD.on = !AUD.on;
      mute.textContent = AUD.on ? "🔊 الصوت" : "🔇 مكتوم";
      if (AUD.on) audioStart(); else audioStop();
    };
    if (stage) stage.innerHTML = '<div class="wr-slide"><div class="wr-kicker">٢٠٢٦</div><div class="wr-big">بنجهزلك سنتك…</div></div>';
    const me = pid || meId() || "";
    /* الستوري بيتبني مرة واحدة لكل (بناء + نسخة داتا) وبعد كده بيتقرا زي ما هو،
       فعدد الشاشات ثابت ١٠٠٪ في كل فتحة — وأي تغيير في الداتا بيعمل نسخة جديدة. */
    const dataV = (function () { try { return String(localStorage.getItem("plh_data_v") || "0"); } catch (e) { return "0"; } })();
    const bld = (function () { try { return new URL(import.meta.url).searchParams.get("v") || "0"; } catch (e) { return "0"; } })();
    const ckey = "plh_wr_slides_v1|" + bld + "|" + dataV + "|" + (mode === "league" ? "L" : "P" + nrm(me));
    let slides = null;
    try { const c = JSON.parse(localStorage.getItem(ckey) || "null"); if (c && c.length) slides = c; } catch (e) {}
    for (let a = 0; a < 3 && !slides; a++) {
      try {
        if (mode === "league") slides = await buildLeague();
        else if (me) { const mine = await buildPlayer(me); const lg = await buildLeague(); slides = mine.concat(lg); }
        else slides = await buildLeague();
      }
      catch (e) { console.warn("wrapped load try " + (a + 1), e && e.message); if (a < 2) await new Promise(r => setTimeout(r, 900)); }
    }
    if (slides && slides.length) { try { localStorage.setItem(ckey, JSON.stringify(slides)); } catch (e) {} }
    if (!slides || !slides.length) {
      try { for (const k in RCACHE) delete RCACHE[k]; } catch (e) {}
      if (stage) {
        stage.innerHTML = '<div class="wr-slide"><div class="wr-kicker">٢٠٢٦</div><div class="wr-big">مش قادر أحمّل البيانات</div><div class="wr-sub">اضغط في أي مكان وتاني مرة</div></div>';
        stage.onclick = function () { window.plhWrappedOpen(pid || null, mode); };
      }
      return;
    }
    WR = { slides: slides, i: 0 };
    render();
    el.onclick = function (ev) {
      try {
        const t = ev.target;
        if (t.closest(".wr-close") || t.closest(".wr-mute")) return;
        const navBtn = t.closest("[data-nav]");
        if (navBtn) {
          const a = navBtn.getAttribute("data-nav");
          if (a === "next") window.plhWrNext();
          else if (a === "prev") window.plhWrPrev();
          else if (a === "save") window.plhWrShot();
          return;
        }
        /* v693: الغلاف الأول — أي دوسة فيه بتقدّم، مش بس نص الشاشة اليمين.
           كان الدوس على النص الشمال بيرجّع لورا (ومفيش حاجة قبل الغلاف) فيبقى مفيش أي استجابة. */
        if (WR.i === 0) return window.plhWrNext();
        const x = ev.clientX || 0;
        if (x > window.innerWidth / 2) window.plhWrNext(); else window.plhWrPrev();
      } catch (e) {}
    };
    /* v693: السحب لأعلى (المكتوب على الغلاف) بقى بيقدّم فعلاً — قبل كده كان بيعمل ولا حاجة.
       سحب لفوق = التالي، سحب لتحت = رجوع، وسحب لتحت على الغلاف = إغلاق زي الأول. */
    try {
      let y0 = null, x0 = null;
      el.addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; }, { passive: true });
      el.addEventListener("touchend", (e) => {
        try {
          if (y0 == null) return;
          const y1 = e.changedTouches[0].clientY, x1 = e.changedTouches[0].clientX;
          const dy = y1 - y0, dx = Math.abs(x1 - (x0 || x1));
          if (Math.abs(dy) > 60 && dx < 80) {
            if (dy < 0) window.plhWrNext();
            else if (WR.i > 0) window.plhWrPrev();
            else window.plhWrClose();
          }
        } catch (x) {} finally { y0 = null; x0 = null; }
      }, { passive: true });
    } catch (e) {}
  } catch (e) { console.warn("wrapped", e); }
};

window.plhWrShot = function () {
  try {
    const s = WR.slides[WR.slides.length - 1] || {};
    const c = document.createElement("canvas");
    c.width = 1080; c.height = 1920;
    const g = c.getContext("2d");
    const grd = g.createLinearGradient(0, 0, 1080, 1920);
    grd.addColorStop(0, "#fff8f2"); grd.addColorStop(.5, "#ffe3cf"); grd.addColorStop(1, "#ffd3b8");
    g.fillStyle = grd; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = ACC; g.font = "900 44px system-ui, sans-serif"; g.textAlign = "center";
    g.fillText("٢٠٢٦", 540, 820);
    g.fillStyle = INK; g.font = "900 110px system-ui, sans-serif";
    g.fillText(String(s.big || "دوري المحترفين").slice(0, 16), 540, 980);
    g.fillStyle = "#6b6273"; g.font = "800 36px system-ui, sans-serif";
    g.fillText("دوري المحترفين — Pro League Hub", 540, 1080);
    const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = "pro-league-2026.png"; a.click();
  } catch (e) { console.warn("shot", e); }
};

/* ---------- أزرار الدخول ---------- */
/* عدّاد فتح التطبيق — بيبدأ من ٣١ ديسمبر ٢٠٢٦، لأن اللي قبله مش متسجل */
const OPENS_SINCE = "2026-12-31";
let opensCount = 0;
async function bumpOpens() {
  try {
    const id = meId();
    if (!id) return;
    const S = await SH();
    if (!S) return;
    const ref = S.doc(S.db, "presence", id);
    let cur = null;
    try { const snap = await Promise.race([S.getDoc(ref), new Promise(r => setTimeout(() => r(null), 5000))]); cur = (snap && snap.exists && snap.exists()) ? snap.data() : null; } catch (e) {}
    const d = (cur && cur.data) || {};
    const opens = num(d.opens) + 1;
    const since = String(d.opensSince || OPENS_SINCE);
    opensCount = opens;
    await S.setDoc(ref, { player_id: id, player_name: String((window.currentUser && window.currentUser.name) || id), last_seen_at: new Date().toISOString(), data: Object.assign({}, d, { opens: opens, opensSince: since }) }, { merge: true });
  } catch (e) { console.warn("opens counter", e && e.message); }
}
async function readOpens(id) {
  try {
    const S = await SH();
    if (!S) return 0;
    const snap = await Promise.race([S.getDoc(S.doc(S.db, "presence", id)), new Promise(r => setTimeout(() => r(null), 5000))]);
    const d = (snap && snap.exists && snap.exists()) ? ((snap.data() || {}).data || {}) : {};
    return num(d.opens);
  } catch (e) { return 0; }
}

function meId() {
  try { const a = JSON.parse(localStorage.getItem("pro_league_hub_auth") || "{}"); if (a && a.id) return String(a.id); } catch (e) {}
  try { if (window.currentUser && window.currentUser.id) return String(window.currentUser.id); } catch (e) {}
  try { if (window.__plhAuth && window.__plhAuth.currentUser && window.__plhAuth.currentUser.uid) return String(window.__plhAuth.currentUser.uid); } catch (e) {}
  return "";
}
function mountButtons() {
  try {
    const home = document.getElementById("homeSec");
    if (home && !document.getElementById("plhWrBtnHome")) {
      const b = document.createElement("button");
      b.id = "plhWrBtnHome"; b.type = "button";
      b.style.cssText = "width:100%;margin:12px 0;padding:18px 16px;border:0;border-radius:20px;background:linear-gradient(120deg,#ff4d2e,#ff8a3d 60%,#ffb347);color:#fff;font-family:inherit;font-weight:900;font-size:17px;cursor:pointer;box-shadow:0 14px 30px rgba(255,77,46,.32);text-align:center";
      b.textContent = "✨ سنتك في ٢٠٢٦ — افتح الستوري";
      b.onclick = function () { window.plhWrappedOpen(null); };
      home.insertBefore(b, home.firstChild);
      if (!document.getElementById("plhWrBtnLeague")) {
        const bl = document.createElement("button");
        bl.id = "plhWrBtnLeague"; bl.type = "button";
        bl.style.cssText = "width:100%;margin:0 0 12px;padding:13px 16px;border:1.5px solid #ffffff2e;border-radius:16px;background:transparent;color:#e5e7eb;font-family:inherit;font-weight:800;font-size:14.5px;cursor:pointer;text-align:center";
        bl.textContent = "🏆 ستوري الدوري كله لوحده";
        bl.onclick = function () { window.plhWrappedOpen(null, "league"); };
        b.insertAdjacentElement("afterend", bl);
      }
    }
    const prof = document.getElementById("profileSec");
    if (prof && !document.getElementById("plhWrBtnProf")) {
      const b2 = document.createElement("button");
      b2.id = "plhWrBtnProf"; b2.type = "button";
      b2.style.cssText = "width:100%;margin:10px 0;padding:15px;border:0;border-radius:18px;background:linear-gradient(120deg,#ff4d2e,#ff8a3d);color:#fff;font-family:inherit;font-weight:900;font-size:16px;cursor:pointer;box-shadow:0 12px 26px rgba(255,77,46,.28)";
      b2.textContent = "✨ سنتك في ٢٠٢٦";
      b2.onclick = function () { const id = meId(); if (id) window.plhWrappedOpen(id); };
      prof.insertBefore(b2, prof.firstChild);
    }
  } catch (e) {}
}
setTimeout(function () { try { bumpOpens(); } catch (e) {} }, 3000);
setTimeout(mountButtons, 2000);
setTimeout(mountButtons, 6000);
try { document.addEventListener("plh:nav", mountButtons); } catch (e) {}
