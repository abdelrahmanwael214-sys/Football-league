/* ملخص ٢٠٢٦ — ستوري عمودي: شاشة لكل فكرة، رقم واحد كبير، لون واحد على أسود.
   الأرقام كلها من الداتا الحقيقية: الدفتر للنقاط، الأرشيف للماتشات، السوق للأسعار والحصص. */
import * as SHIM from './plh-shim.js?v=2026.12.25.658';

const ACC = "#f5c453";
const nrm = (x) => String(x == null ? "" : x).trim().toLowerCase().replace(/[\s_\-]+/g, "");
const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const fmt = (n) => { const v = Number(n) || 0; return (Math.round(v * 100) / 100).toLocaleString("ar-EG"); };
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const tsMs = (t) => { try { if (!t) return 0; if (typeof t === "number") return t; if (t.seconds) return t.seconds * 1000; if (t.__type === "timestamp" && t.iso) return new Date(t.iso).getTime(); return new Date(t).getTime() || 0; } catch (e) { return 0; } };

function css() {
  if (document.getElementById("plhWrCss")) return;
  const st = document.createElement("style");
  st.id = "plhWrCss";
  st.textContent = `
  #plhWr{position:fixed;inset:0;z-index:100050;background:#07090f;color:#fff;font-family:inherit;overflow:hidden;touch-action:pan-y;display:none}
  #plhWr.on{display:block}
  #plhWr .wr-bg{position:absolute;inset:0;background:
     radial-gradient(1200px 600px at 80% -10%, ${ACC}22, transparent 60%),
     radial-gradient(900px 500px at -10% 110%, ${ACC}14, transparent 60%),
     #07090f}
  #plhWr .wr-grid{position:absolute;inset:0;opacity:.10;background-image:linear-gradient(${ACC}55 1px,transparent 1px),linear-gradient(90deg,${ACC}55 1px,transparent 1px);background-size:56px 56px}
  #plhWr .wr-dots{position:absolute;inset:0;opacity:.14;background-image:radial-gradient(${ACC} 1.2px, transparent 1.3px);background-size:22px 22px}
  #plhWr .wr-top{position:absolute;top:0;left:0;right:0;display:flex;gap:5px;padding:12px 14px;z-index:3}
  #plhWr .wr-seg{height:3px;flex:1;border-radius:3px;background:#ffffff22;overflow:hidden}
  #plhWr .wr-seg i{display:block;height:100%;width:0;background:${ACC};border-radius:3px;transition:width .35s ease}
  #plhWr .wr-seg.done i{width:100%}
  #plhWr .wr-seg.cur i{width:100%;background:${ACC}}
  #plhWr .wr-close{position:absolute;top:26px;left:14px;z-index:4;background:#ffffff14;border:1px solid #ffffff22;color:#fff;border-radius:12px;width:34px;height:34px;font-size:16px;line-height:1;cursor:pointer;font-family:inherit}
  #plhWr .wr-stage{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:64px 26px 84px;z-index:2;text-align:center}
  #plhWr .wr-slide{max-width:520px;width:100%;animation:wrIn .42s cubic-bezier(.2,.8,.2,1) both}
  @keyframes wrIn{from{opacity:0;transform:translateY(18px) scale(.985)}to{opacity:1;transform:none}}
  #plhWr .wr-kicker{font-size:12px;font-weight:900;letter-spacing:.14em;color:${ACC};margin-bottom:14px;text-transform:uppercase}
  #plhWr .wr-big{font-size:clamp(38px,13vw,84px);font-weight:900;line-height:1.05;color:#fff;word-break:break-word}
  #plhWr .wr-big.sm{font-size:clamp(26px,7.4vw,44px);line-height:1.2}
  #plhWr .wr-num{font-size:clamp(64px,22vw,150px);font-weight:900;line-height:.95;color:${ACC};letter-spacing:-.02em}
  #plhWr .wr-sub{font-size:14.5px;font-weight:700;line-height:1.9;color:#c9d3e6;margin-top:16px}
  #plhWr .wr-list{display:flex;flex-direction:column;gap:7px;margin-top:16px}
  #plhWr .wr-row{display:flex;justify-content:space-between;gap:10px;font-size:13px;font-weight:800;color:#c9d3e6;border-bottom:1px solid #ffffff12;padding-bottom:6px}
  #plhWr .wr-row b{color:#fff;font-weight:900}
  #plhWr .wr-foot{position:absolute;bottom:0;left:0;right:0;padding:14px 20px 22px;z-index:3;display:flex;align-items:center;justify-content:space-between;color:#8f9bb3;font-size:11.5px;font-weight:800}
  #plhWr .wr-nav{display:flex;gap:8px}
  #plhWr .wr-nav button{background:#ffffff10;border:1px solid #ffffff20;color:#fff;border-radius:11px;padding:7px 12px;font-family:inherit;font-weight:900;font-size:12px;cursor:pointer}
  #plhWr .wr-share{background:${ACC};color:#0b1220;border:0;border-radius:12px;padding:9px 14px;font-family:inherit;font-weight:900;font-size:13px;cursor:pointer}
  `;
  document.head.appendChild(st);
}

