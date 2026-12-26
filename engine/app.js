/* ===================================================================
   app.js: the arena. State, session flow and screens.
   Content comes only from packs (packs/*.js or pasted in the app).
   Memory model lives in sched.js; parsing/validation in packs.js.
   =================================================================== */
(function () {
'use strict';
var SE = window.SE, SC = SE.sched, PK = SE.packs, DAY = SC.DAY;
var $ = function (id) { return document.getElementById(id); };
var A = $('app');

/* ---------- storage (every access guarded; the app works without it) ---------- */
var LS = {
  get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
};
var CFG = Object.assign({ cur: '', nt: 0, cf: 1, tl: 15, vw: '' }, LS.get('se2:cfg') || {});
var USER = LS.get('se2:packs'); if (!Array.isArray(USER)) USER = [];
function saveCfg() { LS.set('se2:cfg', CFG); }
function themeNow() { var t = CFG.th || 'dark'; return t === 'auto' ? (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : t; }
function themeLbl() { return { dark: '☾ Dark', light: '☀ Light', auto: '◐ Auto' }[CFG.th || 'dark']; }
/* eye-care: light mode blends from crisp paper (0) to a warm, dim sepia (100) */
var DIMV = { bg: ['#f4f5f7', '#bfb494'], card: ['#ffffff', '#cfc4a5'], card2: ['#eef0f4', '#c0b390'], bd: ['#dfe3ea', '#a99c78'], fg: ['#1d2330', '#2b2518'], mut: ['#677085', '#5e5238'],
  tx: ['#252b38', '#2f291b'], tx2: ['#444c5c', '#483f29'], rule: ['#e3e6ec', '#b0a381'], bar: ['#e3e6ec', '#b0a381'], navbg: ['#fafbfc', '#b8ad8d'], sidebg: ['#fafbfc', '#b8ad8d'], inner: ['#ffffff', '#cfc4a5'], ac: ['#3566d6', '#38558f'] };
function mixc(a, b, t) { var p = function (h, i) { return parseInt(h.substr(1 + i * 2, 2), 16); }, o = '#'; for (var i = 0; i < 3; i++) { var v = Math.round(p(a, i) + (p(b, i) - p(a, i)) * t); o += (v < 16 ? '0' : '') + v.toString(16); } return o; }
function dimNow() { return CFG.dim == null ? 75 : +CFG.dim; }
function applyDim(light) {
  var st = document.documentElement.style, t = dimNow() / 100;
  Object.keys(DIMV).forEach(function (k) { if (light) st.setProperty('--' + k, mixc(DIMV[k][0], DIMV[k][1], t)); else st.removeProperty('--' + k); });
  if (light) { st.setProperty('--panel1', mixc('#ffffff', '#cfc4a5', t)); st.setProperty('--card', mixc('#ffffff', '#cfc4a5', t)); st.setProperty('--glass', mixc('#ffffff', '#cfc4a5', t)); st.setProperty('--btnbg', mixc('#3566d6', '#38558f', t)); }
  else ['--panel1', '--glass', '--btnbg'].forEach(function (k) { st.removeProperty(k); });
}
function applyTheme() {
  var r = themeNow(); document.documentElement.setAttribute('data-theme', r); applyDim(r === 'light');
  var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', r === 'light' ? mixc('#f4f5f7', '#bfb494', dimNow() / 100) : '#13161b');
  Array.prototype.forEach.call(document.querySelectorAll('[data-act="theme"] .thl'), function (e) { e.textContent = themeLbl(); });
}
function applySb() { document.body.classList.toggle('sb-off', !!CFG.sb); }
applyTheme();
if (window.matchMedia) { try { matchMedia('(prefers-color-scheme: light)').addEventListener('change', function () { if (CFG.th === 'auto') applyTheme(); }); } catch (e) {} }
function saveUser() { LS.set('se2:packs', USER); }

/* ---------- small helpers ---------- */
var MFN = null;
function modal(msg, fn, label) {
  closeModal(); MFN = fn;
  var m = document.createElement('div'); m.id = 'modal'; m.className = 'modal';
  m.innerHTML = '<div class="mbox" role="alertdialog" aria-modal="true"><p>' + esc(msg) + '</p><div class="chips">' + btn(esc(label || 'Yes'), 'mok') + btn('Cancel', 'mno', {}, 'g') + '</div></div>';
  document.body.appendChild(m);
}
function closeModal() { var m = document.getElementById('modal'); if (m) m.remove(); MFN = null; }
function toast(msg) {
  var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t);
  setTimeout(function () { t.remove(); }, 3800);
}
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function sh(a) { var r = a.slice(); for (var i = r.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function dk(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function today() { return dk(new Date()); }
function dparse(s) { var a = String(s).split('-'); return new Date(+a[0], +a[1] - 1, +a[2], 8); }   // exam day, 08:00 local
function pct(x) { return Math.round(Math.max(0, Math.min(1, x)) * 100); }
function ago(ms) { var h = ms / 36e5; return h < 1 ? Math.max(1, Math.round(ms / 6e4)) + ' min' : h < 36 ? Math.round(h) + ' h' : Math.round(h / 24) + ' days'; }
function btn(label, act, data, cls) {
  var d = ''; for (var k in (data || {})) d += ' data-' + k + '="' + esc(data[k]) + '"';
  return '<button class="btn' + (cls ? ' ' + cls : '') + '" data-act="' + act + '"' + d + '>' + label + '</button>';
}
var ICO = {
  home: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  book: '<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  exam: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
  star: '<path d="M12 3l2.8 5.9 6.2.8-4.6 4.3 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.7l6.2-.8z"/>',
  plan: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>'
};
function ico(n) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICO[n] + '</svg>'; }
function scr(n) {
  document.body.setAttribute('data-s', n);
  var e = document.getElementById('sbpi'); if (e && P && L) e.style.width = pct(L.filter(function (l) { return P.rd[l.id]; }).length / Math.max(L.length, 1)) + '%';
}
function arr(dir, label, act, data) { var d = ''; for (var k in (data || {})) d += ' data-' + k + '="' + esc(data[k]) + '"'; return '<button class="arrow" aria-label="' + esc(label) + '" title="' + esc(label) + '" data-act="' + act + '"' + d + '>' + (dir < 0 ? '‹' : '›') + '</button>'; }
function back(label, act, data) { var d = ''; for (var k in (data || {})) d += ' data-' + k + '="' + esc(data[k]) + '"'; var nm = label.replace(/^[←✕]\s*/, ''); return '<button class="back arrow" aria-label="' + esc(nm) + '" title="' + esc(nm) + '" data-act="' + act + '"' + d + '>' + (label.charAt(0) === '✕' ? '✕' : '‹') + '</button>'; }
/* ---------- pack registry ---------- */
var PACKS = {}, PACK = null, P = null, ALL = [], QM = {}, L = [], LM = {};

function registry() {
  PACKS = {};
  (SE.builtin || []).forEach(function (raw) {
    var r = PK.fromObject(raw);
    if (r.pack) { r.pack.widgets = raw.widgets || null; r.pack.builtin = true; PACKS[r.pack.id] = r.pack; }
  });
  USER.forEach(function (u) { var r = PK.parse(u.text); if (r.pack) { r.pack.user = true; r.pack.text = u.text; PACKS[r.pack.id] = r.pack; } });
}

function blank(p) {
  p = p && typeof p === 'object' ? p : {};
  p.c = p.c || {}; p.ls = p.ls || {}; p.rd = p.rd || {}; p.pre = p.pre || {}; p.sv = p.sv || {}; p.xp = p.xp || 0;
  p.ed = p.ed || {}; p.cq = Array.isArray(p.cq) ? p.cq : []; p.mn = p.mn || {}; p.ex = p.ex || '';
  p.plan = p.plan && p.plan.tasks ? p.plan : null; p.day = p.day || { d: '', n: 0 }; p.st = p.st || { last: '', n: 0 }; p.note = p.note || '';
  return p;
}

/* progress from the first version of this app (boxes 0..4) becomes memory cards */
function migrateOld(id) {
  var o = LS.get('eng:' + id); if (!o || typeof o !== 'object') return null;
  var S0 = [0.3, 1.5, 4, 9, 20], IVd = [0, 1, 3, 7, 14], p = blank({});
  Object.keys(o.qs || {}).forEach(function (q) {
    var s = o.qs[q]; if (!s || typeof s.b !== 'number') return;
    var b = Math.max(0, Math.min(4, s.b));
    p.c[q] = { s: S0[b], d: 5, last: (s.due || Date.now()) - IVd[b] * DAY, due: s.due || Date.now(), n: 1 + b, l: b === 0 ? 1 : 0, k: b, hc: 0 };
  });
  Object.keys(o.ls || {}).forEach(function (k) { p.ls[k] = o.ls[k]; p.rd[k] = 1; });
  p.sv = o.sv || {}; p.xp = o.xp || 0; p.ed = o.ed || {}; p.cq = (o.cq || []).map(function (q) { q.t = 'mcq'; q.src = 'notes'; return q; });
  if (o.nt) CFG.nt = 1; if (o.vw) CFG.vw = o.vw; if (o.pn) p.pn = o.pn;
  return p;
}

function loadProgress(id) {
  var p = blank(LS.get('se2:p:' + id) || migrateOld(id));
  // material may have changed since last time: carry progress onto edited questions
  if (Array.isArray(p.snap)) {
    var rr = PK.reconcile(p.snap, PACKS[id].questions, p.c), moved = Object.keys(rr.map);
    moved.forEach(function (o) {
      var n = rr.map[o];
      ['c', 'sv', 'mn'].forEach(function (f) { if (p[f][o] != null) { p[f][n] = p[f][o]; delete p[f][o]; } });
    });
    if (moved.length || rr.fresh || rr.gone) p.note = 'Material updated: progress kept on ' + rr.kept + ' questions (' + moved.length + ' edited), ' + rr.fresh + ' new, ' + rr.gone + ' retired.';
  }
  p.snap = PACKS[id].questions.map(function (q) { return { id: q.id, s: q.s, q: q.q, a: q.a }; });
  return p;
}
function saveP() { if (P) LS.set('se2:p:' + PACK.id, P); }

function rebuild() {
  var first = PACK.lessons[0] ? PACK.lessons[0].id : '';
  P.cq.forEach(function (q) { if (!LM[q.s]) q.s = first; });
  L = PACK.lessons; LM = {}; L.forEach(function (l) { LM[l.id] = l; });
  P.cq.forEach(function (q) { if (!LM[q.s]) q.s = first; });
  ALL = PACK.questions.concat(P.cq); QM = {}; ALL.forEach(function (q) { QM[q.id] = q; });
}

function usePack(id) {
  if (!PACKS[id]) id = Object.keys(PACKS)[0];
  if (!id) { PACK = null; P = null; return false; }
  PACK = PACKS[id]; CFG.cur = id; saveCfg();
  L = PACK.lessons; LM = {}; L.forEach(function (l) { LM[l.id] = l; });
  P = loadProgress(id); rebuild(); saveP();
  return true;
}

function LN(l) { var e = P.ed[l.id]; return { key: e ? e.key : l.key, teach: e ? e.teach : l.teach, facts: e ? e.facts : l.facts, ed: !!e }; }
function setExam(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v || '')) return;                 // half-typed or cleared field: ignore, do not re-render
  var y = +v.slice(0, 4); if (y < 2024 || y > 2100) return;           // typing the year digit by digit passes through 0002, 0020, 0202...
  if (v < today()) { toast('That date has already passed.'); return; }
  P.ex = v; saveP(); if (document.body.dataset.s === 'settings') settings(); else home();
}
function examTs() { return P.ex ? dparse(P.ex).getTime() : 0; }
function cardsList() { return ALL.map(function (q) { return { id: q.id, s: q.s }; }); }

/* ---------- derived numbers for the dashboard ---------- */
function stats() {
  var now = Date.now(), o = { now: now, seen: 0, due: 0, weak: 0, leech: 0, mast: 0, fresh: 0, perL: {} };
  L.forEach(function (l) { o.perL[l.id] = { n: 0, seen: 0, r: 0, due: 0, weak: 0 }; });
  ALL.forEach(function (q) {
    var s = P.c[q.id], pl = o.perL[q.s]; if (!pl) return;
    pl.n++;
    if (!s) { o.fresh++; return; }
    o.seen++; pl.seen++; pl.r += SC.retrAt(s, now);
    if (s.due <= now) { o.due++; pl.due++; }
    if (s.l > 0 && s.k === 0) { o.weak++; pl.weak++; }
    if (SC.isLeech(s)) o.leech++;
    if (SC.isMastered(s, now)) o.mast++;
  });
  var cl = cardsList(), ex = examTs();
  o.ready = SC.readiness(cl, P.c, now);
  o.readyExam = ex > now ? SC.readiness(cl, P.c, ex) : null;
  o.days = ex > now ? (ex - now) / DAY : null;
  o.forecast = SC.forecast(cl, P.c, now, 7);
  o.unread = L.filter(function (l) { return !P.rd[l.id]; });
  return o;
}

/* ===================================================================
   SESSIONS: one runner for every mode (mission, lesson, drill, saved, pre-test)
   =================================================================== */
var R = null, X = null, XT = null, TM = null, TD = 0, HS = 0, CUR = '';

function tStop() { clearInterval(TM); TM = null; }
var PX = null;
function halt() { if (SE.final) SE.final.halt(); tStop(); clearInterval(XT); XT = null; R = null; X = null; PX = null; document.body.classList.remove('exam'); scr(''); }

function tStart() {
  tStop();
  if (CFG.nt || !R || !R.item || R.item.t !== 'mcq') return;
  TD = Date.now() + CFG.tl * 1000;
  TM = setInterval(function () {
    if (document.hidden || !R) return;
    var left = (TD - Date.now()) / 1000, b = $('tb2');
    if (!b) { tStop(); return; }
    b.style.width = Math.max(left / CFG.tl * 100, 0) + '%';
    $('tl').textContent = Math.ceil(Math.max(left, 0));
    if (left <= 0) { tStop(); pick(-1); }
  }, 100);
}
/* leaving the tab must not cost the learner a question: shift the deadline by the time away */
document.addEventListener('visibilitychange', function () {
  if (document.hidden) { HS = Date.now(); return; }
  if (!HS) return;
  var d = Date.now() - HS; HS = 0;
  if (TM) TD += d;
  if (R) R.hid = (R.hid || 0) + d;
});

function bump() {
  var t = today();
  if (P.day.d !== t) P.day = { d: t, n: 0 };
  P.day.n++;
  if (P.st.last !== t) { P.st.n = P.st.last === dk(new Date(Date.now() - DAY)) ? P.st.n + 1 : 1; P.st.last = t; }
}
function streak() { var y = dk(new Date(Date.now() - DAY)); return P.st.last === today() || P.st.last === y ? P.st.n : 0; }

function start(o) {
  halt();
  scr('play');
  if (!o.ids.length) return home();
  R = { mode: o.mode, title: o.title, items: o.ids.map(function (id) { return { id: id, rq: 0 }; }), i: 0, log: [], xp: 0, st: 0,
        noS: !!o.noSched, cf: !!CFG.cf && !o.noSched, lesson: o.lesson || '', min: o.min || 0, kind: o.kind || '', tok: 0, rqn: {}, hid: 0 };
  ask();
}

function qrow() {
  return '<div class="qrow">' +
    (CFG.nt || R.item.t !== 'mcq' ? '<span class="spacer"></span>'
      : '<div class="bar"><i id="tb2" class="ac" style="width:100%"></i></div><span id="tl" class="num">' + CFG.tl + '</span>') +
    '<button class="btn g s" id="svb" data-act="sv">' + (P.sv[CUR] ? '★ Saved' : '☆ Save') + '</button></div>';
}

function ask() {
  var it = R.items[R.i], q = QM[it.id];
  if (!q) { R.i++; return R.i < R.items.length ? ask() : finish(); }
  R.item = q; R.it = it; R.phase = 'ans'; R.t0 = Date.now(); R.hid = 0; R.ok = false; R.j = -2; R.tok++; CUR = q.id;
  var h = (R.lesson ? back('← Lesson', 'lesson', { id: R.lesson }) : back('✕ Quit', 'menu')) +
    '<div class="mut">' + esc(R.title) + ' · ' + (R.i + 1) + '/' + R.items.length + ' · 🔥 ' + R.st + ' · ⭐ ' + R.xp + (it.rq ? ' · ↻ retry' : '') + '</div>' +
    qrow() + '<h2>' + esc(q.q) + '</h2>';
  if (q.t === 'mcq') {
    R.o = sh([q.a].concat(q.w)); R.ci = R.o.indexOf(q.a);
    h += '<div id="opts">' + R.o.map(function (t, j) { return '<button class="opt" data-act="pick" data-j="' + j + '"><i class="ol">' + String.fromCharCode(65 + j) + '</i><span>' + esc(t) + '</span></button>'; }).join('') + '</div>';
  } else {
    h += '<textarea id="ty" rows="2" placeholder="Type it (or say it out loud) before you reveal"></textarea>' + btn('Reveal', 'reveal');
  }
  A.innerHTML = h + '<div id="f"></div>';
  tStart(); window.scrollTo(0, 0);
}

function pick(j) {
  if (!R || R.phase !== 'ans' || R.item.t !== 'mcq') return;
  tStop();
  R.ms = Date.now() - R.t0 - (R.hid || 0); R.j = j; R.ok = j >= 0 && j === R.ci;
  A.querySelectorAll('.opt').forEach(function (e, k) { e.disabled = true; if (k === j) e.classList.add('sel'); });
  if (R.cf && j >= 0 && !R.it.rq) {
    R.phase = 'conf';
    $('f').innerHTML = '<div class="conf"><div class="mut">How sure were you?</div><div class="chips">' +
      btn('1 · Guess', 'conf', { c: 0 }, 'g') + btn('2 · Think so', 'conf', { c: 1 }, 'g') + btn('3 · Sure', 'conf', { c: 2 }, 'g') + '</div></div>';
  } else settle(null);
}
function conf(c) { if (R && R.phase === 'conf') settle(c); }

function reveal() {
  if (!R || R.phase !== 'ans' || R.item.t === 'mcq') return;
  var q = R.item, ty = $('ty'), typed = ty ? ty.value.trim() : '';
  R.ms = Date.now() - R.t0 - (R.hid || 0); R.phase = 'grade'; R.typed = typed;
  var accepted = [q.a].concat(q.alt || []).map(PK.norm), hit = typed && accepted.indexOf(PK.norm(typed)) >= 0;
  A.querySelector('[data-act="reveal"]').remove();
  if (ty) ty.disabled = true;
  $('f').innerHTML = '<div class="fb ' + (hit ? 'ok' : '') + '"><b>Answer:</b> ' + esc(q.a) + (q.alt && q.alt.length ? ' <span class="mut">(also: ' + esc(q.alt.join(', ')) + ')</span>' : '') +
    (typed ? '<div class="mut">You wrote: ' + esc(typed) + (hit ? ' ✓' : '') + '</div>' : '') + '</div>' +
    '<div class="mut">Be honest. How was your recall?</div><div class="chips">' +
    btn('1 · Missed', 'grade', { g: 0 }, 'g') + btn('2 · Shaky', 'grade', { g: 1 }, 'g') + btn(hit ? '3 · Got it ✓' : '3 · Got it', 'grade', { g: 2 }, hit ? '' : 'g') + '</div>';
}
function gradeBtn(gi) {
  if (!R || R.phase !== 'grade') return;
  R.ok = gi > 0; R.phase = 'fb';
  settleCore(null, gi === 2 ? SC.grade(true, null, R.ms) : gi);
}

function settle(conf) { settleCore(conf, SC.grade(R.ok, conf, R.ms)); }

function settleCore(conf, g) {
  var q = R.item, ok = R.ok, tok = R.tok;
  R.phase = 'fb';
  if (q.t === 'mcq') A.querySelectorAll('.opt').forEach(function (e, k) {
    e.disabled = true; e.classList.remove('sel');
    if (k === R.ci) e.classList.add('ok'); else if (k === R.j) e.classList.add('no');
  });
  record(q, ok, g, conf, R.ms);
  var c = P.c[q.id], leech = !R.noS && SC.isLeech(c);
  var h = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><b>' + (R.j === -1 ? 'Time’s up.' : ok ? 'Right.' : 'Not quite.') + '</b> ' + '<p class="edit" data-note contenteditable="true" title="Tap to edit">' + esc(P.mn[q.id] || q.why || '') + '</p>' +
    (q.t !== 'mcq' && !R.noS ? '' : '') + '</div>';
  if (!ok && conf === 2) h += '<div class="pat">⚡ You were sure and wrong. That is a misconception, and it is the easiest kind of error to fix: read the why, then say it back in your own words.</div>';
  if (ok && conf === 0) h += '<div class="pat">🎲 Right, but you called it a guess, so it comes back soon.</div>';
  if (leech) h += '<div class="pat">🩹 Missed ' + c.l + ' times. Edit the explanation above into your own hook (a picture, a rhyme, the cause).</div>';
  h += btn(R.i + 1 >= R.items.length ? 'Finish' : 'Next', 'next');
  $('f').innerHTML = h;
}

function record(q, ok, g, conf, ms) {
  var it = R.it;
  R.log.push({ id: q.id, s: q.s, ok: ok, g: g, conf: conf, ms: ms, rq: !!it.rq });
  if (it.rq) { if (ok) R.xp += 3; return; }
  if (ok) { R.st++; R.xp += 10 * Math.min(1 + Math.floor((R.st - 1) / 3), 4); } else R.st = 0;
  if (R.noS) return;
  P.c[q.id] = SC.review(P.c[q.id], g, Date.now(), { exam: examTs(), sure: !ok && conf === 2 });
  bump();
  if (!ok && !R.rqn[q.id]) { R.rqn[q.id] = 1; R.items.splice(Math.min(R.i + 4, R.items.length), 0, { id: q.id, rq: 1 }); }   // retry within the session
  saveP();
}

function nx() {
  if (!R || R.phase !== 'fb') return;
  R.i++;
  if (R.i < R.items.length) ask(); else finish();
}

function svTog() {
  if (!CUR) return;
  if (P.sv[CUR]) delete P.sv[CUR]; else P.sv[CUR] = 1;
  saveP(); var b = $('svb'); if (b) b.textContent = P.sv[CUR] ? '★ Saved' : '☆ Save';
}
function mnSave() { var e = $('mn'); if (!e || !R) return; var v = e.value.trim(); if (v) P.mn[R.item.id] = v; else delete P.mn[R.item.id]; saveP(); e.insertAdjacentHTML('afterend', '<span class="mut"> saved ✓</span>'); }

/* ---------- end-of-session summary: patterns first, not a list of marks ---------- */
function finish() {
  var r = R; tStop();
  var first = r.log.filter(function (x) { return !x.rq; }), n = first.length;
  var right = first.filter(function (x) { return x.ok; }).length;
  var need = Math.ceil(n * 0.85), isL = r.mode === 'lesson', pass = isL && right >= need;
  P.xp += r.xp;
  if (isL && pass && !P.ls[r.lesson]) { P.ls[r.lesson] = { t: Date.now() }; P.xp += 25; }
  if (r.mode === 'pre') P.pre[r.lesson] = { ok: right, n: n, t: Date.now() };
  saveP();

  var h = back('← Home', 'menu');
  h += '<h2>' + (r.mode === 'pre' ? 'Now you know what to look for' : isL ? (pass ? 'Pass ✓' : 'No pass yet') : r.mode === 'mock' ? 'Exam complete' : 'Session done') + '</h2>' +
    '<p><b>' + right + '</b> of ' + n + ' right first time' + (r.xp ? ' · +' + r.xp + ' XP' : '') + (isL ? ' · need ' + need : '') + '</p>';

  /* patterns */
  var byL = {}, pats = [];
  first.forEach(function (x) { var b = byL[x.s] || (byL[x.s] = [0, 0]); b[1]++; if (x.ok) b[0]++; });
  var weak = Object.keys(byL).filter(function (k) { return byL[k][1] >= 2 && byL[k][0] / byL[k][1] < 0.8; })
    .sort(function (a, b) { return byL[a][0] / byL[a][1] - byL[b][0] / byL[b][1]; });
  if (weak.length) pats.push('📉 Weakest lessons this session: ' + weak.slice(0, 3).map(function (k) { return '<b>' + esc(LM[k] ? LM[k].t : k) + '</b> (' + byL[k][0] + '/' + byL[k][1] + ')'; }).join(', ') + '.');
  var sw = first.filter(function (x) { return !x.ok && x.conf === 2; }), gr = first.filter(function (x) { return x.ok && x.conf === 0; });
  var slow = first.filter(function (x) { return x.ok && x.ms > 14000; });
  if (sw.length) pats.push('⚡ ' + sw.length + ' confident error' + (sw.length > 1 ? 's' : '') + '. These are misconceptions, not gaps: re-read the why for ' + esc(sw.map(function (x) { return LM[x.s] ? LM[x.s].t : x.s; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).slice(0, 3).join(', ')) + '.');
  if (gr.length) pats.push('🎲 ' + gr.length + ' right answer' + (gr.length > 1 ? 's were' : ' was') + ' a guess; scheduled as unlearned.');
  if (slow.length) pats.push('🐢 ' + slow.length + ' correct but slow (over 14 s): known, not fluent yet.');
  if (r.mode !== 'pre' && r.mode !== 'mock' && !pats.length && n) pats.push('✅ Clean session: no confident errors, no lucky guesses.');
  if (r.mode === 'pre') pats.push('You knew ' + right + ' of ' + n + ' before reading. Misses here are not failures; they mark exactly what the lesson should fix.');
  if (!r.noS && n) {
    var soon = first.filter(function (x) { var c = P.c[x.id]; return c && c.due - Date.now() < DAY * 1.2; }).length;
    pats.push('⏱ ' + soon + ' of these return within a day; the rest are spaced further out.');
  }
  if (pats.length) h += '<div class="pats">' + pats.map(function (p) { return '<div class="pat">' + p + '</div>'; }).join('') + '</div>';

  var miss = first.filter(function (x) { return !x.ok; });
  if (miss.length) {
    h += '<p class="mut" style="margin-top:14px">Missed (' + miss.length + '). They return in this session or soon:</p>' + miss.map(function (x) {
      var q = QM[x.id]; if (!q) return '';
      return '<div class="fb no"><b>' + esc(q.q) + '</b>' + (x.sk ? ' <span class="mut">(not answered)</span>' : '') + '<br>' + (x.pick ? '✘ You chose: ' + esc(x.pick) + '<br>' : '') + '✔ ' + esc(q.a) + '<br><span class="mut">' + esc(q.why || '') + '</span></div>';
    }).join('');
  }

  if (r.mode === 'pre') h += btn('Read the lesson →', 'lesson', { id: r.lesson });
  else if (isL && !pass) h += btn('Re-read', 'lesson', { id: r.lesson }) + btn('Retry now', 'read', { id: r.lesson }, 'g');
  else if (r.mode === 'mission') h += btn('Another mission', 'mission', { min: r.min || 10 }) ;
  else if (r.mode === 'mock') h += (miss.length ? btn('☆ Save all ' + miss.length + ' missed', 'svmiss', { ids: miss.map(function (x) { return x.id; }).join(',') }, 'g') : '') + btn('Another exam', 'mocksetup');
  else if (r.mode === 'drill') h += btn('Again', 'drill', { kind: r.kind, id: r.lesson });
  else if (r.mode === 'saved') h += btn('Again', 'savedquiz');
  if (isL && pass) { var nxtL = L.filter(function (l) { return !P.rd[l.id]; })[0]; if (nxtL) h += btn('Next lesson →', 'lesson', { id: nxtL.id }); }
  h += btn('Home', 'menu', {}, 'g');
  R = null; A.innerHTML = '<div class="hd">' + h + '</div>'; window.scrollTo(0, 0);
}

/* ---------- queue builders ---------- */
function stuckOn(id) { return !!(P.stk && P.stk[id]); }
function stuckLessons() { return L.filter(function (l) { return stuckOn(l.id); }); }
function stuckIds() {
  var seen = {}, out = [];
  function add(id) { if (QM[id] && !seen[id]) { seen[id] = 1; out.push(id); } }
  stuckLessons().forEach(function (l) { sh(ALL.filter(function (q) { return q.s === l.id; }).map(function (q) { return q.id; })).slice(0, 8).forEach(add); });
  Object.keys(P.sv || {}).forEach(add);
  return out;
}
function stuckToggle(id) {
  P.stk = P.stk || {}; if (P.stk[id]) delete P.stk[id]; else P.stk[id] = today();
  saveP(); lessonPage(id);
}
/* Mission = what failed, what you saved or got stuck on, and what you reviewed yesterday */
function dayStart() { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }
function missionSet(cap) {
  var t0 = dayStart(), y0 = t0 - DAY, now = Date.now(), seen = {}, failed = [], saved = [], yday = [], ids = [];
  function doneToday(c) { return c && c.last >= t0 && c.k > 0; }
  ALL.forEach(function (q) { var c = P.c[q.id]; if (c && c.n > 0 && c.k === 0) failed.push(q.id); });
  failed.sort(function (a, b) { return SC.retrAt(P.c[a], now) - SC.retrAt(P.c[b], now); });
  stuckIds().forEach(function (id) { if (!doneToday(P.c[id]) && failed.indexOf(id) < 0) saved.push(id); });
  ALL.forEach(function (q) { var c = P.c[q.id]; if (c && c.last >= y0 && c.last < t0 && c.k > 0 && failed.indexOf(q.id) < 0 && saved.indexOf(q.id) < 0) yday.push(q.id); });
  [failed, saved, yday].forEach(function (l) { l.forEach(function (id) { if (!seen[id]) { seen[id] = 1; ids.push(id); } }); });
  var fill = 0;
  if (ids.length < 8) {                      // a quiet day: top up with what the memory model says is due
    var q = SC.buildQueue(cardsList(), P.c, { now: now, n: 8, exam: examTs(), readLessons: P.rd });
    q.ids.forEach(function (id) { if (P.c[id] && !seen[id] && ids.length < 8) { seen[id] = 1; ids.push(id); fill++; } });
  }
  return { ids: cap ? ids.slice(0, cap) : ids, failed: failed.length, saved: saved.length, yday: yday.length, fill: fill, total: ids.length };
}
function mission(min) {
  halt();
  var m = missionSet(Math.max(5, min * 3));
  if (!m.ids.length) {
    var nxt = L.filter(function (l) { return !P.rd[l.id]; })[0];
    A.innerHTML = '<div class="hd"><h1 class="hero">Nothing to review</h1><p class="mut">No failed questions, nothing saved, and nothing from yesterday. That is a good place to be.</p>' +
      '<div class="go">' + (nxt ? btn('Next lesson: ' + esc(nxt.t) + ' →', 'lesson', { id: nxt.id }) : btn('Take a mock exam', 'mocksetup')) + btn('Home', 'menu', {}, 'g') + '</div></div>';
    return;
  }
  start({ mode: 'mission', title: 'Review · ' + m.ids.length + ' questions', ids: m.ids, min: min });
}

function lowestIds(filter, n) {
  var now = Date.now();
  return ALL.filter(function (q) { var s = P.c[q.id]; return s && (!filter || filter(q, s)); })
    .map(function (q) { return [q.id, SC.retrAt(P.c[q.id], now)]; })
    .sort(function (a, b) { return a[1] - b[1]; }).slice(0, n).map(function (x) { return x[0]; });
}

function drill(kind, id) {
  halt();
  var ids = [], title = '';
  if (kind === 'weak') {
    ids = lowestIds(function (q, s) { return !id || q.s === id; }, 15);
    title = id ? 'Weak spots · ' + (LM[id] ? LM[id].t : '') : 'Weak spots';
  } else if (kind === 'stuck') {
    ids = stuckIds(); title = 'Stuck on';
  } else if (kind === 'exam') {
    ids = sh(ALL.filter(function (q) { return q.src === 'exam' && (!id || q.s === id); }).map(function (q) { return q.id; }));
    title = 'Past-exam questions' + (id && LM[id] ? ' · ' + LM[id].t : '');
  } else if (kind === 'lesson') {
    ids = sh(ALL.filter(function (q) { return q.s === id; }).map(function (q) { return q.id; }));
    title = LM[id].t;
  }
  if (!ids.length) { A.innerHTML = back('← Home', 'menu') + '<h2>Nothing here yet</h2><p class="mut">Answer some questions first, then weak spots appear.</p>' + btn('Home', 'menu'); return; }
  start({ mode: 'drill', kind: kind, lesson: id || '', title: title, ids: ids });
}

function readLesson(id) {       // "I've read it: test me"
  P.rd[id] = 1; saveP();
  var ids = sh(ALL.filter(function (q) { return q.s === id; }).map(function (q) { return q.id; }));
  if (!ids.length) { P.ls[id] = { t: Date.now() }; saveP(); return home(); }
  start({ mode: 'lesson', lesson: id, title: LM[id].t, ids: ids });
}
function preTest(id) {          // test BEFORE reading: primes attention, no scheduling impact
  var ids = sh(ALL.filter(function (q) { return q.s === id && q.t === 'mcq'; }).map(function (q) { return q.id; })).slice(0, 3);
  if (ids.length < 2) return lessonPage(id);
  start({ mode: 'pre', lesson: id, title: 'Test first · ' + LM[id].t, ids: ids, noSched: true });
}
function savedQuiz() {
  var ids = sh(Object.keys(P.sv).filter(function (i) { return QM[i]; }));
  start({ mode: 'saved', title: 'Saved questions', ids: ids });
}

/* ===================================================================
   MOCK EXAM: free navigation, flags, one clock. Only answered questions
   touch the schedule; skipped ones are scored as misses but change nothing.
   =================================================================== */
function secPer() { return (PACK.meta && PACK.meta.secPerQ) || 90; }

function mockSetup() {
  halt();
  scr('exam');
  var pool = ALL.filter(function (q) { return q.t === 'mcq'; }), ex = pool.filter(function (q) { return q.src === 'exam'; });
  function mins(n) { return CFG.nt ? '' : ' · ' + Math.ceil(n * secPer() / 60) + ' min'; }
  function row(title, sub, act, d) {
    var at = ''; Object.keys(d || {}).forEach(function (k) { at += ' data-' + k + '="' + esc(d[k]) + '"'; });
    return '<button class="li big" data-act="' + act + '"' + at + '><span><b>' + title + '</b><small>' + sub + '</small></span><em>→</em></button>';
  }
  var h = '<div class="hd"><div class="eyebrow">' + esc(PACK.title) + '</div><h1 class="hero">Exam practice</h1>';
  if (ex.length) {
    h += '<h3 class="lh">Past exam · ' + ex.length + ' questions</h3><div class="lst">' +
      row('Do the whole paper', 'All ' + ex.length + ' on one page, answers as you tap, then revise missed and saved.', 'paper') +
      row('Timed run', '20 random past questions' + mins(Math.min(20, ex.length)), 'mock', { n: Math.min(20, ex.length), src: 'exam' }) + '</div>';
  }
  var sizes = [20, 40, pool.length].filter(function (n, i, a) { return n > 0 && n <= pool.length && a.indexOf(n) === i; });
  h += '<h3 class="lh">Mock exam · mixed from the whole pack</h3><div class="lst">' + sizes.map(function (n) {
    return row(n === pool.length ? 'Everything · ' + n + ' questions' : n + ' questions', 'Random, timed, one question at a time' + mins(n), 'mock', { n: n, src: 'all' });
  }).join('') + '</div></div>';
  A.innerHTML = h;
  window.scrollTo(0, 0);
}

/* past exam as one scrolling paper: marked on click, then one list of missed + saved to revise */
function paperStart(only) {
  halt();
  var l = ALL.filter(function (q) { return q.t === 'mcq' && (only ? only[q.id] : q.src === 'exam'); });
  if (!l.length) return mockSetup();
  PX = { l: l, o: l.map(function (q) { return sh([q.a].concat(q.w)); }), a: l.map(function () { return -1; }) };
  scr('exam');
  var h = '<div class="hd paper"><div class="ptop"><button class="arrow" data-act="mocksetup" aria-label="Back">‹</button><span id="pcount"></span><button class="btn sm" data-act="pend">Finish</button></div>' +
    '<h1 class="hero" style="margin-top:18px">' + (only ? 'Revision' : 'Past exam') + '</h1><div class="mut" style="margin-bottom:18px">The answer shows as soon as you tap. Tap ☆ to save a question.</div>' +
    PX.l.map(function (q, k) { return '<section class="pq" id="pq' + k + '">' + paperCard(k) + '</section>'; }).join('') +
    '<div class="go" style="margin-top:24px"><button class="btn" data-act="pend">Finish and revise</button></div></div>';
  A.innerHTML = h; paperCount();
  window.scrollTo({ top: 0, behavior: 'auto' });
}
function paperStar(q) { return '<button class="pqv" data-act="psv" data-q="' + esc(q.id) + '" aria-pressed="' + !!P.sv[q.id] + '" aria-label="Save question" title="Save">' + (P.sv[q.id] ? '★' : '☆') + '</button>'; }
function paperWhy(q) { return '<p class="edit" data-note data-q="' + esc(q.id) + '" contenteditable="true" title="Tap to edit">' + esc(P.mn[q.id] || q.why || '') + '</p>'; }
function paperCard(k) {
  var q = PX.l[k], pick = PX.a[k], done = pick >= 0, ok = done && PX.o[k][pick] === q.a;
  return '<div class="pqh"><span class="pqn">' + (k + 1) + '</span><span class="pqs">' + esc(LM[q.s] ? LM[q.s].t : '') + '</span>' + paperStar(q) + '</div>' +
    '<p class="pqq">' + esc(q.q) + '</p>' +
    PX.o[k].map(function (t, j) {
      var cls = !done ? '' : t === q.a ? ' ok' : pick === j ? ' no' : '';
      return '<button class="xo' + cls + '" data-act="psel" data-k="' + k + '" data-j="' + j + '"' + (done ? ' disabled' : '') + '><i>' + String.fromCharCode(65 + j) + '</i><span>' + esc(t) + '</span></button>';
    }).join('') +
    (done ? '<div class="fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Right.' : 'Not quite.') + '</b>' + paperWhy(q) + '</div>' : '');
}
function paperCount() { var e = $('pcount'); if (e) e.textContent = PX.a.filter(function (v) { return v >= 0; }).length + ' / ' + PX.l.length + ' answered'; }
function paperSel(k, j) {
  if (!PX || PX.a[k] >= 0) return;
  var q = PX.l[k], ok = PX.o[k][j] === q.a;
  PX.a[k] = j;
  P.c[q.id] = SC.review(P.c[q.id], ok ? 2 : 0, Date.now(), { exam: examTs() }); if (ok) P.xp += 10; bump(); saveP();
  var e = $('pq' + k); if (e) e.innerHTML = paperCard(k); paperCount();
}
function paperSave(id) {
  if (P.sv[id]) delete P.sv[id]; else P.sv[id] = 1; saveP();
  var on = !!P.sv[id];
  A.querySelectorAll('.pqv').forEach(function (b) { if (b.dataset.q === id) { b.textContent = on ? '★' : '☆'; b.setAttribute('aria-pressed', on); } });
}
function paperEnd() {
  if (!PX) return;
  var u = PX.a.filter(function (v) { return v < 0; }).length;
  if (u) modal(u + ' question' + (u > 1 ? 's are' : ' is') + ' still unanswered. Finish now?', paperReview, 'Finish'); else paperReview();
}
function paperReview() {
  var x = PX; if (!x) return;
  var right = 0, wrong = 0, left = {}, redo = {}, cards = '', n = 0;
  x.l.forEach(function (q, k) {
    var pick = x.a[k], done = pick >= 0, ok = done && x.o[k][pick] === q.a, miss = done && !ok, saved = !!P.sv[q.id];
    if (ok) right++; if (miss) wrong++; if (!done) left[q.id] = 1;
    if (!miss && !saved) return;
    redo[q.id] = 1;
    cards += '<section class="pq"><div class="pqh"><span class="pqn">' + (++n) + '</span><span class="pqs">' + (miss ? 'Missed' : 'Saved') + (miss && saved ? ' · saved' : '') + '</span>' + paperStar(q) + '</div>' +
      '<p class="pqq">' + esc(q.q) + '</p>' + (miss ? '<p class="mut">You chose: ' + esc(x.o[k][pick]) + '</p>' : '') +
      '<div class="fb ok"><b>' + esc(q.a) + '</b>' + paperWhy(q) + '</div></section>';
  });
  var un = Object.keys(left).length;
  PX = null;
  A.innerHTML = '<div class="hd paper"><div class="ptop"><button class="arrow" data-act="mocksetup" aria-label="Back">‹</button><span>' + right + ' right · ' + wrong + ' missed · ' + un + ' unanswered</span></div>' +
    '<h1 class="hero" style="margin-top:18px">Revise these</h1>' + (cards || '<p class="mut">Nothing missed or saved.</p>') +
    '<div class="go">' + (n ? '<button class="btn" id="redo">Try these ' + n + ' again</button>' : '') + (un ? '<button class="btn g" id="rest">Do the ' + un + ' unanswered</button>' : '') + '</div></div>';
  if (n) $('redo').onclick = function () { paperStart(redo); };
  if (un) $('rest').onclick = function () { paperStart(left); };
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function mockStart(n, src) {
  halt();
  var pool = ALL.filter(function (q) { return q.t === 'mcq' && (src !== 'exam' || q.src === 'exam'); });
  var l = sh(pool).slice(0, n || 20);
  if (!l.length) return home();
  X = { l: l, o: l.map(function (q) { return sh([q.a].concat(q.w)); }), a: l.map(function () { return -1; }), f: l.map(function () { return 0; }), i: 0,
        end: CFG.nt ? 0 : Date.now() + l.length * secPer() * 1000 };
  document.body.classList.add('exam');
  xDraw();
  if (!CFG.nt) XT = setInterval(xTick, 250);
  window.scrollTo(0, 0);
}
function xFmt(t) { t = Math.max(t, 0); var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + pad(m) : m) + ':' + pad(s); }
function xTick() {
  if (!X) { clearInterval(XT); return; }
  var left = Math.ceil((X.end - Date.now()) / 1000), e = $('xt');
  if (e) { e.textContent = xFmt(left); e.parentNode.classList.toggle('low', left <= 300); }
  if (left <= 0) xDone();
}
function xDraw() {
  var x = X, i = x.i, q = x.l[i], n = x.l.length;
  var ans = x.a.filter(function (v) { return v >= 0; }).length, flg = x.f.filter(Boolean).length;
  var h = '<header class="xh"><div class="xr"><div class="xl">' +
    '<button class="xbtn" data-act="xleave">‹ Leave</button>' +
    '<button class="xbtn" data-act="xgo" data-k="' + (i - 1) + '"' + (i === 0 ? ' disabled' : '') + ' aria-label="Previous question">←</button>' +
    '<button class="xbtn" data-act="xgo" data-k="' + (i + 1) + '"' + (i === n - 1 ? ' disabled' : '') + ' aria-label="Next question">→</button></div>' +
    '<div class="xc"><b>Mock exam</b><span>Question ' + (i + 1) + ' of ' + n + '</span></div>' +
    '<div class="xr2"><button class="xbtn' + (x.f[i] ? ' on' : '') + '" data-act="xflag">⚑ ' + (x.f[i] ? 'Flagged' : 'Flag') + '</button>' +
    '<button class="xbtn w" data-act="xend">Exit / Complete</button></div></div>' +
    '<div class="xt">' + (CFG.nt ? 'Untimed' : 'Time remaining: <span id="xt">' + xFmt(Math.ceil((x.end - Date.now()) / 1000)) + '</span>') + '</div></header>';
  h += '<div class="xwrap"><main class="xcard"><div class="xcat">' + esc(LM[q.s] ? LM[q.s].t : '') + '</div><h2 class="xq">' + esc(q.q) + '</h2>' +
    x.o[i].map(function (t, j) { return '<button class="xo' + (x.a[i] === j ? ' sel' : '') + '" data-act="xsel" data-j="' + j + '"><i>' + String.fromCharCode(65 + j) + '</i><span>' + esc(t) + '</span></button>'; }).join('') +
    '<div class="xnav"><button class="xpv" data-act="xgo" data-k="' + (i - 1) + '"' + (i === 0 ? ' disabled' : '') + '>Previous</button>' +
    (i === n - 1 ? '<button class="xnx" data-act="xend">Finish</button>' : '<button class="xnx" data-act="xgo" data-k="' + (i + 1) + '">Next</button>') + '</div></main>' +
    '<aside class="xcard xmap"><h3>Exam Map</h3><div class="xs">' + ans + ' answered · ' + flg + ' flagged · ' + (n - ans) + ' left</div><div class="xgrid">' +
    x.l.map(function (_, k) { var c = (x.f[k] ? ' fg' : x.a[k] >= 0 ? ' a' : '') + (k === i ? ' cur' : ''); return '<button class="xm' + c + '" data-act="xgo" data-k="' + k + '" aria-label="Question ' + (k + 1) + '">' + (k + 1) + '</button>'; }).join('') +
    '</div><div class="xleg"><span><u class="d a"></u>Answered</span><span><u class="d fg"></u>Flagged</span><span><u class="d"></u>Unanswered</span><span><u class="d cur"></u>Current</span></div></aside></div>';
  A.innerHTML = h;
}
function xGo(k) { if (!X || k < 0 || k >= X.l.length) return; X.i = k; xDraw(); window.scrollTo(0, 0); }
function xSel(j) { if (!X) return; X.a[X.i] = X.a[X.i] === j ? -1 : j; xDraw(); }
function xFlag() { if (!X) return; X.f[X.i] = X.f[X.i] ? 0 : 1; xDraw(); }
function xLeave() { modal('Leave the exam? Your answers will be lost.', home, 'Leave'); }
function xEnd() {
  if (!X) return;
  var u = X.a.filter(function (v) { return v < 0; }).length;
  modal(u ? 'You have ' + u + ' unanswered question' + (u > 1 ? 's' : '') + '. Finish the exam now?' : 'Finish the exam and see your result?', xDone, 'Finish');
}
function xDone() {
  var x = X; if (!x) return;
  clearInterval(XT); XT = null; X = null; document.body.classList.remove('exam');
  var r = { mode: 'mock', title: 'Mock exam', items: [], i: 0, log: [], xp: 0, st: 0, noS: false, lesson: '', rqn: {} }, now = Date.now();
  x.l.forEach(function (q, k) {
    if (x.a[k] < 0) { r.log.push({ id: q.id, s: q.s, ok: false, g: 0, conf: null, ms: 0, rq: false, sk: 1 }); r.st = 0; return; }
    var ok = x.o[k][x.a[k]] === q.a, g = ok ? 2 : 0;
    r.log.push({ id: q.id, s: q.s, ok: ok, g: g, conf: null, ms: 0, rq: false, pick: x.o[k][x.a[k]] });
    P.c[q.id] = SC.review(P.c[q.id], g, now, { exam: examTs() }); bump();
    if (ok) { r.st++; r.xp += 10 * Math.min(1 + Math.floor((r.st - 1) / 3), 4); } else r.st = 0;
  });
  R = r; finish();
}

/* ===================================================================
   SCREENS
   =================================================================== */
function home() {
  halt();
  var z = stats(), now = z.now;
  var ms = missionSet(0);
  var nxt = z.unread[0], due = ms.total, rd = L.filter(function (l) { return P.rd[l.id]; }).length;
  scr('home'); autoSnap();
  var mobile = '<section class="mobile-home"><div class="mh-brand"><span class="mh-mark">S</span><span>Study Arena</span></div>' +
    '<div class="mh-hero"><div class="mh-eyebrow">Your study session</div><h1>Make 30 minutes count.</h1>' +
    '<p>Focused recall, one question at a time.</p><button class="mh-start" data-sa="quick30">Start 30 min <span aria-hidden="true">→</span></button></div>' +
    '<button class="mh-today" data-act="final">Revise everything so far <span aria-hidden="true">→</span></button>' +
    '<div class="mh-course"><div class="mh-eyebrow">Current course</div><h2>' + esc(PACK.title) + '</h2>' +
    '<p>' + rd + ' of ' + L.length + ' lessons read</p><button data-act="packs" class="mh-link">Switch course →</button></div></section>';
  var h = '<div class="hd">' + mobile + '<section class="sa-panel sa-feature"><div class="sa-kicker">Final exam</div><h2>Revise everything so far</h2><p>Rescue what you forgot and keep the rest alive.</p><button class="btn" data-act="final">Open Final</button></section>' + bkNag();
  if (P.note) { h += '<div class="banner ok">' + esc(P.note) + '</div>'; P.note = ''; saveP(); }
  h += '<div class="eyebrow">' + esc(PACK.title) + '</div><h1 class="hero">' + (due ? due + ' question' + (due > 1 ? 's' : '') + ' to review' : nxt ? 'Pick up where you left off' : 'You are all caught up') + '</h1>' +
    (due ? '<p class="mut" style="margin:-8px 0 16px">' + [ms.failed ? ms.failed + ' failed' : '', ms.saved ? ms.saved + ' saved / stuck' : '', ms.yday ? ms.yday + ' from yesterday' : '', ms.fill ? ms.fill + ' due' : ''].filter(Boolean).join(' · ') + '</p>' : '') + '<div class="prog"><div class="bar"><i class="ac" style="width:' + pct(rd / L.length) + '%"></i></div><span>' + rd + ' of ' + L.length + ' lessons read' + (z.weak ? ' · ' + z.weak + ' weak' : '') + '</span></div>' +
    '<div class="go">' + (due ? btn('Start review', 'mission', { min: 10 }) + (nxt ? btn('Next lesson', 'lesson', { id: nxt.id }, 'g') : '') : nxt ? btn('Continue: ' + esc(nxt.t) + ' →', 'lesson', { id: nxt.id }) : btn('Take a mock exam', 'mocksetup')) + '</div>';

  var ws = L.filter(function (l) { var p = z.perL[l.id]; return p.seen > 0 && p.r / p.n < 0.8; })
    .sort(function (a, b) { return z.perL[a.id].r / z.perL[a.id].n - z.perL[b.id].r / z.perL[b.id].n; }).slice(0, 3);
  function row(l, k, tag, act, extra) {
    return '<button class="li" data-act="' + act + '" data-id="' + esc(l.id) + '"' + (extra || '') + '><span>' + (k ? k + '. ' : '') + esc(l.t) + '</span><em>' + tag + '</em></button>';
  }
  if (ws.length) h += '<h3 class="lh">Needs work</h3><div class="lst">' + ws.map(function (l) { return row(l, 0, pct(z.perL[l.id].r / z.perL[l.id].n) + '%', 'drill', ' data-kind="weak"'); }).join('') + '</div>';
  var up = z.unread.slice(0, 4);
  if (P.plan) {
    var pst = planStats(), pl = P.plan;
    if (pst.ti >= pl.tasks.length) h += '<h3 class="lh">Study plan <button class="lnk" data-act="plan">Open →</button></h3><div class="banner ok">The plan period is over: ' + pst.done + ' of ' + pst.tot + ' tasks done.' + (pst.late ? ' You can rebuild it for the days you have left.' : '') + '</div>';
    else {
      var dt = pl.tasks[Math.max(0, pst.ti)];
      h += '<h3 class="lh">Today · day ' + (Math.max(0, pst.ti) + 1) + ' of ' + pl.days + ' <button class="lnk" data-act="plan">Full plan →</button></h3>' + (function () { var di = Math.max(0, pst.ti), rest = []; dt.forEach(function (t, i) { if (!taskDone(t, di + ':' + i)) rest.push([t, i]); }); return rest.length ? '<div class="lst pls">' + rest.slice(0, 5).map(function (x) { return taskRow(x[0], di, x[1]); }).join('') + '</div>' + (rest.length > 5 ? '<p class="mut" style="margin:-16px 0 22px">' + (rest.length - 5) + ' more today in the full plan.</p>' : '') : '<div class="banner ok">Everything planned for today is done.</div>'; })() +
        (pst.late ? '<p class="mut" style="margin:-16px 0 22px">' + pst.late + ' task' + (pst.late > 1 ? 's' : '') + ' left from earlier days.</p>' : '');
    }
    up = [];
  }
  if (up.length) h += '<h3 class="lh">Up next <button class="lnk" data-act="lessons">All lessons →</button></h3><div class="lst">' + up.map(function (l) { return row(l, L.indexOf(l) + 1, 'New', 'lesson'); }).join('') + '</div>';
  h += '<p class="tlinks">' + (stuckIds().length ? '<button data-act="drill" data-kind="stuck" data-id="">🚩 Stuck (' + stuckIds().length + ')</button>' : '') + '<button data-act="mocksetup">Mock exam</button>' + (P.plan ? '' : '<button data-act="plan">Make a study plan</button>') + (ALL.some(function (q) { return q.src === 'exam'; }) ? '<button data-act="paper">Past-exam questions</button>' : '') + '<button data-act="myq">My questions</button></p></div>';
  A.innerHTML = h;
  window.scrollTo(0, 0);
}

/* notes: blocks starting with ## - 1. > get structure, everything else is a paragraph */
function teachHtml(arr) {
  var out = '', list = null;
  function close() { if (list) { out += '</' + list + '>'; list = null; } }
  arr.forEach(function (x) {
    var m;
    if ((m = /^##\s+(.*)$/.exec(x))) { close(); out += '<h3 class="sh">' + esc(m[1]) + '</h3>'; }
    else if ((m = /^[-•]\s+(.*)$/.exec(x))) { if (list !== 'ul') { close(); out += '<ul class="tb">'; list = 'ul'; } out += '<li>' + esc(m[1]) + '</li>'; }
    else if ((m = /^\d+[.)]\s+(.*)$/.exec(x))) { if (list !== 'ol') { close(); out += '<ol class="tb">'; list = 'ol'; } out += '<li>' + esc(m[1]) + '</li>'; }
    else if ((m = /^>\s*(.*)$/.exec(x))) { close(); out += '<p class="ex">' + esc(m[1]) + '</p>'; }
    else { close(); out += '<p class="tx">' + esc(x) + '</p>'; }
  });
  close(); return out;
}

/* ---------- study plan: N days x H hours -> a task list per day ---------- */
function wordsOf(l) { var t = (l.teach || []).join(' ') + ' ' + (l.facts || []).join(' '); return t.split(/\s+/).filter(Boolean).length; }
function readMin(l) { return Math.max(8, Math.round(wordsOf(l) / 110)); }
function pracMin(l) { var n = ALL.filter(function (q) { return q.s === l.id; }).length; return Math.max(5, Math.round(n * 0.8)); }
function dayDiff(a, b) { return Math.round((dparse(a).getTime() - dparse(b).getTime()) / DAY); }
function addDays(k, n) { return dk(new Date(dparse(k).getTime() + n * DAY)); }
function planBuild(days, hrs) {
  var cap = hrs * 60, lessonDays = days >= 3 ? days - 1 : days, items = L.map(function (l) { return { l: l, m: readMin(l) + pracMin(l) }; });
  var total = items.reduce(function (a, x) { return a + x.m; }, 0), per = total / lessonDays, out = [], cur = [], acc = 0, d = 0;
  items.forEach(function (x, i) {
    var left = items.length - i, daysLeft = lessonDays - d;
    if (cur.length && d < lessonDays - 1 && (acc + x.m / 2 > per || left < daysLeft)) { out.push(cur); cur = []; acc = 0; d++; }
    cur.push(x); acc += x.m;
  });
  if (cur.length) out.push(cur);
  while (out.length < lessonDays) out.push([]);
  var tasks = out.map(function (grp, di) {
    var t = [];
    if (di > 0) t.push({ k: 'rev', m: 10 });
    grp.forEach(function (x) { t.push({ k: 'read', l: x.l.id, m: readMin(x.l) }); t.push({ k: 'prac', l: x.l.id, m: pracMin(x.l) }); });
    return t;
  });
  if (days >= 3) tasks.push([{ k: 'rev', m: 10 }, { k: 'paper', m: 60 }, { k: 'mock', m: 45 }, { k: 'rev', m: 10 }]);
  return tasks;
}
function taskLabel(t) {
  var l = t.l && LM[t.l];
  return t.k === 'read' ? 'Read: ' + (l ? l.t : '') : t.k === 'prac' ? 'Questions: ' + (l ? l.t : '') : t.k === 'rev' ? 'Review: failed, saved, yesterday' : t.k === 'paper' ? 'Past-exam paper, all questions' : 'Mock exam, 40 questions';
}
function taskDone(t, key) {
  if (P.plan.done[key]) return true;
  if (t.k === 'read') return !!P.rd[t.l];
  if (t.k === 'prac') { var qs = ALL.filter(function (q) { return q.s === t.l; }); return qs.length > 0 && qs.filter(function (q) { return P.c[q.id]; }).length >= Math.ceil(qs.length * 0.8); }
  return false;
}
function taskOpenAttr(t) {
  return t.k === 'read' ? 'data-act="lesson" data-id="' + esc(t.l) + '"' : t.k === 'prac' ? 'data-act="drill" data-kind="lesson" data-id="' + esc(t.l) + '"' : t.k === 'rev' ? 'data-act="mission" data-min="10"' : t.k === 'paper' ? 'data-act="paper"' : 'data-act="mocksetup"';
}
function hm(min) { var h = Math.floor(min / 60), m = Math.round(min % 60); return ((h ? h + ' h ' : '') + (m || !h ? m + ' min' : '')).trim(); }
function planTodayIdx() { return P.plan ? dayDiff(today(), P.plan.start) : -1; }
function taskRow(t, di, ti) {
  var key = di + ':' + ti, done = taskDone(t, key);
  return '<div class="pt' + (done ? ' done' : '') + '"><button class="ck" data-act="ptick" data-key="' + key + '" aria-label="Mark done">' + (done ? '✓' : '') + '</button><button class="pl" ' + taskOpenAttr(t) + '><span>' + esc(taskLabel(t)) + '</span><em>' + t.m + ' min</em></button></div>';
}
function planStats() {
  var ti = planTodayIdx(), tot = 0, done = 0, late = 0;
  P.plan.tasks.forEach(function (day, di) { day.forEach(function (t, i) { tot++; var d = taskDone(t, di + ':' + i); if (d) done++; else if (di < ti) late++; }); });
  return { ti: ti, tot: tot, done: done, late: late };
}
function planSetup() {
  halt(); scr('plan');
  var pl = P.plan, tot = L.reduce(function (a, l) { return a + readMin(l) + pracMin(l); }, 0);
  A.innerHTML = '<div class="hd"><div class="eyebrow">' + esc(PACK.title) + '</div><h1 class="hero">' + (pl ? 'Rebuild your plan' : 'Make a study plan') + '</h1>' +
    '<p class="mut">Tell me how many days you have and how many hours you can give each day. I split the lessons across the days and give you a task list for each one. Ticks happen on their own when you read a lesson or finish its questions.</p>' +
    '<div class="card exbox"><label class="fl2">Days until the exam<input id="pdays" type="number" min="1" max="60" value="' + (pl ? pl.days : 3) + '" inputmode="numeric"></label>' +
    '<label class="fl2">Hours you can study per day<input id="phrs" type="number" min="0.5" max="12" step="0.5" value="' + (pl ? pl.hrs : 2) + '" inputmode="decimal"></label>' +
    '<small class="mut">All ' + L.length + ' lessons need about ' + hm(tot) + ' of careful study in total (reading, then questions), plus short daily reviews. With 3 days or more, the last day is kept for revision: past paper, a mock exam and a final review.</small></div>' +
    '<div class="go">' + btn(pl ? 'Rebuild plan' : 'Create plan', 'pmake') + (pl ? btn('Cancel', 'plan', {}, 'g') : '') + '</div></div>';
  window.scrollTo(0, 0);
}
function planMake() {
  var d = Math.max(1, Math.min(60, Math.round(+$('pdays').value || 0))), h = Math.max(0.5, Math.min(12, +$('phrs').value || 0));
  if (!d || !h) return toast('Enter the days and hours');
  P.plan = { start: today(), days: d, hrs: h, tasks: planBuild(d, h), done: {} };
  P.ex = addDays(today(), d - 1); saveP(); plan();
}
function plan() {
  if (!P.plan) return planSetup();
  halt(); scr('plan');
  var pl = P.plan, st = planStats(), cap = pl.hrs * 60;
  var busiest = Math.max.apply(null, pl.tasks.map(function (d) { return d.reduce(function (a, t) { return a + t.m; }, 0); }));
  var note = busiest > cap * 1.1 ? 'Heads up: the heaviest day needs about ' + hm(busiest) + ' but you gave ' + hm(cap) + '. Add a day or more hours, or expect to run over.' : busiest < cap * 0.6 ? 'You have spare time on most days. Use it for the past-exam paper or for your stuck lessons.' : '';
  var h = '<div class="hd"><div class="eyebrow">' + esc(PACK.title) + '</div><h1 class="hero">Study plan</h1>' +
    '<div class="prog"><div class="bar"><i class="ac" style="width:' + pct(st.done / Math.max(st.tot, 1)) + '%"></i></div><span>' + st.done + ' of ' + st.tot + ' tasks done · ' + pl.days + ' day' + (pl.days > 1 ? 's' : '') + ' · ' + pl.hrs + ' h per day' + (st.late ? ' · ' + st.late + ' left from earlier days' : '') + '</span></div>' +
    (note ? '<p class="mut">' + esc(note) + '</p>' : '');
  pl.tasks.forEach(function (day, di) {
    var min = day.reduce(function (a, t) { return a + t.m; }, 0), nd = day.filter(function (t, i) { return taskDone(t, di + ':' + i); }).length;
    var lab = di === st.ti ? 'Today' : di < st.ti ? 'Earlier' : '', last = pl.days >= 3 && di === pl.tasks.length - 1;
    h += '<details class="pday"' + (di === st.ti || (st.ti < 0 && di === 0) || (st.ti >= pl.tasks.length && di === pl.tasks.length - 1) ? ' open' : '') + '><summary><b>Day ' + (di + 1) + (last ? ' · Revision' : '') + '</b><span>' + (lab ? lab + ' · ' : '') + nd + '/' + day.length + ' · ~' + hm(min) + '</span></summary><div class="lst pls">' +
      day.map(function (t, i) { return taskRow(t, di, i); }).join('') + '</div></details>';
  });
  h += '<p class="tlinks"><button data-act="plansetup">Rebuild plan</button><button data-act="plandel">Delete plan</button></p></div>';
  A.innerHTML = h; window.scrollTo(0, 0);
}

function lessonRow(l, z, k) {
  var p = z.perL[l.id], mem = p.n ? pct(p.r / p.n) : 0, rd = !!P.rd[l.id];
  var st = rd ? (p.seen && mem < 60 ? '<em class="no">' + mem + '%</em>' : '<em class="ok">' + (P.ls[l.id] ? 'Passed' : 'Read') + '</em>') : '<em></em>';
  return '<button class="li' + (rd ? ' rdn' : '') + '" data-act="lesson" data-id="' + esc(l.id) + '"><span>' + (k ? '<i class="no">' + k + '</i>' : '') + esc(l.t) + '</span>' + st + '</button>';
}
function lessons() {
  halt();
  var z = stats(), n = L.length, rd = L.filter(function (l) { return P.rd[l.id]; }).length;
  var ws = L.filter(function (l) { var p = z.perL[l.id]; return p.seen > 0 && p.r / p.n < 0.8; })
    .sort(function (a, b) { return z.perL[a.id].r / z.perL[a.id].n - z.perL[b.id].r / z.perL[b.id].n; }).slice(0, 4);
  scr('lessons');
  var h = '<div class="hd"><div class="eyebrow">' + esc(PACK.title) + '</div><h1 class="hero">Lessons</h1>' +
    '<div class="prog"><div class="bar"><i class="ac" style="width:' + pct(rd / n) + '%"></i></div><span>' + rd + ' of ' + n + ' read · ' + (n - rd) + ' to go</span></div>';
  if (ws.length) h += '<h3 class="lh">Needs work</h3><div class="lst">' + ws.map(function (l) {
    return '<button class="li" data-act="drill" data-kind="weak" data-id="' + esc(l.id) + '"><span>' + esc(l.t) + '</span><em class="no">' + pct(z.perL[l.id].r / z.perL[l.id].n) + '%</em></button>';
  }).join('') + '</div>';
  var mods = [];
  L.forEach(function (l) { var nm = l.mod || 'Lessons', m = mods.filter(function (x) { return x.n === nm; })[0]; if (!m) { m = { n: nm, l: [] }; mods.push(m); } m.l.push(l); });
  mods.forEach(function (m) {
    var done = m.l.filter(function (l) { return P.rd[l.id]; }).length;
    h += '<h3 class="lh">' + esc(m.n) + '<span>' + done + ' / ' + m.l.length + '</span></h3><div class="lst">' +
      m.l.map(function (l) { return lessonRow(l, z, L.indexOf(l) + 1); }).join('') + '</div>';
  });
  A.innerHTML = h + '</div>'; window.scrollTo(0, 0);
}

function lessonPage(id) {
  halt();
  var l = LM[id]; if (!l) return home();
  scr('lessons');
  var n = LN(l), W = (PACK.widgets || {})[id], qn = ALL.filter(function (q) { return q.s === id; }).length, xn = ALL.filter(function (q) { return q.s === id && q.src === 'exam'; }).length;
  var pre = P.pre[id];
  var z = stats(), ix = L.indexOf(l), pl = z.perL[id], rdn = L.filter(function (x) { return P.rd[x.id]; }).length, mem = pl.n ? pct(pl.r / pl.n) : 0;
  var pv = L[ix - 1], nv = L[ix + 1], st = P.ls[id] ? 'Passed' : P.rd[id] ? 'Read' : 'New';
  var h = '<div class="topbar">' + back('← Lessons', 'lessons') + '<div class="crumb">Lesson ' + (ix + 1) + ' / ' + L.length + '</div><div class="pair">' +
    (pv ? arr(-1, pv.t, 'lesson', { id: pv.id }) : '') + (nv ? arr(1, nv.t, 'lesson', { id: nv.id }) : '') + '</div></div>' +
    '<div class="lp"><article class="read"><div class="eyebrow">' + esc(l.mod || PACK.title) + '</div><h1 class="lt">' + esc(l.t) + '</h1>' +
    (n.key ? '<p class="lead">' + esc(n.key) + '</p>' : '') +
    (!P.rd[id] && !pre && qn >= 3 ? '<p class="pre">Want to test yourself before reading? <button class="tl" data-act="pre" data-id="' + esc(id) + '">Try 3 questions first</button></p>' : '') +
    (pre ? '<p class="mut">Before reading you got ' + pre.ok + ' of ' + pre.n + '.</p>' : '') +
    (W ? '<div class="widget">' + W.h() + '</div>' : '') +
    teachHtml(n.teach) +
    (n.facts && n.facts.length ? '<h2 class="fh">Exam facts</h2><ul class="fl">' + n.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '') +
    '</article>' +
    '<aside class="side"><div class="stl">' + st + ' · memory ' + mem + '% · ' + pct(rdn / L.length) + '% of lessons read</div>' +
    '<div class="acts">' + btn('Test me →', 'read', { id: id }) +
    '<div class="links"><button class="tl" data-act="stk" data-id="' + esc(id) + '">' + (stuckOn(id) ? '🚩 Stuck · tap to clear' : '🚩 I\'m stuck on this') + '</button>' + (xn ? '<button class="tl" data-act="drill" data-kind="exam" data-id="' + esc(id) + '">Past-exam questions (' + xn + ')</button>' : '') +
    '<button class="tl" data-act="nedit" data-id="' + esc(id) + '">Edit note' + (n.ed ? ' •' : '') + '</button><button class="tl" data-act="qform" data-id="" data-sec="' + esc(id) + '">Add question</button></div></div></aside></div>';
  A.innerHTML = h;
  if (W && W.i) W.i();
  window.scrollTo(0, 0);
}

/* ---------- saved questions ---------- */
function saved() {
  halt();
  scr('saved');
  var k = Object.keys(P.sv).filter(function (i) { return QM[i]; });
  A.innerHTML = back('← Home', 'menu') + '<h1>⭐ Saved questions</h1><div class="mut">' + k.length + ' saved. Save with ☆ while you play.</div>' +
    (k.length ? btn('Quiz me on these', 'savedquiz') : '') +
    k.map(function (i) {
      var q = QM[i];
      return '<details class="fb"><summary><b>' + esc(q.q) + '</b></summary><p>✔ ' + esc(q.a) + '</p><p class="mut">' + esc(q.why || '') + '</p>' + btn('Remove', 'svdel', { i: i }, 'g') + '</details>';
    }).join('');
  window.scrollTo(0, 0);
}

/* ---------- my notes and questions ---------- */
var NID = '', QID = '', QFROM = '';
function nedit(id) {
  halt(); NID = id;
  var l = LM[id], n = LN(l);
  A.innerHTML = back('← Back to lesson', 'lesson', { id: id }) + '<h2>✏️ Edit note</h2><div class="mut">' + esc(l.t) + '. Write it the way you remember it. A blank line starts a new paragraph.</div>' +
    '<label class="fl" for="ek">In one line</label><textarea id="ek" rows="2">' + esc(n.key || '') + '</textarea>' +
    '<label class="fl" for="et">Note</label><textarea id="et" rows="12">' + esc(n.teach.join('\n\n')) + '</textarea>' +
    '<label class="fl" for="ef">Exam facts (one per line)</label><textarea id="ef" rows="6">' + esc((n.facts || []).join('\n')) + '</textarea>' +
    btn('Save note', 'nsave') + btn('Cancel', 'lesson', { id: id }, 'g') + (P.ed[id] ? btn('Restore original', 'nreset', {}, 'g') : '');
  window.scrollTo(0, 0);
}
function nsave() {
  var t = $('et').value.split(/\n\s*\n/).map(function (x) { return x.trim(); }).filter(Boolean), f = $('ef').value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
  if (!t.length) { toast('The note cannot be empty.'); return; }
  P.ed[NID] = { key: $('ek').value.trim(), teach: t, facts: f }; saveP(); lessonPage(NID);
}
function nreset() { modal('Go back to the original note? Your edits to it will be lost.', function () { delete P.ed[NID]; saveP(); lessonPage(NID); }, 'Restore'); }

function myq() {
  halt();
  A.innerHTML = back('← Home', 'menu') + '<h1>✍️ My questions</h1><div class="mut">They join missions, drills and mock exams like any other question.</div>' + btn('➕ Add a question', 'qform', { id: '', sec: '' }) +
    (P.cq.length ? '' : '<p class="mut" style="margin-top:18px">Nothing yet. Add one here, or from any lesson.</p>') +
    P.cq.map(function (q) {
      return '<details class="fb"><summary><b>' + esc(q.q) + '</b></summary><p>✔ ' + esc(q.a) + '</p><p class="mut">✘ ' + q.w.map(esc).join(' · ') + '</p><p class="mut">' + esc(q.why || '') + ' · ' + esc(LM[q.s] ? LM[q.s].t : '') + '</p>' +
        btn('Edit', 'qform', { id: q.id, sec: '' }, 'g') + btn('Delete', 'qdel', { id: q.id }, 'g') + '</details>';
    }).join('');
  window.scrollTo(0, 0);
}
function qback() { if (QFROM && LM[QFROM]) lessonPage(QFROM); else myq(); }
function qform(id, sec) {
  halt(); QID = id || ''; QFROM = sec || '';
  var q = QID ? QM[QID] : null, s = q ? q.s : (sec || L[0].id), w = q ? q.w : [];
  A.innerHTML = back('← Back', 'qback') + '<h2>' + (q ? 'Edit question' : 'Add a question') + '</h2>' +
    '<label class="fl" for="fq">Question</label><textarea id="fq" rows="3">' + esc(q ? q.q : '') + '</textarea>' +
    '<label class="fl" for="fa">Correct answer</label><input type="text" id="fa" value="' + esc(q ? q.a : '') + '">' +
    [0, 1, 2].map(function (i) { return '<label class="fl" for="fw' + i + '">Wrong answer ' + (i + 1) + (i === 2 ? ' (optional)' : '') + '</label><input type="text" id="fw' + i + '" value="' + esc(w[i] || '') + '">'; }).join('') +
    '<label class="fl" for="fy">Why it is right (shown after you answer)</label><textarea id="fy" rows="3">' + esc(q && q.why !== 'Your own question.' ? q.why : '') + '</textarea>' +
    '<label class="fl" for="fs">Put it in</label><select id="fs">' + L.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === s ? ' selected' : '') + '>' + esc(x.t) + '</option>'; }).join('') + '</select>' +
    '<div>' + btn('Save question', 'qsave') + btn('Cancel', 'qback', {}, 'g') + '</div>';
  window.scrollTo(0, 0);
}
function qsave() {
  var q = $('fq').value.trim(), a = $('fa').value.trim();
  var w = [$('fw0').value, $('fw1').value, $('fw2').value].map(function (x) { return x.trim(); }).filter(Boolean);
  w = w.filter(function (x, i) { return w.indexOf(x) === i; });                     // no duplicate options
  if (!q || !a || w.length < 1) { toast('Add the question, the correct answer and at least one wrong answer.'); return; }
  if (w.indexOf(a) >= 0) { toast('One of the wrong answers is the same as the correct answer.'); return; }
  var o = { id: QID || 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1000), t: 'mcq', q: q, a: a, w: w, why: $('fy').value.trim() || 'Your own question.', s: $('fs').value, src: 'notes' };
  var k = P.cq.map(function (x) { return x.id; }).indexOf(o.id);
  if (k >= 0) P.cq[k] = o; else P.cq.push(o);
  rebuild(); saveP(); qback();
}
function qdel(id) {
  modal('Delete this question?', function () {
    P.cq = P.cq.filter(function (x) { return x.id !== id; }); delete P.c[id]; delete P.sv[id]; delete P.mn[id];
    rebuild(); saveP(); myq();
  }, 'Delete');
}

