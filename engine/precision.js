/* Focused study session. Uses the existing memory states and backup format. */
(function () {
  'use strict';
  var SE = window.SE, H = SE.hub, SC = SE.sched, AD = SE.adaptive;
  var A = document.getElementById('app'), session = null, ticker = null;
  var duration = 45;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  }); }
  function button(text, action, value, cls) {
    return '<button class="btn ' + (cls || '') + '" data-sa="' + action + '" data-v="' + esc(value) + '">' + esc(text) + '</button>';
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }
  function pool(all) {
    var packs = H.packs(), out = [], scope = {};
    try { scope = (JSON.parse(localStorage.getItem('se2:final')) || {}).sc || {}; } catch (e) {}
    Object.keys(packs).forEach(function (id) {
      if (!all && scope[id] === 0) return;
      var p = H.prog(id), pack = packs[id], lessons = {};
      (pack.lessons || []).forEach(function (l) { lessons[l.id] = l; });
      (pack.questions || []).concat(p.cq || []).forEach(function (q) {
        if (q.t !== 'mcq' || !q.a || !Array.isArray(q.w) || q.w.length < 2) return;
        var key = id + '|' + q.id, lesson = lessons[q.s] || {};
        if (p.ed && p.ed[lesson.id]) lesson = Object.assign({}, lesson, p.ed[lesson.id]);
        out.push({ key: key, course: id, title: pack.title, q: q, lesson: lesson,
          type: q.t, state: p.c[q.id], evidence: (p.smart || {})[q.id],
          read: !!(p.rd && p.rd[lesson.id]), progress: p });
      });
    });
    return out;
  }
  function stop() { clearInterval(ticker); ticker = null; session = null; document.body.classList.remove('sa-active'); }
  function shell(html) {
    H.scr('smart'); A.innerHTML = '<div class="sa-wrap">' + html + '</div>';
    window.scrollTo(0, 0);
  }
  function landing() {
    stop(); H.halt();
    var items = pool(), now = Date.now();
    var due = items.filter(function (x) { return x.state && x.state.due <= now; }).length;
    var fresh = items.filter(function (x) { return !x.state || !x.state.n; }).length;
    var weak = items.filter(function (x) { return x.state && (x.state.hc || x.state.l >= 2) && x.state.k < 3; }).length;
    shell('<div class="sa-kicker">Study Arena · Focused learning</div><h1 class="hero">Precision session</h1>' +
      '<p class="sa-lead">Spend your study time on the concepts most likely to benefit from another attempt.</p>' +
      '<div class="sa-stats"><div><b>' + due + '</b><small>Due reviews</small></div><div><b>' + weak +
      '</b><small>Persistent errors</small></div><div><b>' + fresh + '</b><small>New questions</small></div></div>' +
      '<section class="sa-panel"><h3>Time available</h3><div class="chips">' +
      [15, 30, 45].map(function (m) { return button(m + ' min', 'duration', m, duration === m ? '' : 'g'); }).join(' ') +
      '</div><p class="mut">Recall first, then check your answer. Missed questions return after a gap. New concepts include a short primer.</p>' +
      '<div class="go">' + button('Start ' + duration + '-minute session', 'start', '') + '</div></section>' +
      '<section class="sa-panel"><h3>How the session adapts</h3><p>Reviews are ranked by estimated recall, overdue time and recorded mistakes. Courses are mixed when possible. Your answers update the existing review schedule.</p>' +
      '<p class="mut">The time limit is a study budget. Recall ratings are self-reported and predictions remain estimates.</p></section>');
  }
  function batch() {
    var s = session, items = pool();
    var entries = AD.plan(items, Math.max(2, Math.ceil(s.left / 60000)), Date.now(), SC.retrAt, Array.from(s.used));
    s.queue = entries.map(function (e) { return { item: e.item, reason: e.reason, retry: false }; });
    s.index = 0;
    if (!s.queue.length) return finish();
    present();
  }
  function start(quick) {
    H.halt(); stop();
    document.body.classList.add('sa-active');
    session = { quick: quick === true, left: duration * 60000, last: Date.now(), paused: document.hidden,
      used: new Set(), primed: new Set(), log: [], phase: '', queue: [], index: 0 };
    ticker = setInterval(tick, 500);
    batch();
  }
  function tick() {
    if (!session) return;
    var s = session, now = Date.now();
    if (!s.paused && !document.hidden) s.left = Math.max(0, s.left - Math.max(0, now - s.last));
    if (s.curated && !s.paused && !document.hidden) s.elapsed += Math.max(0, now - s.last);
    s.last = now;
    var clock = document.getElementById('sa-clock');
    if (clock) clock.textContent = time(s.left);
    if (!s.left && s.phase !== 'feedback' && !s.curated) finish();
  }
  function time(ms) {
    var sec = Math.ceil(ms / 1000);
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }
  function bar(label) {
    var s = session;
    if (s.curated) return '<div class="sa-bar"><span>' + esc(label) + '</span><b>' +
      (s.index + 1) + ' / ' + s.queue.length + '</b>' + button('End', 'end', '', 'g s') + '</div>';
    return '<div class="sa-bar"><span>' + esc(label) + '</span><b id="sa-clock">' + time(s.left) + '</b>' +
      button(s.paused ? 'Resume' : 'Pause', 'pause', '', 'g s') + button('End', 'end', '', 'g s') + '</div>';
  }
  function current() { return session && session.queue[session.index]; }
  function present() {
    var s = session, e = current();
    if (!s || !e) return finish();
    var it = e.item, l = it.lesson, lk = it.course + '|' + (l.id || '');
    s.phase = 'recall'; s.started = s.left;
    if (e.reason === 'New concept' && !s.primed.has(lk) && l.key && !it.read) {
      s.phase = 'primer'; s.primed.add(lk);
      shell(bar('Concept primer') + '<div class="sa-kicker">' + esc(it.title) + '</div><h2>' + esc(l.t) +
        '</h2><section class="sa-panel"><b>Core idea</b><p>' + esc(l.key) + '</p>' +
        (l.facts || []).slice(0, 3).map(function (f) { return '<p class="mut">• ' + esc(f) + '</p>'; }).join('') +
        '</section><div class="go">' + button('Hide primer and recall', 'recall', '') + '</div>');
      return;
    }
    recall();
  }
  function recall() {
    var s = session, e = current(); if (!s || !e) return;
    s.phase = 'recall'; s.started = s.curated ? s.elapsed : s.left;
    if (s.quick) return options();
    shell(bar('Recall · ' + (s.log.length + 1)) + '<div class="sa-kicker">' + esc(e.item.title) + ' · ' +
      esc(e.reason) + '</div><h2>' + esc(e.item.q.q) + '</h2>' +
      '<p class="mut">Try answering from memory before viewing the options. Say it aloud or write a brief answer.</p>' +
      '<textarea class="sa-notes" id="sa-response" rows="3" placeholder="Optional recall notes, kept only on this screen"></textarea>' +
      '<div class="go">' + button('Check with options', 'options', '') + '</div>');
  }
  function options() {
    var s = session, e = current(); if (!s || s.phase !== 'recall') return;
    s.phase = 'options'; s.opts = shuffle([e.item.q.a].concat(e.item.q.w.slice(0, 2)));
    shell(bar('Choose an answer') + '<div class="sa-kicker">' + esc(e.reason) +
      (e.item.q.src === 'exam' ? ' · Past paper' : '') + '</div><h2>' + esc(e.item.q.q) +
      '</h2>' + (s.quick ? '<p class="mut">Think of the answer, then tap a choice.</p>' : '') +
      '<div class="sa-options">' + s.opts.map(function (o, i) {
        return '<button class="opt" data-sa="pick" data-v="' + i + '"><i class="ol">' +
          String.fromCharCode(65 + i) + '</i><span>' + esc(o) + '</span></button>';
      }).join('') + '</div>');
  }
  function pick(i) {
    var s = session; if (!s || s.phase !== 'options' || !s.opts[i]) return;
    s.pick = i; s.phase = 'confidence';
    if (s.quick) return rate(null);
    shell(bar('Confidence') + '<h2>How well did you recall it?</h2><p class="mut">Rate your answer before seeing the result.</p>' +
      '<div class="chips">' + button('Guessed', 'rate', 0, 'g') + button('Partly knew', 'rate', 1, 'g') +
      button('Recalled clearly', 'rate', 2, 'g') + '</div>');
  }
  function rate(c) {
    var s = session, e = current(); if (!s || s.phase !== 'confidence' || !e) return;
    var it = e.item, ok = s.opts[s.pick] === it.q.a, ms = Math.max(0, s.curated ? s.elapsed - s.started : s.started - s.left);
    s.phase = 'feedback';
    if (!e.retry) {
      var p = it.progress, grade = SC.grade(ok, c == null ? 1 : c, ms);
      p.c[it.q.id] = SC.review(p.c[it.q.id], grade, Date.now(), { sure: !ok && c === 2, exam: examFor(it) });
      p.smart = p.smart || {};
      p.smart[it.q.id] = AD.update(p.smart[it.q.id], ok, c === 2, ms);
      if (c == null && ok) p.smart[it.q.id].guesses = Math.max(0, p.smart[it.q.id].guesses - 1);
      H.save(it.course);
    }
    s.used.add(it.key); s.log.push({ ok: ok, confidence: c, retry: e.retry, course: it.title, concept: it.lesson.t || it.q.q });
    // A delayed retry is practice only and does not inflate the scheduled review.
    if (!ok && !e.retry && (s.curated || s.left > 180000) && s.queue.length - s.index >= 4) {
      s.queue.splice(Math.min(s.index + 4, s.queue.length), 0, { item: it, reason: 'Delayed retry', retry: true });
    }
    shell(bar(ok ? 'Correct' : 'Review the explanation') + '<div class="sa-kicker">' + esc(it.title) + '</div>' +
      '<h2>' + (ok ? 'Correct answer' : 'Let’s resolve this one') + '</h2><div class="fb ' + (ok ? 'ok' : 'no') +
      '"><b>' + esc(it.q.a) + '</b>' + '<p class="edit" data-note contenteditable="true" title="Tap to edit">' + esc((it.progress.mn || {})[it.q.id] || it.q.why || it.lesson.key || '') + '</p>' + '</div>' +
      (!ok ? '<p class="mut">Your answer · ' + esc(s.opts[s.pick]) + '</p>' : '') +
      '<div class="go">' + button('Continue', 'next', '') + '</div>');
  }
  document.addEventListener('input', function (ev) {
    var t = ev.target, e = session && current();
    if (!e || !t.hasAttribute || !t.hasAttribute('data-note')) return;
    var p = e.item.progress; p.mn = p.mn || {};
    var v = t.textContent.trim(), orig = e.item.q.why || e.item.lesson.key || '';
    if (v && v !== orig) p.mn[e.item.q.id] = v; else delete p.mn[e.item.q.id];
    H.save(e.item.course);
  });
  function next() {
    if (!session || session.phase !== 'feedback') return;
    if (!session.left && !session.curated) return finish();
    session.index++;
    if (current()) present(); else if (session.curated) finish(); else batch();
  }
  /* nearest future date of this course's exam and the final; past dates are ignored */
  function examFor(it) {
    var fin = '';
    try { fin = (JSON.parse(localStorage.getItem('se2:final')) || {}).ex || ''; } catch (e) {}
    var t = [it.progress.ex, fin].map(function (d) {
      var a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return a ? new Date(+a[1], +a[2] - 1, +a[3], 8).getTime() : 0;
    }).filter(function (x) { return x > Date.now(); });
    return t.length ? Math.min.apply(null, t) : 0;
  }
  function launch(keys, title, back) {
    var lookup = new Map(pool(true).map(function (x) { return [x.key, x]; }));
    var entries = keys.map(function (k) { return lookup.get(k); }).filter(Boolean);
    if (!entries.length) return;
    H.halt(); stop();
    duration = 15;
    document.body.classList.add('sa-active');
    session = { quick: true, curated: true, insights: !back, back: back, title: title, left: 15 * 60000, elapsed: 0,
      last: Date.now(), paused: document.hidden, used: new Set(), primed: new Set(), log: [],
      phase: '', index: 0, queue: entries.map(function (item) {
        return { item: item, reason: title, retry: false };
      }) };
    ticker = setInterval(tick, 500); present();
  }
  function finish() {
    if (!session) return landing();
    var s = session, first = s.log.filter(function (x) { return !x.retry; });
    var correct = first.filter(function (x) { return x.ok; }).length, misses = {};
    first.filter(function (x) { return !x.ok; }).forEach(function (x) {
      var k = x.course + ' · ' + x.concept; misses[k] = (misses[k] || 0) + 1;
    });
    var remaining = s.left, elapsed = s.curated ? s.elapsed : duration * 60000 - remaining; stop();
    shell('<div class="sa-kicker">Session summary</div><h1 class="hero">' + correct + ' / ' + first.length +
      ' first attempts</h1><div class="sa-stats"><div><b>' + time(elapsed) +
      '</b><small>Active time</small></div><div><b>' + s.log.filter(function (x) { return x.retry && x.ok; }).length +
      '</b><small>Retries recovered</small></div><div><b>' + first.filter(function (x) { return !x.ok && x.confidence === 2; }).length +
      '</b><small>Confident errors</small></div></div><section class="sa-panel"><h3>Concepts to revisit</h3>' +
      (Object.keys(misses).length ? Object.keys(misses).map(function (k) { return '<p>• ' + esc(k) + '</p>'; }).join('') :
        '<p class="mut">No first-attempt errors recorded in this session.</p>') +
      '<p class="mut">Scheduled reviews have been updated. A successful retry helps practice, and later recall provides stronger evidence of retention.</p></section>' +
      '<div class="go">' + (s.back === 'vault' ? button('Back to Final', 'vault', '') : s.insights ? button('Back to today', 'insights', '') : '<button class="btn" data-act="menu">Done</button>') + '</div>');
  }
  document.addEventListener('visibilitychange', function () {
    if (session) { session.last = Date.now(); }
  });
  document.addEventListener('click', function (event) {
    var target = event.target.closest && event.target.closest('[data-sa]');
    if (!target) {
      if (session && event.target.closest && event.target.closest('[data-act],[data-fx],[data-fv]')) stop();
      return;
    }
    event.preventDefault();
    var a = target.dataset.sa, v = target.dataset.v;
    if (session && session.paused && a !== 'pause' && a !== 'end') return;
    if (a === 'home') landing();
    else if (a === 'insights' && SE.insights) SE.insights.open();
    else if (a === 'vault' && SE.vault) SE.vault.open();
    else if (a === 'duration') { duration = +v; landing(); }
    else if (a === 'start') start();
    else if (a === 'quick30') { duration = 30; start(true); }
    else if (a === 'recall') recall();
    else if (a === 'options') options();
    else if (a === 'pick') pick(+v);
    else if (a === 'rate') rate(+v);
    else if (a === 'next') next();
    else if (a === 'end') finish();
    else if (a === 'pause' && session) {
      session.paused = !session.paused; session.last = Date.now();
      target.textContent = session.paused ? 'Resume' : 'Pause';
    }
  });
  SE.precision = { open: landing, items: pool, launch: launch };
})();