function shell() {
  css();
  let el = document.getElementById("plhWr");
  if (el) el.remove();
  el = document.createElement("div");
  el.id = "plhWr";
  el.innerHTML = '<div class="wr-bg"></div><div class="wr-grid"></div><div class="wr-dots"></div>'
    + '<div class="wr-top" id="plhWrSegs"></div>'
    + '<button type="button" class="wr-close" id="plhWrClose">✕</button>'
    + '<div class="wr-stage" id="plhWrStage"></div>'
    + '<div class="wr-foot"><span id="plhWrHint">دوس على يمين الشاشة تكمل</span><div class="wr-nav" id="plhWrNav"></div></div>';
  document.body.appendChild(el);
  return el;
}

function slideHTML(s) {
  if (s.kind === "num") {
    return '<div class="wr-slide"><div class="wr-kicker">' + esc(s.kicker || "") + '</div>'
      + '<div class="wr-num">' + esc(s.num) + '</div>'
      + (s.big ? '<div class="wr-big sm" style="margin-top:10px">' + esc(s.big) + '</div>' : '')
      + (s.sub ? '<div class="wr-sub">' + s.sub + '</div>' : '')
      + '</div>';
  }
  if (s.kind === "list") {
    return '<div class="wr-slide"><div class="wr-kicker">' + esc(s.kicker || "") + '</div>'
      + (s.big ? '<div class="wr-big sm">' + esc(s.big) + '</div>' : '')
      + '<div class="wr-list">' + (s.rows || []).map(r => '<div class="wr-row"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>').join("") + '</div>'
      + (s.sub ? '<div class="wr-sub">' + s.sub + '</div>' : '')
      + '</div>';
  }
  return '<div class="wr-slide"><div class="wr-kicker">' + esc(s.kicker || "") + '</div>'
    + '<div class="wr-big">' + esc(s.big || "") + '</div>'
    + (s.sub ? '<div class="wr-sub">' + s.sub + '</div>' : '')
    + '</div>';
}

/* ---------------- البيانات ---------------- */
async function readAll(coll, filters) {
  try {
    const cons = (filters || []).map(f => SHIM.where(f[0], "==", f[1]));
    const ref = cons.length ? SHIM.query(SHIM.collection(SHIM.db, coll), ...cons) : SHIM.collection(SHIM.db, coll);
    const snap = await Promise.race([
      SHIM.getDocs(ref),
      new Promise((res) => setTimeout(() => res(null), 9000))
    ]);
    if (!snap) return [];
    return (snap.docs || []).map(d => Object.assign({ id: d.id }, d.data() || {}));
  } catch (e) { console.warn("wrapped read " + coll, e && e.message); return []; }
}