/* ===================================================================
   SETTINGS, PACKS (import/update), BACKUP
   =================================================================== */
var TLS = [0, 10, 15, 20, 30];
function settings() {
  halt();
  scr('settings');
  var tl = CFG.nt ? 'Off' : CFG.tl + ' s';
  A.innerHTML = '<div class="hd"><h1 class="hero">Settings</h1>' +
    '<button class="card" data-act="timer"><span><b>⏱ Question timer</b><small>MCQ only. It pauses while you are away from the tab.</small></span><span class="tag">' + tl + '</span></button>' +
    '<button class="card" data-act="cftog"><span><b>🎚 Confidence check</b><small>Rate Guess / Think so / Sure before the answer shows. Catches misconceptions and lucky guesses.</small></span><span class="tag ' + (CFG.cf ? 'ok' : '') + '">' + (CFG.cf ? 'On' : 'Off') + '</span></button>' +
    '<button class="card" data-act="theme"><span><b>🌗 Theme</b><small>Dark, light or follow your device. Light is easier on the eyes in daylight.</small></span><span class="tag"><span class="thl">' + themeLbl() + '</span></span></button>' +
    '<div class="card exbox"><div><b>👁 Eye care (light mode)</b><small>Dim and warm the light theme. Slide right for a softer paper tone, left for bright white.</small></div><input type="range" class="dimr" min="0" max="100" step="5" value="' + dimNow() + '" data-chg="dim" aria-label="Eye care level"></div>' +
    '<button class="card" data-act="packs"><span><b>📚 Packs</b><small>Switch, import or update study material</small></span><span class="tag">→</span></button>' +
    '<button class="card" data-act="backup"><span><b>💾 Backup and restore</b><small>Browsers can clear storage. Export now and then.</small></span><span class="tag">→</span></button>' +
    '<p style="margin-top:22px">' + btn('Reset progress for this pack', 'resetall', {}, 'g') + '</p>' +
    '<p class="mut" style="margin-top:18px">Build 22</p></div>';
  window.scrollTo(0, 0);
}
function resetAll() {
  autoSnap(true);
  modal('Erase all memory progress, XP and saved questions for this pack on this device? Your notes and own questions stay.', function () {
    P = blank({ ed: P.ed, cq: P.cq, ex: P.ex, snap: P.snap }); rebuild(); saveP(); home();
  }, 'Erase');
}

