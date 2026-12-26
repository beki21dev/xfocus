/* Pure planning functions shared by the focused session and its tests. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.SE = root.SE || {}; root.SE.adaptive = api; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var DAY = 86400000;
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function rank(item, now, recall) {
    var s = item.state, evidence = item.evidence || {}, n = evidence.n || 0;
    if (!s || !s.n) return { score: 35 + (item.read ? 7 : 0), reason: 'New concept' };
    var r = clamp(recall(s, now) || 0, 0, 1);
    var overdue = clamp((now - (s.due || now)) / DAY, 0, 7);
    var error = n ? (evidence.miss || 0) / n : 0;
    var confusion = n ? (evidence.sureWrong || 0) / n : 0;
    var score = (1 - r) * 65 + overdue * 2 + error * 16 + confusion * 22
      + (s.hc ? 8 : 0) + (s.due <= now ? 8 : 0);
    return { score: score, reason: confusion || s.hc ? 'Confident mistake' :
      s.due <= now ? 'Due for review' : 'Fading recall' };
  }
  function plan(items, minutes, now, recall, recent) {
    // Conservative capacity leaves time for feedback and deliberate recall.
    var capacity = Math.max(1, Math.floor(minutes * 60 / 75));
    var seen = new Set(recent || []), groups = {}, result = [];
    items.forEach(function (it) {
      if (it.type !== 'mcq' || !it.key || seen.has(it.key)) return;
      var r = rank(it, now, recall);
      var g = groups[it.course] = groups[it.course] || [];
      g.push({ item: it, score: r.score, reason: r.reason });
    });
    Object.keys(groups).forEach(function (k) {
      groups[k].sort(function (a, b) { return b.score - a.score || a.item.key.localeCompare(b.item.key); });
    });
    var fresh = 0, freshLimit = Math.max(1, Math.ceil(capacity * 0.35));
    while (result.length < capacity) {
      var candidates = Object.keys(groups).filter(function (k) { return groups[k].length; });
      if (!candidates.length) break;
      var last = result.length ? result[result.length - 1].item.course : '';
      var choices = candidates.map(function (k) {
        var g = groups[k], index = g.findIndex(function (x) {
          return fresh < freshLimit || x.reason !== 'New concept';
        });
        return { k: k, index: index, entry: g[index] };
      }).filter(function (x) { return x.index >= 0; });
      if (!choices.length) break;
      choices.sort(function (a, b) {
        return (b.entry.score - (b.k === last ? 7 : 0)) - (a.entry.score - (a.k === last ? 7 : 0));
      });
      var best = choices[0], entry = groups[best.k].splice(best.index, 1)[0];
      if (entry.reason === 'New concept') fresh++;
      result.push(entry);
    }
    return result;
  }
  function update(evidence, ok, confident, ms) {
    var e = Object.assign({ n: 0, miss: 0, sureWrong: 0, guesses: 0, ms: 0 }, evidence || {});
    e.n++; if (!ok) e.miss++; if (!ok && confident) e.sureWrong++;
    if (ok && !confident) e.guesses++;
    e.ms += clamp(Number(ms) || 0, 0, 600000);
    return e;
  }
  return { rank: rank, plan: plan, update: update };
});