function moneyClass(reason) {
  const t = String(reason || "");
  if (/شراء|اشتريت|شرا /.test(t)) return "شراء لاعبين في السوق";
  if (/بيع|بعت/.test(t)) return "بيع حصص";
  if (/باكدج|باقة|باكدجات/.test(t)) return "باكدجات";
  if (/إطار|اطار|فريم/.test(t)) return "إطارات";
  if (/اشتراك|برو|خطة/.test(t)) return "اشتراكات وخطط";
  if (/ضريبة/.test(t)) return "ضريبة";
  if (/خصم/.test(t)) return "خصومات";
  if (/كويز/.test(t)) return "كويز";
  if (/توقع/.test(t)) return "توقعات";
  if (/توزيع أرباح|حصة المستثمرين|أرباح/.test(t)) return "أرباح المستثمرين";
  if (/جائزة|مكافأة|بونص|كأس|بطولة|مركز/.test(t)) return "جوائز ومكافآت";
  if (/سحب|إيداع|تحويل/.test(t)) return "تحويلات";
  return "حركات تانية";
}

async function buildPlayer(pid) {
  const [players, allMatches, ledger, allClips, votes, quiz] = await Promise.all([
    readAll("players"), readAll("comp_matches"), readAll("points_log", [["playerId", pid]]),
    readAll("clips"), readAll("clip_votes"), readAll("quiz_attempts", [["playerId", pid]])
  ]);
  const me = players.find(p => nrm(p.id) === nrm(pid)) || { id: pid, name: pid };
  const matches = allMatches.filter(m => m && m.status === "completed" && m.homeName && m.awayName);
  const mine = matches.filter(m => nrm(m.homeName) === nrm(me.name) || nrm(m.awayName) === nrm(me.name));
  let w = 0, d = 0, l = 0, gf = 0, ga = 0, cs = 0;
  const results = [];
  mine.forEach(m => {
    const home = nrm(m.homeName) === nrm(me.name);
    const my = Number(home ? m.homeGoals : m.awayGoals) || 0;
    const op = Number(home ? m.awayGoals : m.homeGoals) || 0;
    const opp = home ? m.awayName : m.homeName;
    gf += my; ga += op;
    if (op === 0) cs++;
    if (my > op) w++; else if (my < op) l++; else d++;
    results.push({ my, op, opp, m });
  });
  const best = results.slice().sort((a, b) => (b.my - b.op) - (a.my - a.op))[0];
  const worst = results.slice().sort((a, b) => (a.my - a.op) - (b.my - b.op))[0];

  const earned = ledger.filter(x => Number(x.delta) > 0).reduce((s, x) => s + Number(x.delta || 0), 0);
  const spent = ledger.filter(x => Number(x.delta) < 0).reduce((s, x) => s + Math.abs(Number(x.delta || 0)), 0);
  const now = Number(me.points || 0);
  const cats = {};
  ledger.filter(x => Number(x.delta) < 0).forEach(x => { const k = moneyClass(x.reason); cats[k] = (cats[k] || 0) + Math.abs(Number(x.delta || 0)); });
  const bigSpend = ledger.filter(x => Number(x.delta) < 0).sort((a, b) => Math.abs(Number(b.delta)) - Math.abs(Number(a.delta)))[0];

  const clips = allClips.filter(c => nrm(c.playerId) === nrm(pid));
  const voteCount = {};
  votes.forEach(v => { const k = String(v.clipId || ""); if (k) voteCount[k] = (voteCount[k] || 0) + 1; });
  const myVotes = clips.reduce((s, c) => s + (voteCount[String(c.id)] || 0), 0);
  const bestClip = clips.slice().sort((a, b) => (voteCount[String(b.id)] || 0) - (voteCount[String(a.id)] || 0))[0];

  const bestQuiz = quiz.map(q => Number(q.score || q.correct || 0)).sort((a, b) => b - a)[0];

  let price = 0, series = [];
  const [hist, holders, hisBuys] = await Promise.all([
    readAll("market_history", [["playerId", pid]]),
    readAll("market_holdings", [["playerId", pid]]),
    readAll("market_holdings", [["investorId", pid]])
  ]);
  try {
    const snap = await Promise.race([SHIM.getDoc(SHIM.doc(SHIM.db, "market_prices", pid)), new Promise((r) => setTimeout(() => r(null), 6000))]);
    const p = (snap && snap.exists && snap.exists() ? snap.data() : null) || null;
    if (p) { price = Number(p.price || 0); series = Array.isArray(p.series) ? p.series.slice() : []; }
  } catch (e) {}
  const prices = hist.map(h => Number(h.price || 0)).filter(x => x > 0);
  if (price > 0) prices.push(price);
  const hi = prices.length ? Math.max.apply(null, prices) : 0;
  const lo = prices.length ? Math.min.apply(null, prices) : 0;
  const holderCost = holders.reduce((s, h) => s + Number(h.cost || 0), 0);
  const holderNow = holders.reduce((s, h) => s + (Number(h.pct || 0) * price), 0);

  const S = [];
  S.push({ kind: "title", kicker: "ملخص ٢٠٢٦", big: String(me.name || pid), sub: "سنة كاملة في دوري المحترفين" });
  if (mine.length) {
    S.push({ kind: "num", kicker: "الماتشات", num: fmt(mine.length), big: "ماتش لعبتهم", sub: "كسبت " + fmt(w) + " • تعادلت " + fmt(d) + " • خسرت " + fmt(l) });
    S.push({ kind: "num", kicker: "الأهداف", num: fmt(gf), big: "جون سجلتهم", sub: "وعليك " + fmt(ga) + " جون" });
    if (cs > 0) S.push({ kind: "num", kicker: "الشباك النظيفة", num: fmt(cs), big: "ماتش من غير ما تدخل فيك", sub: "" });
    if (best && best.my > best.op) S.push({ kind: "num", kicker: "أحسن نتيجة", num: best.my + "-" + best.op, big: "قدام " + best.opp, sub: "" });
    if (worst && worst.my < worst.op) S.push({ kind: "num", kicker: "أوحش نتيجة", num: worst.my + "-" + worst.op, big: "قدام " + worst.opp, sub: "" });
  }
  if (Number(me.trophies || 0) > 0) S.push({ kind: "num", kicker: "البطولات", num: fmt(me.trophies), big: "بطولة", sub: "" });
  if (price > 0) {
    S.push({ kind: "num", kicker: "سعرك في السوق", num: fmt(price), big: "نقطة النهاردة", sub: (hi ? "أعلى سعر " + fmt(hi) : "") + (lo ? " • أقل سعر " + fmt(lo) : "") });
  }
  if (hisBuys.length) {
    const cost = hisBuys.reduce((s, h) => s + Number(h.cost || 0), 0);
    S.push({ kind: "num", kicker: "استثماراتك", num: fmt(hisBuys.length), big: "لاعب شاري فيهم", sub: "دفعت فيهم " + fmt(cost) + " نقطة" });
  }
  if (holders.length) {
    const diff = holderNow - holderCost;
    S.push({ kind: "num", kicker: "اللي شاريين فيك", num: fmt(holders.length), big: "مستثمر", sub: "حصصهم بتساوي " + fmt(holderNow) + " نقطة • " + (diff >= 0 ? "كسبانين " : "خسرانين ") + fmt(Math.abs(diff)) });
  }
  if (clips.length) S.push({ kind: "num", kicker: "الكليبات", num: fmt(clips.length), big: "كليب نزلت بيه", sub: "خدوا " + fmt(myVotes) + " صوت" + (bestClip ? " • أحسن كليب خد " + fmt(voteCount[String(bestClip.id)] || 0) : "") });
  if (quiz.length) S.push({ kind: "num", kicker: "الكويز", num: fmt(quiz.length), big: "مرة لعبت", sub: (bestQuiz != null ? "أحسن نتيجة " + fmt(bestQuiz) + " صح" : "") });
  /* الاشتراك: من خطة اللاعب نفسها — الخطة السارية أو آخر خطة، ومدة الاشتراك، واللي عمله وهو مشترك */
  try {
    const plan = (me.coach && me.coach.plan) || null;
    if (plan && (plan.pro || Number(plan.price) > 0)) {
      const from = tsMs(plan.startsAt), to = tsMs(plan.endsAt);
      const paidQuiz = quiz.filter(q => q && (q.paid === true || String(q.paid) === "true")).length;
      const freeQuiz = quiz.length - paidQuiz;
      const extraRounds = quiz.filter(q => Number(q.round || 1) > 1).length;
      const dstr = (ms) => { try { return ms ? new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long", year: "numeric" }).format(new Date(ms)) : ""; } catch (e) { return ""; } };
      const rows = [];
      if (from) rows.push(["من", dstr(from)]);
      if (to) rows.push(["لحد", dstr(to)]);
      if (Number(plan.price) > 0) rows.push(["دفعت", fmt(plan.price) + " نقطة"]);
      rows.push(["كويز على الخطة", fmt(paidQuiz)]);
      if (freeQuiz > 0) rows.push(["كويز على المجاني", fmt(freeQuiz)]);
      if (extraRounds > 0) rows.push(["جولات زيادة فتحتها", fmt(extraRounds)]);
      S.push({ kind: "list", kicker: "الاشتراك", big: "خطة " + (plan.pro ? "برو" : "مدفوعة"), rows: rows });
    }
  } catch (e) {}

  S.push({ kind: "num", kicker: "كسبت في السنة", num: fmt(earned), big: "نقطة دخلتلك", sub: "" });
  S.push({ kind: "num", kicker: "صرفت في السنة", num: fmt(spent), big: "نقطة خرجت منك", sub: "" });
  S.push({ kind: "num", kicker: "معاك دلوقتي", num: fmt(now), big: "نقطة", sub: "" });
  const catRows = Object.keys(cats).sort((a, b) => cats[b] - cats[a]).map(k => [k, fmt(cats[k])]);
  if (catRows.length) S.push({ kind: "list", kicker: "راحت فين", big: "توزيع اللي صرفته", rows: catRows });
  if (bigSpend) S.push({ kind: "num", kicker: "أكبر مصروف", num: fmt(Math.abs(Number(bigSpend.delta))), big: String(bigSpend.reason || "مصروف"), sub: "" });
  S.push({ kind: "title", kicker: "٢٠٢٦", big: String(me.name || pid), sub: "دي كانت سنتك في دوري المحترفين" });
  return S;
}

async function buildLeague() {
  const [pl0, mt0, prices, clips, votes] = await Promise.all([
    readAll("players"), readAll("comp_matches"), readAll("market_prices"), readAll("clips"), readAll("clip_votes")
  ]);
  const players = pl0.filter(p => p && p.name && !/^zz_/i.test(String(p.id)));
  const matches = mt0.filter(m => m && m.status === "completed" && m.homeName && m.awayName);
  let goals = 0; const scorer = {}; let biggest = null;
  matches.forEach(m => {
    const hg = Number(m.homeGoals) || 0, ag = Number(m.awayGoals) || 0;
    goals += hg + ag;
    scorer[m.homeName] = (scorer[m.homeName] || 0) + hg;
    scorer[m.awayName] = (scorer[m.awayName] || 0) + ag;
    const diff = Math.abs(hg - ag);
    if (!biggest || diff > Math.abs((Number(biggest.homeGoals) || 0) - (Number(biggest.awayGoals) || 0))) biggest = m;
  });
  const topScorer = Object.keys(scorer).sort((a, b) => scorer[b] - scorer[a])[0];
  const trophies = players.reduce((s, p) => s + Number(p.trophies || 0), 0);
  const best = prices.slice().sort((a, b) => Number(b.price || 0) - Number(a.price || 0))[0];
  const vc = {}; votes.forEach(v => { const k = String(v.clipId || ""); if (k) vc[k] = (vc[k] || 0) + 1; });
  const bestClip = clips.slice().sort((a, b) => (vc[String(b.id)] || 0) - (vc[String(a.id)] || 0))[0];
  const S = [];
  S.push({ kind: "title", kicker: "ملخص ٢٠٢٦", big: "دوري المحترفين", sub: "السنة كلها في كام شاشة" });
  S.push({ kind: "num", kicker: "الماتشات", num: fmt(matches.length), big: "ماتش خلص في التطبيق", sub: "" });
  S.push({ kind: "num", kicker: "الأهداف", num: fmt(goals), big: "جون اتسجل", sub: "" });
  S.push({ kind: "num", kicker: "اللاعبين", num: fmt(players.length), big: "لاعب في الدوري", sub: "" });
  if (trophies) S.push({ kind: "num", kicker: "البطولات", num: fmt(trophies), big: "بطولة اتكسبت", sub: "" });
  if (topScorer) S.push({ kind: "num", kicker: "الهداف", num: fmt(scorer[topScorer]), big: topScorer, sub: "أكتر واحد سجل" });
  if (biggest) S.push({ kind: "num", kicker: "أكبر فوز", num: (Number(biggest.homeGoals) || 0) + "-" + (Number(biggest.awayGoals) || 0), big: biggest.homeName + " ضد " + biggest.awayName, sub: "" });
  if (best) S.push({ kind: "num", kicker: "أغلى لاعب", num: fmt(best.price), big: best.playerId, sub: "أعلى سعر في السوق" });
  if (bestClip) S.push({ kind: "num", kicker: "أشهر كليب", num: fmt(vc[String(bestClip.id)] || 0), big: "صوت", sub: "أكتر كليب اتشاف" });
  S.push({ kind: "title", kicker: "٢٠٢٦", big: "دوري المحترفين", sub: "سنة تانية على الطريق" });
  return S;
}

let WR = { slides: [], i: 0 };

function render() {
  const stage = document.getElementById("plhWrStage");
  const segs = document.getElementById("plhWrSegs");
  const nav = document.getElementById("plhWrNav");
  if (!stage || !segs) return;
  segs.innerHTML = WR.slides.map((s, k) => '<div class="wr-seg ' + (k < WR.i ? "done" : k === WR.i ? "cur" : "") + '"><i></i></div>').join("");
  stage.innerHTML = slideHTML(WR.slides[WR.i] || { kind: "title", big: "مفيش بيانات" });
  if (nav) {
    const last = WR.i >= WR.slides.length - 1;
    nav.innerHTML = (WR.i > 0 ? '<button type="button" onclick="plhWrPrev()">السابق</button>' : '')
      + (last ? '<button type="button" class="wr-share" onclick="plhWrShot()">احفظ الصورة</button>' : '<button type="button" onclick="plhWrNext()">التالي</button>');
  }
}

window.plhWrNext = function () { if (WR.i < WR.slides.length - 1) { WR.i++; render(); } };
window.plhWrPrev = function () { if (WR.i > 0) { WR.i--; render(); } };
window.plhWrClose = function () { const el = document.getElementById("plhWr"); if (el) el.classList.remove("on"); };

window.plhWrappedOpen = async function (pid) {
  try {
    const el = shell();
    el.classList.add("on");
    const stage = document.getElementById("plhWrStage");
    if (stage) stage.innerHTML = '<div class="wr-slide"><div class="wr-kicker">ملخص ٢٠٢٦</div><div class="wr-big sm">بنجهزلك سنتك…</div></div>';
    const slides = pid ? await buildPlayer(pid) : await buildLeague();
    WR = { slides: slides.length ? slides : [{ kind: "title", big: "مفيش بيانات لسه" }], i: 0 };
    render();
    el.onclick = function (ev) {
      try {
        if (ev.target && (ev.target.closest(".wr-close") || ev.target.closest(".wr-nav"))) return;
        const x = ev.clientX || 0;
        if (x > window.innerWidth * 0.42) window.plhWrNext(); else window.plhWrPrev();
      } catch (e) {}
    };
    try {
      let y0 = null;
      el.addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; }, { passive: true });
      el.addEventListener("touchend", (e) => { const y1 = e.changedTouches[0].clientY; if (y0 != null && (y1 - y0) > 90) window.plhWrClose(); y0 = null; }, { passive: true });
    } catch (e) {}
    document.getElementById("plhWrClose").onclick = function () { window.plhWrClose(); };
  } catch (e) { console.warn("wrapped", e); }
};