function packs() {
  halt(); scr('settings');
  var ids = Object.keys(PACKS);
  A.innerHTML = '<div class="hd"><div class="topbar">' + back('← Settings', 'settings') + '</div><h1 class="hero">Study packs</h1>' +
    '<p class="mut">A pack is one subject. Progress is kept separately for each.</p>' +
    '<div class="go">' + btn('+ New pack from notes', 'import', {}) + btn('Copy AI prompt', 'copyprompt2', {}, 'g') + '</div>' +
    '<div class="lst">' + ids.map(function (id) {
      var p = PACKS[id], cur = id === PACK.id;
      return '<div class="pk' + (cur ? ' cur' : '') + '"><div class="pkh"><b>' + esc(p.title) + '</b><span class="tag ' + (cur ? 'ok' : '') + '">' + (cur ? 'Open now' : p.user ? 'Yours' : 'Built in') + '</span></div>' +
        '<div class="mut">' + p.lessons.length + ' lessons · ' + p.questions.length + ' questions</div>' +
        '<div class="pka">' + (cur ? '' : '<button class="tl" data-act="usepack" data-id="' + esc(id) + '">Open</button>') + '<button class="tl" data-act="editpack" data-id="' + esc(id) + '">Edit as text</button>' + (p.user ? '<button class="tl" data-act="delpack" data-id="' + esc(id) + '">Delete</button>' : '') + '</div></div>';
    }).join('') + '</div></div>';
  window.scrollTo(0, 0);
}

