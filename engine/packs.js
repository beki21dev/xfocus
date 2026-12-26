/* ===================================================================
   packs.js: turns material into a validated "pack" and keeps progress
   safe when the material changes. Pure functions, node-testable.

   AUTHORING FORMAT (one directive per line, order matters):
     PACK id | Title            first line
     GROUP Module 3 · Name      sets the module label for lessons below
     LESSON id | Title         starts a lesson (a 3 to 6 minute chunk)
     KEY one-line takeaway
     TEACH paragraph            repeat; continue a paragraph with 2-space-indented lines
     FACT exam fact             repeat
     Q question text            multiple choice; then:
     = correct answer
     - wrong answer             1 to 3 of these (auto-filled from the lesson if you give none)
     ? why it is right          shown after answering
     @exam                      optional: this question was recalled from a past exam
     #id custom.id              optional: pin the id (stable across rewording)
     C sentence with {answer}   cloze: {a|alt} for accepted alternates; typed recall
     R prompt :: answer         free recall card
     // comment
   =================================================================== */
(function (root) {
  'use strict';

  /* ---------- helpers ---------- */
  function norm(s) {
    return String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9α-ωµ√°%+\-*/=^.' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function h32(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  }
  function tokens(s) { return norm(s).split(' ').filter(function (w) { return w.length > 1; }); }
  function jaccard(a, b) {
    var A = {}, B = {}, i, inter = 0, uni = 0;
    a.forEach(function (w) { A[w] = 1; }); b.forEach(function (w) { B[w] = 1; });
    for (i in A) { uni++; if (B[i]) inter++; }
    for (i in B) if (!A[i]) uni++;
    return uni ? inter / uni : 0;
  }
  function stem(q) { return q.t === 'cloze' ? q.q : q.q; }

  /* ---------- parser: text -> {pack, errors, warnings} ---------- */
  function parse(text) {
    var errors = [], warnings = [];
    var pack = { id: '', title: '', lessons: [], questions: [] };
    var lines = String(text).replace(/\r/g, '').split('\n');
    var mod = '', les = null, q = null, last = null; // last = {kind, ref} for continuation lines
    function err(i, m) { errors.push('line ' + (i + 1) + ': ' + m); }
    function endQ() { q = null; }

    lines.forEach(function (raw, i) {
      if (!raw.trim() || /^\s*\/\//.test(raw)) { return; }
      if (/^\s{2,}\S/.test(raw) && last) {            // continuation of previous TEACH/FACT/KEY/Q/?
        var add = raw.trim();
        if (last.kind === 'teach') les.teach[les.teach.length - 1] += ' ' + add;
        else if (last.kind === 'str') last.obj[last.key] += ' ' + add;
        else err(i, 'unexpected indented line');
        return;
      }
      var m = /^(PACK|GROUP|LESSON|KEY|TEACH|FACT|Q|C|R|@exam|#id|=|-|\?)(?:\s+([\s\S]*))?$/.exec(raw.trim());
      if (!m) { err(i, 'unknown directive: ' + raw.trim().slice(0, 40)); return; }
      var k = m[1], v = (m[2] || '').trim();
      var needLesson = ['KEY', 'TEACH', 'FACT', 'Q', 'C', 'R'];
      if (needLesson.indexOf(k) >= 0 && !les) { err(i, k + ' before any LESSON'); return; }

      if (k === 'PACK') {
        var p = v.split('|');
        pack.id = (p[0] || '').trim(); pack.title = (p[1] || '').trim();
        if (!/^[a-z0-9][a-z0-9_-]*$/i.test(pack.id)) err(i, 'PACK id must be letters, digits, - or _');
        if (!pack.title) err(i, 'PACK needs a title: PACK id | Title');
      } else if (k === 'GROUP') { mod = v; endQ(); }
      else if (k === 'LESSON') {
        endQ();
        var lp = v.split('|'), id = (lp[0] || '').trim(), t = (lp.slice(1).join('|') || '').trim();
        if (!/^[a-z0-9][a-z0-9_-]*$/i.test(id) || !t) { err(i, 'LESSON needs "id | Title"'); les = null; return; }
        if (pack.lessons.some(function (x) { return x.id === id; })) err(i, 'duplicate lesson id ' + id);
        les = { id: id, mod: mod, t: t, key: '', teach: [], facts: [] };
        pack.lessons.push(les); last = null;
      } else if (k === 'KEY') { endQ(); les.key = v; last = { kind: 'str', obj: les, key: 'key' }; }
      else if (k === 'TEACH') { endQ(); les.teach.push(v); last = { kind: 'teach' }; }
      else if (k === 'FACT') { endQ(); les.facts.push(v); last = null; }
      else if (k === 'Q') {
        q = { t: 'mcq', s: les.id, q: v, a: '', w: [], why: '', src: 'notes', _line: i + 1 };
        pack.questions.push(q); last = { kind: 'str', obj: q, key: 'q' };
      } else if (k === 'C') {
        var cm = /\{([^}]+)\}/.exec(v);
        if (!cm) { err(i, 'C needs a {blank}'); return; }
        var alts = cm[1].split('|').map(function (x) { return x.trim(); }).filter(Boolean);
        var why = '', sent = v;
        var bar = v.lastIndexOf(' || ');
        if (bar > 0) { sent = v.slice(0, bar); why = v.slice(bar + 4).trim(); }
        var m2 = /\{([^}]+)\}/.exec(sent);
        var blanked = sent.replace(m2[0], '_____').replace(/[{}]/g, '');
        q = { t: 'cloze', s: les.id, q: blanked, a: alts[0], alt: alts.slice(1), w: [], why: why, src: 'notes', _line: i + 1 };
        pack.questions.push(q); last = null; q = pack.questions[pack.questions.length - 1];
      } else if (k === 'R') {
        var rp = v.split('::');
        if (rp.length < 2 || !rp[0].trim() || !rp.slice(1).join('::').trim()) { err(i, 'R needs "prompt :: answer"'); return; }
        q = { t: 'recall', s: les.id, q: rp[0].trim(), a: rp.slice(1).join('::').trim(), w: [], why: '', src: 'notes', _line: i + 1 };
        pack.questions.push(q); last = null;
      } else {
        // modifiers attach to the current question
        if (!q) { err(i, k + ' without a Q above it'); return; }
        if (k === '=') { if (q.t !== 'mcq') { err(i, '= only belongs to Q'); return; } if (q.a) err(i, 'second "=" in one question'); q.a = v; last = { kind: 'str', obj: q, key: 'a' }; }
        else if (k === '-') { if (q.t !== 'mcq') { err(i, '- only belongs to Q'); return; } q.w.push(v); last = null; }
        else if (k === '?') { q.why = v; last = { kind: 'str', obj: q, key: 'why' }; }
        else if (k === '@exam') { q.src = 'exam'; last = null; }
        else if (k === '#id') { if (!/^[a-z0-9._-]+$/i.test(v)) err(i, 'bad #id'); else q.id = v; last = null; }
      }
    });
    var res = finalize(pack, errors, warnings);
    return res;
  }

  /* ---------- finalize + validate (works for parsed text and for raw objects) ---------- */
  function finalize(pack, errors, warnings) {
    errors = errors || []; warnings = warnings || [];
    if (!pack.id) errors.push('pack has no id');
    if (!pack.title) errors.push('pack has no title');
    if (!pack.lessons.length) errors.push('pack has no lessons');
    var lids = {};
    pack.lessons.forEach(function (l) {
      lids[l.id] = l; l.teach = l.teach || []; l.facts = l.facts || []; l.mod = l.mod || '';
      if (!l.teach.length) warnings.push('lesson ' + l.id + ' has no TEACH text');
      if (!l.key) warnings.push('lesson ' + l.id + ' has no KEY line');
      l.teach.forEach(function (p) { if (p.length > 1400) warnings.push('lesson ' + l.id + ': a TEACH block is ' + p.length + ' characters; split it so it is one idea'); });
    });
    var ids = {}, stems = {};
    pack.questions.forEach(function (x) {
      var where = x._line ? 'line ' + x._line : x.id;
      x.t = x.t || 'mcq'; x.w = x.w || []; x.why = x.why || ''; x.src = x.src === 'exam' ? 'exam' : 'notes';
      if (x.src === 'exam' && x.lt && !x.s) x.s = x.lt;
      delete x.lt;
      if (!lids[x.s]) { errors.push(where + ': question points at unknown lesson "' + x.s + '"'); return; }
      if (!x.q) errors.push(where + ': empty question');
      if (!x.a) errors.push(where + ': question has no correct answer (=)');
      if (x.t === 'mcq') {
        x.w = x.w.filter(function (w, i, arr) { return w && arr.indexOf(w) === i; });
        if (x.w.indexOf(x.a) >= 0) errors.push(where + ': a wrong answer equals the correct answer');
        if (x.w.length > 3) warnings.push(where + ': ' + (x.w.length + 1) + ' options; the real exam uses 3');
      }
      if (!x.why) warnings.push(where + ': no "?" explanation (the why is what makes it stick)');
      var sk = x.s + '|' + norm(x.q);
      if (stems[sk]) warnings.push(where + ': same question as ' + stems[sk] + '; kept the first');
      else stems[sk] = where;
      x._dup = !!(stems[sk] && stems[sk] !== where);
    });
    // drop duplicates (keep first, but inherit the exam flag)
    var seen = {}, kept = [];
    pack.questions.forEach(function (x) {
      if (!lids[x.s]) return;
      var sk = x.s + '|' + norm(x.q);
      if (seen[sk]) { if (x.src === 'exam') seen[sk].src = 'exam'; return; }
      seen[sk] = x; kept.push(x);
    });
    pack.questions = kept;
    // auto distractors for MCQs with fewer than 2 wrong answers
    pack.questions.forEach(function (x) {
      if (x.t !== 'mcq' || x.w.length >= 2) return;
      var pool = pack.questions.filter(function (o) { return o !== x && o.t === 'mcq' && o.s === x.s && o.a !== x.a && x.w.indexOf(o.a) < 0; })
        .map(function (o) { return o.a; });
      pool.sort(function (a, b) { return Math.abs(a.length - x.a.length) - Math.abs(b.length - x.a.length); });
      var before = x.w.length;
      while (x.w.length < 2 && pool.length) x.w.push(pool.shift());
      if (x.w.length < 2) errors.push((x._line ? 'line ' + x._line : x.id) + ': needs at least 2 wrong answers (none available to borrow)');
      else if (x.w.length > before) { x.auto = 1; warnings.push((x._line ? 'line ' + x._line : x.id) + ': wrong answers borrowed from the lesson; write real distractors for a better question'); }
    });
    // ids: explicit, else lesson + hash of the stem; keep them unique
    pack.questions.forEach(function (x) {
      var id = x.id || (x.s + '.' + h32(x.t + '|' + norm(x.q)));
      var base = id, n = 2;
      while (ids[id]) id = base + '_' + (n++);
      x.id = id; ids[id] = 1; delete x._line; delete x._dup;
    });
    // quality
    pack.lessons.forEach(function (l) {
      var qs = pack.questions.filter(function (x) { return x.s === l.id; });
      if (qs.length < 4) warnings.push('lesson ' + l.id + ' has only ' + qs.length + ' questions; aim for 5 to 8');
    });
    var mc = pack.questions.filter(function (x) { return x.t === 'mcq'; });
    var longest = mc.filter(function (x) { return x.a.length > Math.max.apply(null, x.w.map(function (w) { return w.length; })); }).length;
    if (mc.length >= 10 && longest / mc.length > 0.45) warnings.push('the correct answer is the longest option in ' + Math.round(100 * longest / mc.length) + '% of questions, a giveaway; balance the lengths');
    pack.meta = pack.meta || {};
    return { pack: errors.length ? null : pack, errors: errors, warnings: warnings, raw: pack };
  }

  function fromObject(obj) { // built-in / JSON packs
    var p = JSON.parse(JSON.stringify(obj));
    p.lessons = p.lessons || []; p.questions = p.questions || [];
    return finalize(p, [], []);
  }

  /* ---------- serialise back to the authoring text ---------- */
  function toText(pack) {
    var o = ['PACK ' + pack.id + ' | ' + pack.title, ''], mod = null;
    pack.lessons.forEach(function (l) {
      if (l.mod !== mod) { mod = l.mod; if (mod) o.push('GROUP ' + mod, ''); }
      o.push('LESSON ' + l.id + ' | ' + l.t);
      if (l.key) o.push('KEY ' + l.key);
      l.teach.forEach(function (t) { o.push('TEACH ' + t); });
      l.facts.forEach(function (f) { o.push('FACT ' + f); });
      pack.questions.filter(function (x) { return x.s === l.id; }).forEach(function (x) {
        if (x.t === 'cloze') { o.push('C ' + x.q.replace('_____', '{' + [x.a].concat(x.alt || []).join('|') + '}') + (x.why ? ' || ' + x.why : '')); }
        else if (x.t === 'recall') o.push('R ' + x.q + ' :: ' + x.a);
        else {
          o.push('Q ' + x.q, '= ' + x.a);
          if (!x.auto) x.w.forEach(function (w) { o.push('- ' + w); });
          if (x.why) o.push('? ' + x.why);
        }
        if (x.src === 'exam') o.push('@exam');
        o.push('#id ' + x.id);
      });
      o.push('');
    });
    return o.join('\n');
  }

  /* ---------- progress carry-over when material changes ----------
     old/new: arrays of questions; st: id -> state. Returns {map, kept, fresh, gone}.
     A new question with no state inherits the state of an unmatched old question from the
     same lesson when the wording is at least 70% similar (an edited question is the same fact). */
  function reconcile(oldQs, newQs, st) {
    var newIds = {}, oldUnmatched = [], map = {}, kept = 0, fresh = 0;
    newQs.forEach(function (x) { newIds[x.id] = x; });
    oldQs.forEach(function (x) { if (!newIds[x.id] && st[x.id]) oldUnmatched.push(x); });
    var oldIds = {}; oldQs.forEach(function (x) { oldIds[x.id] = 1; });
    newQs.forEach(function (x) {
      if (oldIds[x.id]) { if (st[x.id]) kept++; return; }
      var best = null, bs = 0, tx = tokens(x.q + ' ' + x.a);
      oldUnmatched.forEach(function (o) {
        if (o.s !== x.s && o.s !== x.s) return;
        var sc = jaccard(tx, tokens(o.q + ' ' + o.a));
        if (sc > bs) { bs = sc; best = o; }
      });
      if (best && bs >= 0.7) { map[best.id] = x.id; oldUnmatched.splice(oldUnmatched.indexOf(best), 1); kept++; }
      else fresh++;
    });
    return { map: map, kept: kept, fresh: fresh, gone: oldUnmatched.length };
  }

  var AUTHOR_PROMPT = [
    'You are writing study material for a student who wants the WHY behind every idea, not just the facts. Turn the notes I attach into a practice pack in EXACTLY the format below. Output only the pack, inside one code block.',
    '',
    'WHO IT IS FOR',
    'An aircraft-maintenance student aiming for the top of the class. Dense and technical, no hand-holding, no filler, no motivational talk. Every explanation follows a causal chain: cause, then mechanism, then effect, then what it means for a reading, a calculation or an exam answer.',
    '',
    'FORMAT',
    '  PACK short-id | Pack title',
    '  GROUP Module name              (optional; groups the lessons that follow)',
    '  LESSON lesson-id | Title       (one mechanism or one decision; 8 to 12 minute careful read)',
    '  KEY one sentence a student could say out loud',
    '  TEACH text                     (one block per line; 7 to 14 blocks; see BLOCK TYPES)',
    '  FACT exam-ready fact           (4 to 8; short, checkable, the lines they will be tested on)',
    '  Q question            then      = correct   - wrong   - wrong   ? why it is right   (add @exam on its own line for past-paper items)',
    '  C sentence with a {blank|alternate}     (cloze, typed from memory)',
    '  R prompt :: answer              (free recall)',
    '',
    'BLOCK TYPES (start the TEACH text with the marker, one block per TEACH line)',
    '  TEACH ## Heading                a short sub-heading (use 2 to 4 per lesson)',
    '  TEACH plain paragraph           explanation, 2 to 5 sentences, up to about 900 characters',
    '  TEACH - item                    bullet; consecutive "- " lines become one list',
    '  TEACH 1. step                   numbered step; consecutive lines become one list',
    '  TEACH > Worked example ...      a worked example with real numbers, shown set apart',
    '',
    'WHAT EVERY LESSON MUST CONTAIN, IN THIS ORDER',
    '1. "## Why this exists": the problem or need that makes this idea necessary.',
    '2. "## How it works": the mechanism step by step, each step saying why it follows from the last. Define each term where it first appears.',
    '3. At least one worked example with numbers, written step by step (a "> " block). For theory-only topics, work a concrete scenario instead.',
    '4. "## Common traps": 2 to 4 bullets naming mistakes students really make and why they are wrong.',
    '5. One line linking it to the previous or next lesson, so the course reads as one chain.',
    'Then FACT lines, then the questions.',
    '',
    'QUESTIONS',
    '1. 8 to 12 per lesson: mostly "why" and "what happens if", at least two calculations or applications, at most two pure definitions.',
    '2. Exactly 3 options per MCQ (1 correct, 2 wrong) to match the real exam.',
    '3. Wrong options must be real misconceptions or the reverse or neighbour of the truth (leads vs lags, series vs parallel), never silly.',
    '4. Make the correct answer the longest option in about one third of questions, not more.',
    '5. Every question gets a "?" line that states the cause, not just the answer.',
    '6. Add @exam only to items that came from a past paper I attached. Never invent past-paper items.',
    '',
    'RULES',
    '1. Cover EVERYTHING in my notes. Do not skip a topic to save space and do not pad. Chunk by concept, not by page.',
    '2. Keep every number, unit, symbol and name exactly as in my notes.',
    '3. You may add explanation that is not in my notes when it makes the reasoning clearer. Start that block with "(extra, not in your notes)".',
    '4. If my notes are unclear or contradict each other, say so in the TEACH text; do not guess silently.',
    '5. Lesson ids are short and stable (m3a, m3b...). Do not add #id lines; the app generates stable ids.',
    '6. Plain text only inside TEACH: no markdown tables, no bold, no images.'
  ].join('\n');

  var api = { norm: norm, h32: h32, parse: parse, fromObject: fromObject, toText: toText, reconcile: reconcile, AUTHOR_PROMPT: AUTHOR_PROMPT };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.SE = root.SE || {}; root.SE.packs = api; root.SE.builtin = root.SE.builtin || [];
         root.SE.addPack = function (o) { root.SE.builtin.push(o); }; }
})(typeof self !== 'undefined' ? self : this);
