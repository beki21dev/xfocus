/* ===================================================================
   sched.js: the memory model. Pure functions, no DOM, no storage.
   Everything here is unit-tested in tests/test.js.

   Card state c = {
     s  stability: days until recall probability falls to 90%
     d  difficulty 1..10 (rises with misses, falls with easy hits)
     last, due   timestamps (ms)
     n  reviews, l lapses, k current correct streak
     hc high-confidence errors ("sure but wrong")
   }
   Principles (see AUTHORING.md for sources):
   - Retrieval beats re-reading, so every card is a question.
   - Spacing: intervals expand with stability; reviews that happen when
     recall is weaker (lower R) earn bigger stability gains.
   - Difficulty is per card: hard cards come back sooner and grow slower.
   - Deadline-aware: with an exam date, intervals are capped to a fraction
     of the time left so the last reviews land just before the exam.
   - Confidence + speed refine the grade, so lucky guesses and slow
     recalls are not scheduled like fluent knowledge.
   =================================================================== */
(function (root) {
  'use strict';
  var DAY = 864e5;
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };

  /* probability of recall at time t (exponential forgetting, R = 0.9 at t = s days) */
  function retrAt(c, t) {
    if (!c || !c.n || !c.s) return 0;
    var days = Math.max(0, (t - c.last) / DAY);
    return Math.pow(0.9, days / c.s);
  }

  /* grade: 0 missed, 1 shaky, 2 good, 3 easy.
     conf: 0 guess, 1 think so, 2 sure, or null when confidence is off. ms: answer time. */
  function grade(ok, conf, ms) {
    if (!ok) return 0;
    if (conf === 0) return 1;                       // a lucky guess is not knowledge
    if (ms > 14000) return 1;                       // very slow = shaky
    if ((conf === 2 || conf == null) && ms < 3500) return 3;
    return 2;
  }

  var FIRST = [ // [stability, difficulty] after the first-ever review, by grade
    [0.25, 6], [1, 5.3], [2, 4.8], [4, 4.2]
  ];
  var MULT = [0, 0.7, 1, 1.4];

  /* interval in days for stability s, with optional exam deadline */
  function interval(s, now, exam, retention) {
    var r = clamp(retention || 0.9, 0.7, 0.97);
    var I = s * Math.log(r) / Math.log(0.9);
    if (exam && exam > now) {
      var left = (exam - now) / DAY;
      I = Math.min(I, Math.max(left > 2 ? 1 : 0.5, 0.25 * left));
    }
    return Math.max(I, 0.1);
  }

  /* returns the new card state after one scheduled review */
  function review(c, g, now, o) {
    o = o || {};
    var x = c ? Object.assign({}, c) : { s: 0, d: 5, last: 0, due: 0, n: 0, l: 0, k: 0, hc: 0 };
    var R = x.n ? retrAt(x, now) : 0;
    var sure = !!o.sure && g === 0;
    if (!x.n) {
      x.s = FIRST[g][0]; x.d = FIRST[g][1];
    } else if (g === 0) {
      x.s = Math.max(0.2, x.s * 0.25 * (sure ? 0.7 : 1));
      x.d = clamp(x.d + 1, 1, 10);
    } else {
      var ease = 1.4 + 1.6 * (10 - x.d) / 9;                       // d=1 -> 3.0, d=10 -> 1.4
      var spacing = clamp(0.5 + 2.5 * (1 - R), 0.3, 2);            // harder retrieval, bigger gain
      var gm = MULT[g] * (R > 0.97 ? 0.5 : 1);                     // reviewing too early earns little
      var damp = Math.pow(Math.max(x.s, 1), -0.15);                 // growth slows as memories stabilise
      x.s = Math.max(x.s * 1.1, x.s * (1 + (ease - 1) * gm * spacing * damp));
      x.d = clamp(x.d + (g === 1 ? 0.3 : g === 2 ? -0.1 : -0.4), 1, 10);
    }
    x.s = Math.min(x.s, 365);
    x.n++;
    x.last = now;
    if (g === 0) { x.l++; x.k = 0; if (sure) x.hc++; } else x.k++;
    x.due = now + interval(x.s, now, o.exam, o.retention) * DAY;
    return x;
  }

  function isLeech(c) { return !!c && c.l >= 4 && c.k < 2; }
  function isMastered(c, now) { return !!c && c.k >= 2 && c.s >= 5 && retrAt(c, now) >= 0.8; }

  /* ---------- deadline-aware new-card budget ---------- */
  function newBudget(unseen, daysLeft, base) {
    base = base || 8;
    if (daysLeft == null) return Math.min(unseen, base);
    if (daysLeft <= 1) return 0;                                   // cram: review only
    return clamp(Math.ceil(unseen / Math.max(1, daysLeft * 0.6)), 0, Math.min(unseen, 40));
  }

  /* ---------- interleaving ----------
     Greedy: take the best-ranked card whose lesson differs from the last two picked,
     looking only at a small window so priority order is mostly preserved. */
  function interleave(items, win) {
    win = win || 8;
    var rest = items.slice(), out = [];
    while (rest.length) {
      var l1 = out.length ? out[out.length - 1].s : null;
      var l2 = out.length > 1 ? out[out.length - 2].s : null;
      var pick = -1;
      for (var i = 0; i < Math.min(win, rest.length); i++) {
        if (rest[i].s !== l1 && rest[i].s !== l2) { pick = i; break; }
      }
      if (pick < 0) for (i = 0; i < Math.min(win, rest.length); i++) { if (rest[i].s !== l1) { pick = i; break; } }
      if (pick < 0) pick = 0;
      out.push(rest.splice(pick, 1)[0]);
    }
    return out;
  }

  /* ---------- session queue ----------
     cards: [{id, s (lesson id)}], in curriculum order.
     st: id -> card state.  o: {now, n, exam, readLessons (set of ids or null), focus} */
  function buildQueue(cards, st, o) {
    var now = o.now, n = o.n, exam = o.exam || 0;
    var daysLeft = exam && exam > now ? (exam - now) / DAY : null;
    var due = [], fresh = [];
    cards.forEach(function (c) {
      var s = st[c.id];
      if (o.focus && !o.focus(c, s)) return;
      if (!s) {
        if (!o.readLessons || o.readLessons[c.s]) fresh.push(c);
      } else if (s.due <= now || (daysLeft != null && daysLeft <= 1) || s.l > 0 && s.k === 0) {
        due.push({ id: c.id, s: c.s, r: retrAt(s, now) });
      }
    });
    due.sort(function (a, b) { return a.r - b.r; });
    var budget = o.noNew ? 0 : newBudget(fresh.length, daysLeft, o.baseNew);
    budget = Math.min(budget, Math.max(0, n - Math.min(due.length, Math.ceil(n * 0.7))));
    var take = due.slice(0, n - budget);
    var newTake = fresh.slice(0, Math.min(budget, n - take.length)).map(function (c) { return { id: c.id, s: c.s, r: 0 }; });
    return { ids: interleave(take.concat(newTake)).map(function (x) { return x.id; }),
             due: due.length, fresh: fresh.length, newN: newTake.length };
  }

  /* ---------- readiness ----------
     Mean recall probability over all cards at time t (unseen = 0).
     Using t = exam date projects "if I stop today". */
  function readiness(cards, st, t) {
    if (!cards.length) return 0;
    var sum = 0;
    cards.forEach(function (c) { sum += retrAt(st[c.id], t); });
    return sum / cards.length;
  }

  /* cards due per day for the next `days` days (index 0 = today incl. overdue) */
  function forecast(cards, st, now, days) {
    var out = [], i;
    for (i = 0; i < days; i++) out.push(0);
    cards.forEach(function (c) {
      var s = st[c.id]; if (!s) return;
      var k = Math.floor((s.due - now) / DAY);
      if (s.due <= now) k = 0;
      if (k >= 0 && k < days) out[k]++;
    });
    return out;
  }

  var api = { DAY: DAY, retrAt: retrAt, grade: grade, review: review, interval: interval, isLeech: isLeech,
              isMastered: isMastered, newBudget: newBudget, interleave: interleave, buildQueue: buildQueue,
              readiness: readiness, forecast: forecast };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else { root.SE = root.SE || {}; root.SE.sched = api; }
})(typeof self !== 'undefined' ? self : this);
