/* final.js: Final Arena. Cross-course layer for a 50-question, 3-option final.
   Reads and writes the SAME card states as each pack (se2:p:<id>), so nothing is duplicated.
   Adds: projected score, phase-aware daily mission across all courses, 50Q final simulator,
   killer list, contrast pairs (wrong option -> the question it really answers), calibration. */
(function () {
'use strict';
var SE = window.SE, SC = SE.sched, PK = SE.packs, H = SE.hub, DAY = SC.DAY, A = document.getElementById('app');
var LSg = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
var LSs = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
var sh = function (a) { var r = a.slice(), i, j, t; for (i = r.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = r[i]; r[i] = r[j]; r[j] = t; } return r; };
var pct = function (x) { return Math.round(Math.max(0, Math.min(1, x)) * 100); };
var pad = function (n) { return (n < 10 ? '0' : '') + n; };
var dk = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
var today = function () { return dk(new Date()); };
var B = function (l, fx, d, c) { var a = ''; for (var k in (d || {})) a += ' data-' + k + '="' + esc(d[k]) + '"'; return '<button class="btn ' + (c || '') + '" data-fx="' + fx + '"' + a + '>' + l + '</button>'; };

var F, PR, POOL, CM, ANS, PA, S = null, M = null, MT = null;
function cfg() { F = Object.assign({ ex: '', min: 45, mt: 50, hist: [], pk: {}, days: [], cal: [[0, 0], [0, 0], [0, 0]], el: [0, 0], used: [], sc: {}, cur: '', td: { d: '', done: [] } }, LSg('se2:final') || {}); }
function save() { LSs('se2:final', F); }
function exTs() { if (!/^\d{4}-\d{2}-\d{2}$/.test(F.ex || '')) return 0; var a = F.ex.split('-'); return new Date(+a[0], +a[1] - 1, +a[2], 8).getTime(); }

/* ---------- pool: every MCQ of every pack ---------- */
function load() {
  H.flush(); PR = {}; POOL = []; CM = {}; ANS = {};
  var P = PA = H.packs();
  Object.keys(P).forEach(function (id) {
    if (F.sc[id] === 0) return;
    var pr = H.prog(id); PR[id] = pr;
    P[id].questions.forEach(function (q) {
      if (q.t !== 'mcq') return;
      var c = { k: id + '|' + q.id, p: id, q: q, title: P[id].title };
      POOL.push(c); CM[c.k] = c;
      (ANS[PK.norm(q.a)] = ANS[PK.norm(q.a)] || []).push(c);
    });
  });
}
function st(c) { return PR[c.p].c[c.q.id]; }
function rev(c, ok, conf, ms, sure) {
  var g = SC.grade(ok, conf, ms);
  PR[c.p].c[c.q.id] = SC.review(st(c), g, Date.now(), { exam: exTs(), sure: !!sure });
  H.save(c.p);
}
function retr(c, t) { return SC.retrAt(st(c), t); }
function pc(c, t) { var r = retr(c, t); return r + (1 - r) / 3; }          // recall, or a 1-in-3 guess
function byCourse() {
  var o = {};
  POOL.forEach(function (c) { (o[c.p] = o[c.p] || []).push(c); });
  return o;
}
function project(t) {                                                       // expected score of 50, courses weighted equally
  var bc = byCourse(), ids = Object.keys(bc); if (!ids.length) return 0;
  var s = 0; ids.forEach(function (id) { s += bc[id].reduce(function (a, c) { return a + pc(c, t); }, 0) / bc[id].length; });
  return 50 * s / ids.length;
}
function isKiller(c) { var s = st(c); return !!s && s.k < 3 && (s.l >= 2 || s.hc > 0); }
function phase() {
  var e = exTs(), d = e ? (e - Date.now()) / DAY : null;
  if (d == null || d > 14) return { n: 'build', d: d, t: 'BUILD: finish learning every course; new questions daily, mixed with reviews.' };
  if (d > 3) return { n: 'mix', d: d, t: 'MIX: few new cards. Full 50-question mocks every 2 days, then fix what they expose.' };
  return { n: d <= 1 ? 'eve' : 'seal', d: d, t: d <= 1 ? 'EVE: one short session, then sleep. No new material.' : 'SEAL: no new material. Killer list, contrast pairs, one timed mock.' };
}

/* ---------- mission queue across all courses ---------- */
function weave(cs) {                                                        // never two cards of the same course in a row
  var rest = cs.slice(), out = [];
  while (rest.length) {
    var a = out.length ? out[out.length - 1].p : '', b = out.length > 1 ? out[out.length - 2].p : '', k = -1, i;
    for (i = 0; i < Math.min(10, rest.length); i++) if (rest[i].p !== a && rest[i].p !== b) { k = i; break; }
    if (k < 0) for (i = 0; i < Math.min(10, rest.length); i++) if (rest[i].p !== a) { k = i; break; }
    out.push(rest.splice(k < 0 ? 0 : k, 1)[0]);
  }
  return out;
}
function missionIds(n, ph) {
  var now = Date.now(), seen = POOL.filter(st), fresh = POOL.filter(function (c) { return !st(c); });
  var kill = seen.filter(isKiller).sort(function (a, b) { return retr(a, now) - retr(b, now); });
  var due = seen.filter(function (c) { return st(c).due <= now && !isKiller(c); }).sort(function (a, b) { return retr(a, now) - retr(b, now); });
  var nb = ph.n === 'build' ? Math.ceil(n * 0.35) : ph.n === 'mix' ? Math.ceil(n * 0.15) : 0, out = [], used = {};
  function add(l, cap) { for (var i = 0; i < l.length && cap > 0 && out.length < n; i++) if (!used[l[i].k]) { used[l[i].k] = 1; out.push(l[i]); cap--; } }
  add(kill, Math.ceil(n * 0.3)); add(due, n - nb - out.length);
  var g = {}; fresh.forEach(function (c) { (g[c.p] = g[c.p] || []).push(c); });          // new cards: round-robin, least-covered course first
  var order = Object.keys(g).sort(function (a, b) { return seen.filter(function (c) { return c.p === a; }).length - seen.filter(function (c) { return c.p === b; }).length; }), rr = [], more = true, r = 0;
  while (more) { more = false; order.forEach(function (id) { if (g[id][r]) { rr.push(g[id][r]); more = true; } }); r++; }
  var cur = rr.filter(function (c) { return c.p === F.cur; }), oth = rr.filter(function (c) { return c.p !== F.cur; });
  rr = cur.slice(0, Math.ceil(nb * 0.7)).concat(oth).concat(cur.slice(Math.ceil(nb * 0.7)));
  add(rr, nb);
  add(seen.sort(function (a, b) { return retr(a, now) - retr(b, now); }), n - out.length);
  if (ph.n === 'build') add(rr, n - out.length);
  return weave(out).map(function (c) { return c.k; });
}

/* ---------- daily task list ---------- */
function isDone(id) { return F.td.d === today() && F.td.done.indexOf(id) >= 0; }
function mark(id) { if (!id) return; if (F.td.d !== today()) F.td = { d: today(), done: [] }; if (F.td.done.indexOf(id) < 0) F.td.done.push(id); save(); }
function staleCourse() {
  var now = Date.now(), bc = byCourse(), best = null, bl = now - 2 * DAY;
  Object.keys(bc).forEach(function (id) { var sn = bc[id].filter(st); if (!sn.length) return; var l = Math.max.apply(null, sn.map(function (c) { return st(c).last; })); if (l < bl) { bl = l; best = id; } });
  return best;
}
function tasks() {
  var ph = phase(), k = POOL.filter(isKiller), pr = pairsIds(), old = ph.n === 'eve' || ph.n === 'seal' ? null : staleCourse(), T = [];
  var lastM = F.hist.length ? F.hist[F.hist.length - 1].d : '', gap = lastM ? Math.round((new Date(today()) - new Date(lastM)) / DAY) : 99;
  var needM = POOL.length >= 20 && (ph.n === 'build' ? gap >= 7 : ph.n === 'mix' ? gap >= 2 : ph.d > 1.5 && gap >= 3);
  var sh_ = { kill: k.length ? 0.15 : 0, pairs: pr.length >= 4 ? 0.1 : 0, old: old ? 0.15 : 0 }, mm = F.min * (1 - sh_.kill - sh_.pairs - sh_.old), q = function (m) { return Math.max(6, Math.round(m * 2)); };
  if (k.length) T.push({ id: 'kill', t: '☠ Killer list', n: Math.min(k.length, q(F.min * sh_.kill)), m: Math.round(F.min * sh_.kill), w: k.length + ' questions you keep missing or got wrong while sure' });
  T.push({ id: 'mis', t: 'Mission: due + new across your courses', n: q(mm), m: Math.round(mm), w: 'the core: everything the memory model says is about to fade, plus new questions' });
  if (pr.length >= 4) T.push({ id: 'pairs', t: '⇄ Contrast pairs', n: Math.min(pr.length, q(F.min * sh_.pairs)), m: Math.round(F.min * sh_.pairs), w: 'neighbour concepts you confuse, learned side by side' });
  if (old) T.push({ id: 'old', t: 'Old-course sweep: ' + (PA[old] ? PA[old].title : old), n: q(F.min * sh_.old), m: Math.round(F.min * sh_.old), w: 'the course you have touched least; stops early courses rotting while you learn new ones', c: old });
  if (needM) T.push({ id: 'mock', t: '50-question final mock', m: F.mt, w: 'timed, no feedback; the real rehearsal' });
  return T;
}

/* ---------- hub screen ---------- */
function todayHtml() {
  var T = tasks(), left = T.filter(function (t) { return !isDone(t.id); }), tot = T.reduce(function (a, t) { return a + t.m; }, 0);
  return '<h3 class="lh">Today · ' + (left.length ? left.length + ' task' + (left.length > 1 ? 's' : '') + ' left · about ' + left.reduce(function (a, t) { return a + t.m; }, 0) + ' min' : 'all done') + '</h3><div class="lst">' + T.map(function (t) {
    var d = isDone(t.id); return '<button class="card" data-fx="task" data-id="' + t.id + '"' + (t.c ? ' data-c="' + esc(t.c) + '"' : '') + '><span><b>' + (d ? '✓ ' : '○ ') + esc(t.t) + '</b><small>' + esc(t.w) + ' · ~' + t.m + ' min</small></span><span class="tag ' + (d ? 'ok' : '') + '">' + (d ? 'Done' : 'Start') + '</span></button>';
  }).join('') + '</div>' + (left.length ? '' : '<div class="banner ok">Everything required today is done. Close the app. Sleep is when the memory is stored; extra hours tonight add little.</div>');
}
function open() {
  H.halt(); load(); H.scr('final');
  var now = Date.now(), ph = phase(), e = exTs(), bc = byCourse(), ids = Object.keys(bc);
  var seen = POOL.filter(st).length, due = POOL.filter(function (c) { return st(c) && st(c).due <= now; }).length, kill = POOL.filter(isKiller).length;
  var pj = project(now), pe = e > now ? project(e) : null, last = F.hist.slice(-3), avg = last.length ? last.reduce(function (a, x) { return a + x.s; }, 0) / last.length : null;
  var enough = seen >= Math.min(30, POOL.length) && seen > 0;
  var ready = enough && last.length >= 3 && last.every(function (x) { return x.n === 50 && x.s >= 47; }) && pj >= 47;
  var h = '<div class="hd"><div class="eyebrow">Final Arena · ' + ids.length + ' of ' + Object.keys(PA).length + ' courses in scope · ' + POOL.length + ' questions</div>' +
    '<h1 class="hero">' + ( !enough ? 'Building evidence' : pj >= 47 ? 'High estimated recall' : 'Estimated ' + pj.toFixed(0) + ' / 50') + '</h1>' +
    '<div class="banner ' + (ready ? 'ok' : '') + '">' + (!enough ? 'Complete at least ' + Math.min(30, POOL.length) + ' distinct questions to see an initial estimate. Take full mocks to validate readiness.' : ready ? 'READY: last 3 mocks average ' + avg.toFixed(1) + '/50 and projection ' + pj.toFixed(0) + '. Keep it fresh, do not add noise.' : 'Not ready yet. Target: three mocks in a row at 47+/50 and projection 47+. ' + (avg != null ? 'Last 3 mocks: ' + avg.toFixed(1) + '/50.' : 'No mock taken yet.')) + '</div>' +
    '<p class="mut"><b>' + ph.t + '</b>' + (ph.d != null ? ' ' + Math.ceil(ph.d) + ' day(s) left.' : '') + (enough && pe != null ? ' Model estimate at exam date ~' + pe.toFixed(0) + '/50.' : '') + '</p>' +
    todayHtml() +
    '<div class="go">' + B('50-question final mock', 'mock', {}, 'g') + B('Weakest 25', 'weak', {}, 'g') + '</div>' +
    '<div class="card exbox"><div><b>⏱ Daily time</b><small>Mission length. Mock length: ' + F.mt + ' min.</small></div><div class="chips">' + [20, 45, 90, 120].map(function (m) { return B(m + ' min', 'min', { m: m }, F.min === m ? '' : 'g s'); }).join(' ') + ' ' + [40, 50, 60, 90].map(function (m) { return B('mock ' + m, 'mt', { m: m }, F.mt === m ? '' : 'g s'); }).join(' ') + '</div></div>';
  var off = Object.keys(PA).filter(function (id) { return F.sc[id] === 0; });
  h += '<h3 class="lh">Courses in scope (' + ids.length + ') · weakest first</h3><p class="mut">Practice covers only what you have learned. Add a pack when you finish a course; switch a course off to leave it out.</p><div class="lst">' + ids.map(function (id) {
    var cs = bc[id], sn = cs.filter(st), rr = sn.length ? sn.reduce(function (a, c) { return a + retr(c, now); }, 0) / sn.length : 0, ex = cs.reduce(function (a, c) { return a + pc(c, now); }, 0) / cs.length;
    return { id: id, t: cs[0].title, cov: sn.length / cs.length, rr: rr, ex: ex, n: cs.length };
  }).sort(function (a, b) { return a.ex - b.ex; }).map(function (x) {
    return '<div class="card"><span><b>' + esc(x.t) + (F.cur === x.id ? ' ★' : '') + '</b><small>seen ' + pct(x.cov) + '% · recall ' + pct(x.rr) + '% · ' + x.n + ' Q · ~' + (x.ex * 50).toFixed(0) + '/50</small></span><span class="chips"><button class="btn g s" data-fx="course" data-id="' + esc(x.id) + '">Drill</button><button class="btn g s" data-fx="cur" data-id="' + esc(x.id) + '">' + (F.cur === x.id ? 'Learning now' : 'Set now') + '</button><button class="btn g s" data-fx="scope" data-id="' + esc(x.id) + '">Off</button></span></div>';
  }).join('') + off.map(function (id) { return '<div class="card"><span><b>' + esc(PA[id].title) + '</b><small>out of scope</small></span><button class="btn g s" data-fx="scope" data-id="' + esc(id) + '">Turn on</button></div>'; }).join('') + '</div>';
  var cl = ['Guess', 'Think so', 'Sure'].map(function (n, i) { var c = F.cal[i]; return n + ' ' + (c[0] ? pct(c[1] / c[0]) + '% (' + c[0] + ')' : 'no data'); }).join(' · ');
  h += '<p class="mut">Calibration, how often you were right when you said: ' + cl + '. Trust "Sure" only if it is near 95%.' + (F.el[0] ? ' Elimination: your crossed-out option was truly wrong ' + pct(1 - F.el[1] / F.el[0]) + '% of the time.' : '') + '</p>' +
    '<p class="mut">Seen ' + seen + '/' + POOL.length + ' · due ' + due + ' · mocks: ' + (F.hist.slice(-6).map(function (x) { return x.s; }).join(' → ') || 'none') + ' · days done: ' + F.days.length + '</p>' +
    '<details class="fb"><summary><b>Exam-day routine</b></summary><p class="mut">1. Read the question and predict the answer BEFORE reading options. 2. Cross out the option you can prove wrong. 3. Watch NOT / EXCEPT and always / never / only. 4. Flag doubts, finish, come back. 5. Change an answer only for a concrete reason you can say out loud. 6. Sleep the night before.</p></details></div>';
  A.innerHTML = h; window.scrollTo(0, 0);
}

/* ---------- practice runner (one card at a time, feedback on all 3 options) ---------- */
function run(title, keys, o) {
  keys = keys.filter(function (k) { return CM[k]; });
  if (!keys.length) { open(); return; }
  S = { title: title, q: keys.map(function (k) { return { k: k }; }), i: 0, log: [], kills: [], o: o || {}, ph: 'ans' }; ask();
}
function ask() {
  var it = S.q[S.i], c = CM[it.k], q = c.q;
  S.c = c; S.opts = sh([q.a].concat(q.w.slice(0, 2))); S.ci = S.opts.indexOf(q.a); S.t0 = Date.now(); S.ph = 'ans'; S.kills = []; S.tk = (S.tk || 0) + 1;
  A.innerHTML = '<div class="topbar"><button class="back arrow" data-fx="quit" aria-label="Quit">✕</button></div><div class="mut">' + esc(S.title) + ' · ' + (S.i + 1) + '/' + S.q.length + ' · ' + esc(c.title) + '</div><h2>' + esc(q.q) + '</h2>' +
    '<p class="mut">Predict first. Tap ✕ to cross out an option you can prove wrong, then lock your answer.</p><div id="opts">' + S.opts.map(function (t, j) {
      return '<div class="frow"><button class="opt" data-fx="pick" data-j="' + j + '"><i class="ol">' + String.fromCharCode(65 + j) + '</i><span>' + esc(t) + '</span></button><button class="btn g s" data-fx="kill" data-j="' + j + '" aria-label="Cross out">✕</button></div>';
    }).join('') + '</div><div id="ff"></div>';
  window.scrollTo(0, 0);
}
function kill(j) { if (!S || S.ph !== 'ans') return; var i = S.kills.indexOf(j); if (i >= 0) S.kills.splice(i, 1); else S.kills.push(j); A.querySelectorAll('#opts .opt').forEach(function (e, k) { e.classList.toggle('xx', S.kills.indexOf(k) >= 0); }); }
function pick(j) {
  if (!S || S.ph !== 'ans') return;
  S.ms = Date.now() - S.t0; S.j = j; S.ok = j === S.ci; S.ph = 'conf';
  A.querySelectorAll('#opts button').forEach(function (e) { e.disabled = true; });
  document.getElementById('ff').innerHTML = '<div class="conf"><div class="mut">How sure were you?</div><div class="chips">' + B('1 · Guess', 'conf', { c: 0 }, 'g') + B('2 · Think so', 'conf', { c: 1 }, 'g') + B('3 · Sure', 'conf', { c: 2 }, 'g') + '</div></div>';
}
function neighbours(c, text) { return (ANS[PK.norm(text)] || []).filter(function (x) { return x !== c; }).slice(0, 1); }
function conf(cv) {
  if (!S || S.ph !== 'conf') return; S.ph = 'fb';
  var c = S.c, q = c.q, ok = S.ok, wrong = S.opts[S.j], rq = !!S.q[S.i].rq;
  if (!rq) {
    rev(c, ok, cv, S.ms, !ok && cv === 2);
    F.cal[cv][0]++; if (ok) F.cal[cv][1]++;
    S.kills.forEach(function (k) { F.el[0]++; if (k === S.ci) F.el[1]++; });
  }
  var nb = [];
  if (!ok && !rq) {
    var pk = F.pk[c.k] = F.pk[c.k] || {}; pk[wrong] = (pk[wrong] || 0) + 1;
    nb = neighbours(c, wrong);
    if (!S.o.noRetry) { S.q.splice(Math.min(S.i + 4, S.q.length), 0, { k: c.k, rq: 1 }); nb.forEach(function (x) { S.q.splice(Math.min(S.i + 6, S.q.length), 0, { k: x.k, rq: 1 }); }); }
  }
  if (!rq) S.log.push({ k: c.k, ok: ok, cv: cv });
  save();
  A.querySelectorAll('#opts .opt').forEach(function (e, k) { e.classList.remove('sel'); if (k === S.ci) e.classList.add('ok'); else if (k === S.j) e.classList.add('no'); });
  var h = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Right.' : 'Not quite.') + '</b> ' + esc(q.why || '') + '</div>';
  var why = S.opts.map(function (t, k) {
    if (k === S.ci) return ''; var n = neighbours(c, t)[0];
    return '<div class="mut">✗ <b>' + esc(t) + '</b>' + (n ? ' is the answer to: ' + esc(n.q.q.slice(0, 120)) : '') + '</div>';
  }).join('');
  h += '<div class="pat"><b>Why not the others</b>' + why + '</div>';
  if (!ok && cv === 2) h += '<div class="pat">⚡ Sure and wrong: a misconception. It joins the killer list.</div>';
  if (ok && cv === 0) h += '<div class="pat">🎲 Lucky guess, so it returns soon.</div>';
  if (nb.length) h += '<div class="pat">⇄ Your wrong pick belongs to another question; it comes back in a few cards so you learn the pair together.</div>';
  document.getElementById('ff').innerHTML = h + B(S.i + 1 >= S.q.length ? 'Finish' : 'Next', 'next');
  var tk = S.tk; if (ok && cv !== 0) setTimeout(function () { if (S && S.tk === tk && S.ph === 'fb') next(); }, 1100);
}
function next() { if (!S || S.ph !== 'fb') return; S.i++; if (S.i >= S.q.length) return done(); ask(); }
function done() {
  var f = S.log, n = f.length, r = f.filter(function (x) { return x.ok; }).length;
  if (S.o.mission) { var t = today(); if (F.days.indexOf(t) < 0) F.days.push(t); save(); }
  mark(S.o.task);
  A.innerHTML = '<div class="hd"><h1 class="hero">' + r + ' / ' + n + '</h1><p class="mut">' + esc(S.title) + ' · ' + pct(r / Math.max(n, 1)) + '% · lucky guesses ' + f.filter(function (x) { return x.ok && x.cv === 0; }).length + ' · confident errors ' + f.filter(function (x) { return !x.ok && x.cv === 2; }).length + '</p><div class="go">' + B('Final Arena', 'home') + '</div></div>';
  S = null;
}

/* ---------- 50-question final simulator ---------- */
function mockStart() {
  var bc = byCourse(), ids = sh(Object.keys(bc)), n = 50, used = {};
  F.used.forEach(function (k) { used[k] = 1; });
  var lists = ids.map(function (id) { return sh(bc[id]).sort(function (a, b) { return (used[a.k] ? 1 : 0) - (used[b.k] ? 1 : 0); }); }), pick_ = [], r = 0;
  while (pick_.length < n && lists.some(function (l) { return l[r]; })) { lists.forEach(function (l) { if (l[r] && pick_.length < n) pick_.push(l[r]); }); r++; }
  pick_ = sh(pick_);
  if (pick_.length < 5) { alert('Not enough questions yet.'); return; }
  M = { l: pick_, o: pick_.map(function (c) { return sh([c.q.a].concat(c.q.w.slice(0, 2))); }), a: pick_.map(function () { return -1; }), f: pick_.map(function () { return 0; }), t: pick_.map(function () { return 0; }), ch: pick_.map(function () { return 0; }), first: pick_.map(function () { return -1; }), i: 0, end: Date.now() + F.mt * 60000, t0: Date.now() };
  F.used = F.used.concat(pick_.map(function (c) { return c.k; })).slice(-400); save();
  document.body.classList.add('exam'); H.scr('exam'); clearInterval(MT); MT = setInterval(mTick, 1000); mDraw();
}
function mTick() { if (!M) { clearInterval(MT); return; } var left = Math.ceil((M.end - Date.now()) / 1000), e = document.getElementById('xt'); if (e) { e.textContent = Math.floor(left / 60) + ':' + pad(Math.max(left, 0) % 60); e.parentNode.classList.toggle('low', left <= 300); } if (left <= 0) mDone(); }
function mLap() { M.t[M.i] += Date.now() - M.t0; M.t0 = Date.now(); }
function mDraw() {
  var x = M, i = x.i, c = x.l[i], n = x.l.length, ans = x.a.filter(function (v) { return v >= 0; }).length;
  A.innerHTML = '<header class="xh"><div class="xr"><div class="xl"><button class="xbtn" data-fx="mleave">‹ Leave</button></div><div class="xc"><b>Final mock</b><span>Question ' + (i + 1) + ' of ' + n + '</span></div><div class="xr2"><button class="xbtn' + (x.f[i] ? ' on' : '') + '" data-fx="mflag">⚑ ' + (x.f[i] ? 'Unsure' : 'Flag unsure') + '</button><button class="xbtn w" data-fx="mend">Finish</button></div></div><div class="xt">Time remaining: <span id="xt"></span></div></header>' +
    '<div class="xwrap"><main class="xcard"><div class="xcat">' + esc(c.title) + '</div><h2 class="xq">' + esc(c.q.q) + '</h2>' +
    x.o[i].map(function (t, j) { return '<button class="xo' + (x.a[i] === j ? ' sel' : '') + '" data-fx="msel" data-j="' + j + '"><i>' + String.fromCharCode(65 + j) + '</i><span>' + esc(t) + '</span></button>'; }).join('') +
    '<div class="xnav"><button class="xpv" data-fx="mgo" data-k="' + (i - 1) + '"' + (i ? '' : ' disabled') + '>Previous</button>' + (i === n - 1 ? '<button class="xnx" data-fx="mend">Finish</button>' : '<button class="xnx" data-fx="mgo" data-k="' + (i + 1) + '">Next</button>') + '</div></main>' +
    '<aside class="xcard xmap"><h3>Exam Map</h3><div class="xs">' + ans + ' answered · ' + (n - ans) + ' left</div><div class="xgrid">' + x.l.map(function (_, k) { return '<button class="xm' + (x.f[k] ? ' fg' : x.a[k] >= 0 ? ' a' : '') + (k === i ? ' cur' : '') + '" data-fx="mgo" data-k="' + k + '">' + (k + 1) + '</button>'; }).join('') + '</div></aside></div>';
  mTick();
}
function mGo(k) { if (!M || k < 0 || k >= M.l.length) return; mLap(); M.i = k; mDraw(); window.scrollTo(0, 0); }
function mSel(j) { if (!M) return; var i = M.i; if (M.first[i] < 0) M.first[i] = j; else if (M.a[i] >= 0 && M.a[i] !== j) M.ch[i]++; M.a[i] = M.a[i] === j ? -1 : j; mDraw(); }
function mDone() {
  var x = M; if (!x) return; mLap(); clearInterval(MT); MT = null; M = null; document.body.classList.remove('exam');
  var r = 0, by = {}, lucky = 0, conf_ = 0, lost = 0, miss = [], un = 0, tt = 0;
  x.l.forEach(function (c, k) {
    var b = by[c.p] = by[c.p] || { t: c.title, n: 0, r: 0 }; b.n++; tt += x.t[k];
    if (x.a[k] < 0) { un++; rev(c, false, null, 0, false); miss.push({ c: c, pk: null, k: k }); return; }
    var pickT = x.o[k][x.a[k]], ok = pickT === c.q.a; if (ok) { r++; b.r++; }
    if (ok && x.f[k]) lucky++; if (!ok && !x.f[k]) conf_++;
    if (!ok && x.o[k][x.first[k]] === c.q.a) lost++;
    rev(c, ok, ok ? (x.f[k] ? 0 : 2) : (x.f[k] ? 0 : 2), x.t[k], !ok && !x.f[k]);
    F.cal[x.f[k] ? 0 : 2][0]++; if (ok) F.cal[x.f[k] ? 0 : 2][1]++;
    if (!ok) { var pk = F.pk[c.k] = F.pk[c.k] || {}; pk[pickT] = (pk[pickT] || 0) + 1; miss.push({ c: c, pk: pickT, k: k }); }
  });
  F.hist.push({ d: today(), s: r, n: x.l.length }); mark('mock'); save();
  var h = '<div class="hd"><div class="eyebrow">Final mock result</div><h1 class="hero">' + r + ' / ' + x.l.length + '</h1><p class="mut">' + pct(r / x.l.length) + '% · avg ' + Math.round(tt / 1000 / x.l.length) + ' s/question · unanswered ' + un + '</p>' +
    '<div class="pat">⚡ Confident errors (unflagged but wrong): <b>' + conf_ + '</b>. Real misconceptions: top priority.</div><div class="pat">🎲 Lucky (correct but flagged unsure): <b>' + lucky + '</b>. Not yet knowledge.</div>' + (lost ? '<div class="pat">↩ You switched away from a correct first answer <b>' + lost + '</b> time(s). Change answers only with a concrete reason.</div>' : '') +
    '<h3 class="lh">By course</h3><div class="lst">' + Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return a.r / a.n - b.r / b.n; }).map(function (b) { return '<div class="card"><span><b>' + esc(b.t) + '</b></span><span class="tag ' + (b.r === b.n ? 'ok' : '') + '">' + b.r + '/' + b.n + '</span></div>'; }).join('') + '</div>' +
    '<h3 class="lh">Missed (' + miss.length + ')</h3>' + miss.map(function (m) {
      var nb = m.pk ? neighbours(m.c, m.pk)[0] : null;
      return '<div class="fb no"><b>' + esc(m.c.q.q) + '</b><div class="mut">You: ' + esc(m.pk || 'no answer') + '</div><div class="mut">Correct: <b>' + esc(m.c.q.a) + '</b></div>' + (m.c.q.why ? '<div class="mut">' + esc(m.c.q.why) + '</div>' : '') + (nb ? '<div class="mut">⇄ Your pick answers: ' + esc(nb.q.q.slice(0, 120)) + '</div>' : '') + '</div>';
    }).join('') + '<div class="go">' + B('Drill my misses', 'drillmiss', { k: miss.map(function (m) { return m.c.k; }).join(',') }) + B('Final Arena', 'home', {}, 'g') + '</div></div>';
  A.innerHTML = h; window.scrollTo(0, 0);
}