window.plhWrShot = async function () {
  try {
    const s = WR.slides[WR.slides.length - 1] || {};
    const c = document.createElement("canvas");
    c.width = 1080; c.height = 1920;
    const g = c.getContext("2d");
    g.fillStyle = "#07090f"; g.fillRect(0, 0, 1080, 1920);
    g.strokeStyle = "rgba(245,196,83,.12)"; g.lineWidth = 2;
    for (let x = 0; x < 1080; x += 90) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1920); g.stroke(); }
    for (let y = 0; y < 1920; y += 90) { g.beginPath(); g.moveTo(0, y); g.lineTo(1080, y); g.stroke(); }
    g.fillStyle = "#f5c453"; g.font = "900 54px system-ui, sans-serif"; g.textAlign = "center";
    g.fillText("ملخص ٢٠٢٦", 540, 780);
    g.fillStyle = "#ffffff"; g.font = "900 96px system-ui, sans-serif";
    g.fillText(String(s.big || "دوري المحترفين").slice(0, 18), 540, 940);
    g.fillStyle = "#c9d3e6"; g.font = "700 40px system-ui, sans-serif";
    g.fillText("دوري المحترفين — Pro League Hub", 540, 1060);
    const url = c.toDataURL("image/png");
    const a = document.createElement("a"); a.href = url; a.download = "pro-league-2026.png"; a.click();
  } catch (e) { console.warn("wrapped shot", e); }
};