var IMP = { text: '', res: null, from: '' };
function importScreen() {
  halt();
  var r = IMP.res, h = '<div class="hd"><div class="topbar">' + back('← Packs', 'packs') + '</div><h1 class="hero">New pack from notes</h1>' +
    '<ol class="mut"><li>Copy the prompt, then give it to your AI together with your notes, slides or past paper.</li><li>Paste the AI’s answer below and press Check.</li><li>Fix anything red, then Save. Pasting a pack with an existing id <b>updates</b> it and keeps your progress.</li></ol>' +
    btn('Copy the AI prompt', 'copyprompt', {}, 'g') + '<span id="cpmsg" class="mut"></span>' +
    '<textarea id="imp" rows="14" placeholder="PACK my-module | My module title&#10;LESSON a1 | First idea&#10;KEY ...&#10;TEACH ...&#10;Q ...&#10;= ...&#10;- ...&#10;- ...&#10;? ...">' + esc(IMP.text) + '</textarea>' + btn('Check', 'impcheck');
  if (r) {
    if (r.errors.length) h += '<div class="fb no"><b>' + r.errors.length + ' problem' + (r.errors.length > 1 ? 's' : '') + ' to fix</b><br>' + r.errors.slice(0, 15).map(esc).join('<br>') + (r.errors.length > 15 ? '<br>…' : '') + '</div>';
    else {
      var p = r.pack, c = { mcq: 0, cloze: 0, recall: 0, exam: 0 };
      p.questions.forEach(function (q) { c[q.t]++; if (q.src === 'exam') c.exam++; });
      var exists = PACKS[p.id];
      h += '<div class="fb ok"><b>Ready: ' + esc(p.title) + '</b><br>' + p.lessons.length + ' lessons · ' + p.questions.length + ' questions (' + c.mcq + ' multiple choice, ' + c.cloze + ' cloze, ' + c.recall + ' recall' + (c.exam ? ', ' + c.exam + ' from past exams' : '') + ')' +
        (exists ? '<br>This updates the existing pack “' + esc(exists.title) + '”. Progress on unchanged and lightly edited questions is kept.' : '') + '</div>';
    }
    if (r.warnings.length) h += '<details class="fb"><summary><b>' + r.warnings.length + ' suggestion' + (r.warnings.length > 1 ? 's' : '') + '</b></summary>' + r.warnings.slice(0, 25).map(function (w) { return '<p class="mut">' + esc(w) + '</p>'; }).join('') + '</details>';
    if (!r.errors.length) h += btn('Save and open', 'impsave');
  }
  A.innerHTML = h + '</div>'; window.scrollTo(0, 0);
}
function impCheck() { var t = $('imp').value; IMP.text = t; IMP.res = PK.parse(t); importScreen(); }
function impSave() {
  var t = $('imp') ? $('imp').value : IMP.text; var r = PK.parse(t);
  if (!r.pack) { IMP.text = t; IMP.res = r; return importScreen(); }
  saveP();
  var id = r.pack.id, i = USER.map(function (u) { return u.id; }).indexOf(id);
  if (i >= 0) USER[i].text = t; else USER.push({ id: id, text: t });
  saveUser(); registry(); IMP = { text: '', res: null };
  CFG.cur = id; saveCfg(); usePack(id); home();
}
function copyText(t, done) {
  function fallback() { var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); done(ok); }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { done(true); }, fallback); else fallback();
}

