// WrongAlive — pure scheduling + variant logic (no DOM, unit-testable in Node)
(function (root) {
  "use strict";
  var STAGES = [1, 3, 7, 14, 30];

  function toISODate(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var m = String(x.getMonth() + 1).padStart(2, "0");
    var day = String(x.getDate()).padStart(2, "0");
    return x.getFullYear() + "-" + m + "-" + day;
  }
  function todayISO(now) { return toISODate(now || new Date()); }
  function addDays(iso, n) {
    var p = iso.split("-").map(Number);
    var d = new Date(p[0], p[1] - 1, p[2] + n);
    return toISODate(d);
  }
  function daysBetween(a, b) { // b - a in days
    var pa = a.split("-").map(Number), pb = b.split("-").map(Number);
    return Math.round((new Date(pb[0], pb[1] - 1, pb[2]) - new Date(pa[0], pa[1] - 1, pa[2])) / 864e5);
  }

  // New question: resurrects tomorrow at stage 1.
  function scheduleNew(today) { return { stage: 1, nextReviewDate: addDays(today, 1), graduated: false }; }

  // Answer a due question. Correct -> next stage (30 correct = graduate).
  // Wrong -> back to stage 1, tomorrow. Returns a NEW object; input untouched.
  function applyAnswer(q, correct, today) {
    var out = Object.assign({}, q);
    out.correctCount = (q.correctCount || 0) + (correct ? 1 : 0);
    out.wrongCount = (q.wrongCount || 0) + (correct ? 0 : 1);
    out.lastReviewed = today;
    if (!correct) {
      out.stage = 1; out.graduated = false; out.nextReviewDate = addDays(today, 1);
      return out;
    }
    var i = STAGES.indexOf(q.stage);
    if (i === -1) i = 0;
    if (i === STAGES.length - 1) { // passed the 30-day resurrection
      out.graduated = true; out.stage = 30; out.nextReviewDate = null;
    } else {
      out.stage = STAGES[i + 1];
      out.nextReviewDate = addDays(today, STAGES[i + 1]);
      out.graduated = false;
    }
    return out;
  }

  function isDue(q, today) { return !q.graduated && q.nextReviewDate && q.nextReviewDate <= today; }
  function dueQueue(questions, today) {
    return questions.filter(function (q) { return isDue(q, today); })
      .sort(function (a, b) { return a.nextReviewDate < b.nextReviewDate ? -1 : 1; });
  }
  function reactivate(q, today) {
    return Object.assign({}, q, { graduated: false, stage: 1, nextReviewDate: addDays(today, 1) });
  }

  // Deterministic-ish shuffle with a seed so a variant is stable within a session.
  function seededShuffle(arr, seed) {
    var a = arr.slice(), s = seed >>> 0 || 1;
    function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    // Guarantee the order actually changes when possible (variant must not look identical).
    if (a.length > 1 && a.every(function (v, k) { return v === arr[k]; })) { a.push(a.shift()); }
    return a;
  }

  // Rule-template stem variants: number swap + name swap + time-word swap.
  // Only fires when the pattern is present; otherwise returns the stem unchanged.
  var NAME_PAIRS = [["Tom", "Lucy"], ["Mary", "Jack"], ["Li Wei", "Wang Fang"], ["the library", "the laboratory"], ["yesterday", "last week"], ["tomorrow", "next week"]];
  function variantStem(stem, seed) {
    var out = stem, changed = false;
    out = out.replace(/\b(\d{1,3})\b/, function (m) {
      changed = true;
      var n = parseInt(m, 10);
      return String(n >= 10 ? n + 7 : n + 3);
    });
    for (var i = 0; i < NAME_PAIRS.length; i++) {
      var a = NAME_PAIRS[i][0], b = NAME_PAIRS[i][1];
      if (out.indexOf(a) !== -1) { out = out.replace(a, b); changed = true; break; }
      if (out.indexOf(b) !== -1) { out = out.replace(b, a); changed = true; break; }
    }
    return { stem: out, stemChanged: changed };
  }

  // Build a variant: shuffled options (correct answer remapped) + templated stem.
  function makeVariant(q, seed) {
    var idx = [0, 1, 2, 3];
    var order = seededShuffle(idx, seed);
    var options = order.map(function (i) { return q.options[i]; });
    var correctIdx = order.indexOf("ABCD".indexOf(q.correctAnswer));
    var vs = variantStem(q.stem, seed);
    return {
      stem: vs.stem, stemChanged: vs.stemChanged, options: options,
      correctAnswer: "ABCD"[correctIdx], order: order
    };
  }

  function streakDays(logs, today) {
    var days = {};
    logs.forEach(function (l) { days[l.date] = true; });
    var streak = 0, cursor = today;
    if (!days[cursor]) cursor = addDays(cursor, -1); // today not done yet doesn't break the streak
    while (days[cursor]) { streak++; cursor = addDays(cursor, -1); }
    return streak;
  }
  function accuracy(logs, sinceISO) {
    var rows = logs.filter(function (l) { return !sinceISO || l.date >= sinceISO; });
    if (!rows.length) return null;
    return Math.round(100 * rows.filter(function (l) { return l.result === "correct"; }).length / rows.length);
  }

  var api = { STAGES: STAGES, toISODate: toISODate, todayISO: todayISO, addDays: addDays,
    daysBetween: daysBetween, scheduleNew: scheduleNew, applyAnswer: applyAnswer,
    isDue: isDue, dueQueue: dueQueue, reactivate: reactivate, seededShuffle: seededShuffle,
    variantStem: variantStem, makeVariant: makeVariant, streakDays: streakDays, accuracy: accuracy };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.WrongAliveLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