/* ---------------- الأزرار ---------------- */
function meId() {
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
      b.style.cssText = "width:100%;margin:10px 0;padding:14px;border:1px solid rgba(245,196,83,.45);border-radius:16px;background:linear-gradient(180deg,rgba(245,196,83,.16),rgba(245,196,83,.06));color:#f5c453;font-family:inherit;font-weight:900;font-size:15px;cursor:pointer";
      b.textContent = "✨ ملخص ٢٠٢٦ — السنة كلها";
      b.onclick = function () { window.plhWrappedOpen(null); };
      home.insertBefore(b, home.firstChild);
    }
    const prof = document.getElementById("profileSec");
    if (prof && !document.getElementById("plhWrBtnProf")) {
      const b2 = document.createElement("button");
      b2.id = "plhWrBtnProf"; b2.type = "button";
      b2.style.cssText = "width:100%;margin:8px 0 12px;padding:12px;border:1px solid rgba(245,196,83,.45);border-radius:14px;background:rgba(245,196,83,.10);color:#f5c453;font-family:inherit;font-weight:900;font-size:14px;cursor:pointer";
      b2.textContent = "✨ ملخص ٢٠٢٦ بتاعك";
      b2.onclick = function () { const id = meId(); if (id) window.plhWrappedOpen(id); };
      prof.insertBefore(b2, prof.firstChild);
    }
  } catch (e) {}
}
setTimeout(mountButtons, 2500);
setTimeout(mountButtons, 7000);
try { document.addEventListener("plh:nav", mountButtons); } catch (e) {}
