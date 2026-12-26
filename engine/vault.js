/* vault.js: the "Final" section. Everything taken so far, across courses: what has been forgotten,
   reread it, drill it, keep the rest alive. Uses the existing card states; final date and course
   scope live in se2:final, the same record final.js reads. */
(function () {
  'use strict';
  var SE = window.SE, H = SE.hub, SC = SE.sched, A = document.getElementById('app');
  var FORGOT = 0.85, FADING = 0.92, N = 20;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem('se2:final')) || {}; } catch (e) { return {}; } }
  function put(f) { try { localStorage.setItem('se2:final', JSON.stringify(f)); } catch (e) { alert('Could not save: browser storage is full or blocked. Back up your progress now.'); } }

  function data() {
    var sc = load().sc || {}, now = Date.now(), all = SE.precision.items(true);
    var items = all.filter(function (x) { return sc[x.course] !== 0; });
    var d = { now: now, sc: sc, all: all, items: items, forgot: [], fading: [], holding: [], untested: [], mean: 0, groups: [] };
    var groups = {};
    items.forEach(function (x) {
      var s = x.state;
      if (!s || !s.n) { x.r = 0; d.untested.push(x); return; }
      x.r = SC.retrAt(s, now); d.mean += x.r;
      if (x.r < FORGOT || (s.k === 0 && s.l > 0)) {
        d.forgot.push(x);
        var key = x.course + '|' + (x.q.s || ''), g = groups[key] || (groups[key] = { key: key, title: x.lesson.t || 'General', course: x.title, n: 0 });
        g.n++;
      } else (x.r < FADING ? d.fading : d.holding).push(x);
    });
    var seen = items.length - d.untested.length;
    d.mean = seen ? d.mean / seen : 0;
    d.groups = Object.keys(groups).map(function (k) { return groups[k]; }).sort(function (a, b) { return b.n - a.n; });
    return d;
  }
  /* weakest first, then spread so one lesson does not run in a block */
  function keys(list, n) {
    var picked = list.slice().sort(function (a, b) { return a.r - b.r; }).slice(0, n);
    return SC.interleave(picked.map(function (x) { return { id: x.key, s: x.course + '|' + x.q.s }; })).map(function (x) { return x.id; });
  }
  /* untested: take turns between courses */
  function sample(list, n) {
    var by = {}, out = [];
    list.forEach(function (x) { (by[x.course] = by[x.course] || []).push(x.key); });
    var ids = Object.keys(by);
    ids.forEach(function (id) { by[id].sort(function () { return Math.random() - 0.5; }); });
    for (var i = 0; out.length < n && ids.some(function (id) { return by[id][i]; }); i++)
      ids.forEach(function (id) { if (by[id][i] && out.length < n) out.push(by[id][i]); });
    return out;
  }
  function btn(label, act, key, cls) { return '<button class="' + (cls || 'ins-primary') + '" data-fv="' + act + '" data-key="' + esc(key || '') + '">' + esc(label) + '</button>'; }
  function show(html) { H.halt(); H.scr('vault'); A.innerHTML = '<main class="ins-wrap">' + html + '</main>'; window.scrollTo(0, 0); }

  function open() {
    var d = data(), ex = load().ex || '', packs = H.packs();
    var when = '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(ex)) { var a = ex.split('-'), left = Math.ceil((new Date(+a[0], +a[1] - 1, +a[2], 8) - Date.now()) / 864e5); if (left > 0) when = ' · ' + left + ' days left'; }
    var head = '<div class="ins-kicker" style="display:flex;justify-content:space-between;align-items:center">Final exam' + when +
      '<button data-fv="set" aria-label="Final settings" title="Set final date" style="background:none;border:0;color:inherit;font-size:22px;min-width:44px;min-height:44px;cursor:pointer">⚙</button></div><h1>Everything so far</h1>' +
      '<p class="ins-sub">' + d.forgot.length + ' forgotten · ' + d.fading.length + ' fading · ' + d.holding.length + ' holding · ' + d.untested.length + ' never tested' +
      (d.items.length > d.untested.length ? ' · about ' + Math.round(d.mean * 100) + '% estimated recall on tested questions' : '') + '</p>' +
      '';
    var acts = (d.forgot.length ? btn('Rescue forgotten (' + Math.min(N, d.forgot.length) + ')', 'forgot') : '') +
      (d.fading.length + d.holding.length ? btn('Keep alive (' + Math.min(N, d.fading.length + d.holding.length) + ')', 'keep') : '') +
      (d.untested.length ? btn('Test untested (' + Math.min(N, d.untested.length) + ')', 'fresh') : '') +
      (SE.final && SE.final.arena ? btn('Daily tasks and 50-question mock', 'mock') : '');
    var list = d.groups.slice(0, 15).map(function (g) {
      return '<button class="ins-item" data-fv="read" data-key="' + esc(g.key) + '"><span class="ins-num">' + g.n + '</span><span class="ins-itemtext"><b>' +
        esc(g.title) + '</b><em>' + esc(g.course) + '</em></span><i aria-hidden="true">›</i></button>';
    }).join('');
    var courses = Object.keys(packs).map(function (id) {
      var on = d.sc[id] !== 0;
      return '<label style="display:block;padding:6px 0"><input type="checkbox" data-fvchg="sc" data-id="' + esc(id) + '"' + (on ? ' checked' : '') + '> ' + esc(packs[id].title) + '</label>';
    }).join('');
    show(head + '<div class="chips">' + acts + '</div>' +
      '<div class="ins-heading"><h2>Reread what slipped</h2><span>' + d.groups.length + ' lessons</span></div>' +
      (list ? '<div class="ins-list">' + list + '</div>' : '<p class="ins-sub">Nothing tested has slipped. Test untested questions or keep alive.</p>') +
      '<div class="ins-heading"><h2>Courses taken</h2></div><p class="ins-sub">Untick courses you have not studied yet. This also sets what Focus sessions draw from.</p>' + courses);
  }
  function settings() {
    var n = new Date(), today = n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
    show(btn('← Final', 'open', '', 'ins-back') + '<h1>Final settings</h1>' +
      '<label class="fl">Final exam date <input type="date" id="fvdate" min="' + today + '" value="' + esc(load().ex || '') + '"></label>' +
      '<p class="ins-sub" id="fvmsg" role="status"></p>' + btn('Save', 'save'));
  }
  function saveDate() {
    var i = document.getElementById('fvdate'), v = i.value;
    var a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v), bad = i.validity.badInput || (v && (!a || new Date(+a[1], +a[2] - 1, +a[3], 23) < new Date()));
    if (bad) { document.getElementById('fvmsg').textContent = 'Enter a full date from today onwards.'; return; }
    var f = load(); f.ex = v; put(f); open();
  }
  function read(key) {
    var d = data(), mine = d.items.filter(function (x) { return x.course + '|' + (x.q.s || '') === key; });
    if (!mine.length) return open();
    var l = mine[0].lesson;
    var teach = (l.teach || []).map(function (t) { return '<p>' + esc(String(t).replace(/^(##|>|[-•])\s*/, '')) + '</p>'; }).join('');
    var facts = (l.facts || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('');
    var notes = mine.filter(function (x) { return (x.progress.mn || {})[x.q.id]; }).map(function (x) {
      return '<p><b>' + esc(x.q.q) + '</b><br>' + esc(x.progress.mn[x.q.id]) + '</p>'; }).join('');
    show(btn('← Final', 'open', '', 'ins-back') + '<div class="ins-kicker">' + esc(mine[0].title) + '</div><h1>' + esc(l.t || 'General') + '</h1>' +
      (l.key ? '<section class="ins-note"><div class="ins-kicker">Core idea</div><p>' + esc(l.key) + '</p></section>' : '') +
      (notes ? '<section class="ins-note"><div class="ins-kicker">My edited explanations</div>' + notes + '</section>' : '') +
      '<section class="ins-reading">' + teach + (facts ? '<h2>Key facts</h2><ul>' + facts + '</ul>' : '') + '</section>' +
      btn('Now recall it', 'lesson', key));
  }
  function run(list, title) { if (list.length) SE.precision.launch(list, title, 'vault'); }

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-fv]'); if (!t) return;
    e.preventDefault();
    var a = t.dataset.fv, k = t.dataset.key, d;
    if (a === 'open') return open();
    if (a === 'set') return settings();
    if (a === 'save') return saveDate();
    if (a === 'read') return read(k);
    if (a === 'mock') return SE.final.arena();
    d = data();
    if (a === 'forgot') run(keys(d.forgot, N), 'Rescue forgotten');
    else if (a === 'keep') run(keys(d.fading.concat(d.holding), N), 'Keep alive');
    else if (a === 'fresh') run(sample(d.untested, N), 'First test');
    else if (a === 'lesson') run(keys(d.items.filter(function (x) { return x.course + '|' + (x.q.s || '') === k; }), 10), 'Recall the lesson');
  });
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || !t.dataset || !t.dataset.fvchg) return;
    var f = load();
    { f.sc = f.sc || {}; if (t.checked) delete f.sc[t.dataset.id]; else f.sc[t.dataset.id] = 0; }
    put(f); open();
  });

  var side = document.querySelector('#tabs [data-t="lessons"]');
  if (side) side.insertAdjacentHTML('afterend', '<button data-fv="open" data-t="vault"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 21V4h11l-2 4 2 4H5"/></svg><em>Final</em></button>');
  var more = document.querySelector('#mobile-nav [data-mtab="more"]');
  if (more) more.insertAdjacentHTML('beforebegin', '<button data-fv="open" data-mtab="vault"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 21V4h11l-2 4 2 4H5"/></svg><span>Final</span></button>');
  SE.vault = { open: open };
})();