function exportAll() {
  saveP();
  var prog = {}; Object.keys(PACKS).forEach(function (id) { var p = LS.get('se2:p:' + id); if (p) prog[id] = p; });
  return JSON.stringify({ v: 2, at: new Date().toISOString(), packs: USER, progress: prog, final: LS.get('se2:final') || null });
}
function hasProgress() { return !!P && (P.xp > 0 || Object.keys(P.c).length > 0); }
function autoSnap(force) {
  if (!hasProgress()) return;
  var a = LS.get('se2:auto') || [], t = today();
  if (!force && a.length && a[0].d === t) return;
  a.unshift({ d: t, at: Date.now(), j: exportAll() }); LS.set('se2:auto', a.slice(0, 3));
}
function bkMark() { CFG.bk = Date.now(); saveCfg(); }
function bkAgo() { return CFG.bk ? ago(Date.now() - CFG.bk) + ' ago' : 'never'; }
function bkNag() {
  if (!hasProgress() || (CFG.bk && Date.now() - CFG.bk < 3 * DAY)) return '';
  return '<p class="bknag">Your progress is stored only in this browser. Last backup: ' + bkAgo() + '. <button class="tl" data-act="backup">Back up now</button></p>';
}
function backup() {
  halt(); scr('settings');
  var j = exportAll(), snaps = LS.get('se2:auto') || [];
  A.innerHTML = '<div class="topbar">' + back('← Settings', 'settings') + '<div class="crumb">Backup</div></div><h1>Backup and restore</h1>' +
    '<p class="mut">Progress lives only in this browser. Last backup: <b>' + bkAgo() + '</b>. Keep a copy somewhere else (file, notes app, email to yourself); restoring it on any device brings everything back.</p>' +
    '<div class="chips">' + btn('Save as file', 'bkfile') + btn('Copy text', 'bkcopy', {}, 'g') + '<label class="btn g" for="bkin">Restore from file</label><input id="bkin" type="file" accept=".json,application/json,text/plain" data-chg="bkfile" hidden></div><span id="bkmsg" class="mut"></span>' +
    '<textarea id="bk" rows="4" readonly aria-label="Backup text">' + esc(j) + '</textarea>' +
    '<label class="fl" for="rs">Or paste a backup here</label><textarea id="rs" rows="3"></textarea>' + btn('Restore pasted text', 'restore', {}, 'g') +
    '<h2 class="fh">Automatic snapshots</h2><p class="mut">One is saved each day you open the app (last 3). They live in this same browser, so they protect against a mistaken reset or restore, not against cleared site data.</p>' +
    (snaps.length ? snaps.map(function (x, k) { return '<div class="card"><span><b>' + esc(x.d) + '</b><small>' + Math.round(x.j.length / 1024) + ' KB</small></span>' + btn('Restore', 'snaprestore', { i: k }, 'g sm') + '</div>'; }).join('') : '<p class="mut">None yet.</p>');
  window.scrollTo(0, 0);
}
function bkFile() {
  try {
    var b = new Blob([exportAll()], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = 'study-arena-backup-' + today() + '.json'; document.body.appendChild(a); a.click(); a.remove();
    bkMark(); $('bkmsg').textContent = ' If nothing downloaded, this view blocks files: use Copy text instead.';
  } catch (e) { $('bkmsg').textContent = ' Downloads are blocked here. Use Copy text instead.'; }
}
function restoreText(t) {
  var o; try { o = JSON.parse(String(t).trim()); } catch (e) { toast('That is not a valid backup.'); return; }
  if (!o || o.v !== 2 || typeof o.progress !== 'object') { toast('That is not a valid backup.'); return; }
  modal('Restore this backup? It replaces progress for the packs inside it. A snapshot of the current state is kept first.', function () { autoSnap(true); doRestore(o); }, 'Restore');
}
function restore() { restoreText($('rs').value); }
function doRestore(o) {
  if (o.final && typeof o.final === 'object') LS.set('se2:final', o.final);
  if (Array.isArray(o.packs)) o.packs.forEach(function (u) { if (!u || !u.id || !u.text) return; var i = USER.map(function (x) { return x.id; }).indexOf(u.id); if (i >= 0) USER[i] = u; else USER.push(u); });
  saveUser(); Object.keys(o.progress).forEach(function (id) { LS.set('se2:p:' + id, o.progress[id]); });
  registry(); P = null; usePack(CFG.cur); home();
}

/* ---------- layout switch (kept from v1) ---------- */
function applyView() { document.body.removeAttribute('data-view'); }

/* ===================================================================
   WIRING: one delegated click handler, one change handler, one key handler
   =================================================================== */
var ACT = {
    exday: function (d) { setExam(dk(new Date(Date.now() + (+d.n) * DAY))); }, exclear: function () { P.ex = ''; saveP(); if (document.body.dataset.s === 'settings') settings(); else home(); },
  theme: function () { CFG.th = { dark: 'light', light: 'auto', auto: 'dark' }[CFG.th || 'dark']; saveCfg(); applyTheme(); },
  themeset: function (d) { if (['dark', 'light', 'auto'].indexOf(d.th) < 0) return; CFG.th = d.th; saveCfg(); applyTheme(); if (SE.mobile && document.body.getAttribute('data-s') === 'mobilemore') SE.mobile.more(); },
  sbtoggle: function () { CFG.sb = CFG.sb ? 0 : 1; saveCfg(); applySb(); },
  final: function () { if (SE.vault) SE.vault.open(); },
  menu: home, lessons: lessons, settings: settings, packs: packs, saved: saved, myq: myq, backup: backup, mocksetup: mockSetup, import: importScreen,
  lesson: function (d) { lessonPage(d.id); }, read: function (d) { readLesson(d.id); }, pre: function (d) { preTest(d.id); },
  drill: function (d) { drill(d.kind, d.id || ''); }, mission: function (d) { mission(+d.min || 10); },
  pick: function (d) { pick(+d.j); }, conf: function (d) { conf(+d.c); }, reveal: reveal, grade: function (d) { gradeBtn(+d.g); },
  next: nx, sv: svTog, mn: mnSave, savedquiz: savedQuiz, svdel: function (d) { delete P.sv[d.i]; saveP(); saved(); },
  svmiss: function (d, el) { (d.ids || '').split(',').forEach(function (i) { if (i) P.sv[i] = 1; }); saveP(); if (el) el.textContent = '★ Saved'; }, plan: plan, plansetup: planSetup, pmake: planMake, plandel: function () { modal("Delete the plan? Your progress stays.", function () { P.plan = null; saveP(); home(); }, "Delete"); }, ptick: function (d) { P.plan.done[d.key] = P.plan.done[d.key] ? 0 : 1; saveP(); var y = window.scrollY; (document.body.dataset.s === "plan" ? plan : home)(); window.scrollTo(0, y); }, stk: function (d) { stuckToggle(d.id); }, paper: function () { paperStart(); }, psel: function (d) { paperSel(+d.k, +d.j); }, psv: function (d) { paperSave(d.q); }, pend: paperEnd, mock: function (d) { mockStart(+d.n, d.src); }, xgo: function (d) { xGo(+d.k); }, xsel: function (d) { xSel(+d.j); }, xflag: xFlag, xend: xEnd, xleave: xLeave,
  nedit: function (d) { nedit(d.id); }, nsave: nsave, nreset: nreset, qform: function (d) { qform(d.id, d.sec); }, qsave: qsave, qback: qback, qdel: function (d) { qdel(d.id); },
  timer: function () { var i = TLS.indexOf(CFG.nt ? 0 : CFG.tl); i = (i + 1) % TLS.length; CFG.nt = TLS[i] === 0 ? 1 : 0; if (TLS[i]) CFG.tl = TLS[i]; saveCfg(); settings(); },
  cftog: function () { CFG.cf = CFG.cf ? 0 : 1; saveCfg(); settings(); }, resetall: resetAll,
  usepack: function (d) { saveP(); usePack(d.id); home(); },
  editpack: function (d) { IMP = { text: PK.toText(PACKS[d.id]), res: null }; importScreen(); },
  delpack: function (d) { modal('Delete this pack and its progress from this device?', function () { USER = USER.filter(function (u) { return u.id !== d.id; }); saveUser(); LS.del('se2:p:' + d.id); registry(); if (PACK.id === d.id) { P = null; usePack(Object.keys(PACKS)[0]); } packs(); }, 'Delete'); },
  mok: function () { var f = MFN; closeModal(); if (f) f(); }, mno: closeModal,
  copyprompt2: function () { copyText(PK.AUTHOR_PROMPT, function (ok) { toast(ok ? 'AI prompt copied. Paste it into your AI together with your notes.' : 'Could not copy. Open New pack from notes and copy it from there.'); }); },
  copyprompt: function () { copyText(PK.AUTHOR_PROMPT, function (ok) { $('cpmsg').textContent = ok ? ' Copied ✓' : ' Could not copy; select it manually below.'; if (!ok) $('imp').value = PK.AUTHOR_PROMPT; }); },
  impcheck: impCheck, impsave: impSave,
  bkcopy: function () { copyText($('bk').value, function (ok) { if (ok) bkMark(); $('bkmsg').textContent = ok ? ' Copied ✓' : ' Select the text and copy it.'; }); },
  bkfile: bkFile, snaprestore: function (d) { var a = LS.get('se2:auto') || [], x = a[+d.i]; if (x) { var o; try { o = JSON.parse(x.j); } catch (e) { return; } modal('Go back to the snapshot from ' + x.d + '? Progress made since then is lost.', function () { autoSnap(true); doRestore(o); }, 'Restore'); } },
  restore: restore
};
document.addEventListener('click', function (e) {
  var t = e.target.closest ? e.target.closest('[data-act]') : null;
  if (!t || t.disabled) return;
  var f = ACT[t.dataset.act];
  if (f) { e.preventDefault(); f(t.dataset, t); }
});
document.addEventListener('input', function (e) {
  var t = e.target; if (t && t.dataset && t.dataset.chg === 'dim') { CFG.dim = +t.value; saveCfg(); applyTheme(); }
});
document.addEventListener('input', function (e) {
  var t = e.target; if (!t.hasAttribute || !t.hasAttribute('data-note') || !(t.dataset.q || (R && R.item))) return;
  var v = t.textContent.trim(), q = t.dataset.q ? QM[t.dataset.q] : R && R.item;
  if (!q) return;
  if (v && v !== (q.why || '')) P.mn[q.id] = v; else delete P.mn[q.id];
  saveP();
});
document.addEventListener('change', function (e) {
  var t = e.target;
  if (t && t.dataset && t.dataset.chg === 'exam') setExam(t.value);
  if (t && t.dataset && t.dataset.chg === 'bkfile' && t.files && t.files[0]) { var fr = new FileReader(); fr.onload = function () { restoreText(fr.result); }; fr.readAsText(t.files[0]); t.value = ''; }
});

document.addEventListener('keydown', function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  var tg = e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || e.target.isContentEditable) return;
  var k = e.key;
  if (X) {
    if (/^[1-9]$/.test(k) && +k <= X.o[X.i].length) xSel(+k - 1);
    else if (k === 'ArrowRight') xGo(X.i + 1); else if (k === 'ArrowLeft') xGo(X.i - 1); else if (k === 'f' || k === 'F') xFlag();
    return;
  }
  if (!R || !R.item) return;
  if (R.phase === 'ans' && R.item.t === 'mcq' && /^[1-4]$/.test(k)) { if (R.o[+k - 1] != null) pick(+k - 1); }
  else if (R.phase === 'conf' && /^[1-3]$/.test(k)) conf(+k - 1);
  else if (R.phase === 'grade' && /^[1-3]$/.test(k)) gradeBtn(+k - 1);
  else if (R.phase === 'fb' && (k === 'Enter' || k === ' ')) {
    if (tg === 'BUTTON' && !e.target.disabled) return;
    e.preventDefault(); nx();
  }
});