/* ---------- drills ---------- */
function pairsIds() {
  var ids = [], seen = {};
  Object.keys(F.pk).forEach(function (k) {
    var c = CM[k]; if (!c) return;
    Object.keys(F.pk[k]).forEach(function (w) { neighbours(c, w).forEach(function (n) { [c.k, n.k].forEach(function (x) { if (!seen[x]) { seen[x] = 1; ids.push(x); } }); }); });
  });
  return ids;
}
var FX = {
  task: function (d) {
    var T = tasks().filter(function (t) { return t.id === d.id; })[0]; if (!T) return open(); var now = Date.now(), o = { task: d.id };
    if (d.id === 'mis') { o.mission = 1; run('Mission', missionIds(T.n, phase()), o); }
    else if (d.id === 'kill') run('Killer list', sh(POOL.filter(isKiller).map(function (c) { return c.k; })).slice(0, T.n), o);
    else if (d.id === 'pairs') run('Contrast pairs', pairsIds().slice(0, T.n), o);
    else if (d.id === 'old') run('Old-course sweep', POOL.filter(function (c) { return c.p === d.c && st(c); }).sort(function (a, b) { return retr(a, now) - retr(b, now); }).slice(0, T.n).map(function (c) { return c.k; }), o);
    else mockStart();
  },
  scope: function (d) { F.sc[d.id] = F.sc[d.id] === 0 ? 1 : 0; save(); open(); },
  cur: function (d) { F.cur = F.cur === d.id ? '' : d.id; save(); open(); },
  home: open, mis: function () { var ph = phase(); run('Mission', missionIds(Math.max(10, Math.round(F.min * 60 / 32)), ph), { mission: 1 }); },
  mock: mockStart, kill: function () { run('Killer list', sh(POOL.filter(isKiller).map(function (c) { return c.k; })).slice(0, 40)); },
  pairs: function () { var l = pairsIds(); if (!l.length) { alert('No contrast pairs yet. They appear when you pick a wrong option that is the answer to another question.'); return; } run('Contrast pairs', l.slice(0, 40)); },
  weak: function () { var now = Date.now(); run('Weakest 25', weave(POOL.filter(st).sort(function (a, b) { return retr(a, now) - retr(b, now); }).slice(0, 25)).map(function (c) { return c.k; })); },
  course: function (d) { var now = Date.now(); run('Course drill', POOL.filter(function (c) { return c.p === d.id; }).sort(function (a, b) { return (st(a) ? retr(a, now) : -1) - (st(b) ? retr(b, now) : -1); }).slice(0, 20).map(function (c) { return c.k; })); },
  drillmiss: function (d) { run('Mock misses', d.k.split(',')); },
  min: function (d) { F.min = +d.m; save(); open(); }, mt: function (d) { F.mt = +d.m; save(); open(); },
  pick: function (d) { pick(+d.j); }, conf: function (d) { conf(+d.c); }, next: next, quit: function () { S = null; open(); },
  msel: function (d) { mSel(+d.j); }, mgo: function (d) { mGo(+d.k); }, mflag: function () { M.f[M.i] = M.f[M.i] ? 0 : 1; mDraw(); }, mend: function () { if (confirm('Finish the exam now?')) mDone(); }, mleave: function () { if (confirm('Leave? Answers will be lost.')) { M = null; clearInterval(MT); document.body.classList.remove('exam'); open(); } }
};
document.addEventListener('click', function (e) {
  var t = e.target.closest ? e.target.closest('[data-fx]') : null; if (!t || t.disabled) return;
  var a = t.dataset.fx;
  if (a === 'kill' && t.dataset.j != null) { e.preventDefault(); kill(+t.dataset.j); return; }
  if (FX[a]) { e.preventDefault(); FX[a](t.dataset, t); }
});
document.addEventListener('change', function (e) { var t = e.target; if (t && t.dataset && t.dataset.fxchg === 'ex' && /^\d{4}-\d{2}-\d{2}$/.test(t.value)) { F.ex = t.value; save(); open(); } });
document.addEventListener('keydown', function (e) {
  if (!S || e.ctrlKey || e.metaKey || e.altKey) return; var tg = e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA') return;
  if (S.ph === 'ans' && /^[1-3]$/.test(e.key)) pick(+e.key - 1); else if (S.ph === 'conf' && /^[1-3]$/.test(e.key)) conf(+e.key - 1); else if (S.ph === 'fb' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); next(); }
});
cfg();
SE.final = { arena: function () { cfg(); open(); }, halt: function () { S = null; M = null; clearInterval(MT); MT = null; } };
})();