/* ---------- boot ---------- */
document.body.insertAdjacentHTML('beforeend',
  '<button id="sbt" data-act="sbtoggle" aria-label="Show sidebar" title="Show sidebar">☰</button><nav id="tabs" aria-label="Main"><div class="sbb"><span class="lg">' + ico('book') + '</span><span>Study <b>Arena</b></span><button class="sbx" data-act="sbtoggle" aria-label="Hide sidebar" title="Hide sidebar">‹</button></div>' +
  '<button data-act="menu" data-t="home">' + ico('home') + '<em>Home</em></button>' +
  '<button data-act="plan" data-t="plan">' + ico('plan') + '<em>Plan</em></button>' +
  '<button data-act="lessons" data-t="lessons">' + ico('book') + '<em>Lessons</em></button>' +
  '<button data-act="mission" data-min="10" data-t="play">' + ico('target') + '<em>Review</em></button>' +
  '<button data-act="mocksetup" data-t="exam">' + ico('exam') + '<em>Exam</em></button>' +
  '<button data-act="saved" data-t="saved" class="pc">' + ico('star') + '<em>Saved</em></button>' +
  '<button data-act="settings" data-t="settings">' + ico('gear') + '<em>Settings</em></button>' +
  '<button class="pc thm" data-act="theme" aria-label="Change theme"><span class="thl">' + themeLbl() + '</span></button><div class="sbp"><b>Keep going!</b><small>Small steps. Big progress.</small><div class="bar"><i id="sbpi" class="ac" style="width:0"></i></div></div></nav>');
new MutationObserver(function () { A.classList.toggle('home', !!A.querySelector('.hd')); }).observe(A, { childList: true });
applyView(); applySb(); applyTheme();

registry();
/* one-time: open the Digital Electronics pack for existing users; older packs stay in More > Packs */
if (!CFG.d23 && PACKS.av023) { CFG.d23 = 1; CFG.cur = 'av023'; saveCfg(); }
if (usePack(CFG.cur)) home(); else importScreen();

var PROGC = {};
SE.hub = { packs: function () { return PACKS; }, prog: function (id) { return PACK && id === PACK.id ? P : (PROGC[id] = loadProgress(id)); }, save: function (id) { if (PACK && id === PACK.id) saveP(); else LS.set('se2:p:' + id, PROGC[id]); }, flush: function () { saveP(); }, halt: halt, scr: scr };
SE.app = { state: function () { return { P: P, R: R, X: X, PACK: PACK, CFG: CFG, ALL: ALL }; }, home: home, mission: mission };
})();
