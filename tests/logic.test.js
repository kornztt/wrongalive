const { test } = require("node:test");
const assert = require("node:assert");
const L = require("../logic.js");

test("new question resurrects tomorrow at stage 1", () => {
  assert.deepEqual(L.scheduleNew("2026-12-14"), { stage: 1, nextReviewDate: "2026-12-15", graduated: false });
});
test("correct answers climb 1→3→7→14→30 then graduate", () => {
  let q = { stage: 1, correctCount: 0, wrongCount: 0 };
  const seen = [];
  let today = "2026-12-15";
  for (let i = 0; i < 5; i++) { q = L.applyAnswer(q, true, today); seen.push([q.stage, q.nextReviewDate, q.graduated]); today = q.nextReviewDate || today; }
  assert.deepEqual(seen, [[3,"2026-12-18",false],[7,"2026-12-25",false],[14,"2027-01-08",false],[30,"2027-02-07",false],[30,null,true]]);
  assert.equal(q.correctCount, 5);
});
test("wrong answer resets to stage 1 tomorrow", () => {
  const q = L.applyAnswer({ stage: 14, correctCount: 3, wrongCount: 1 }, false, "2026-12-14");
  assert.equal(q.stage, 1); assert.equal(q.nextReviewDate, "2026-12-15"); assert.equal(q.wrongCount, 2);
});
test("due queue: only due, oldest first, graduated excluded", () => {
  const qs = [
    { id: "a", nextReviewDate: "2026-12-14", graduated: false },
    { id: "b", nextReviewDate: "2026-12-20", graduated: false },
    { id: "c", nextReviewDate: "2026-12-10", graduated: false },
    { id: "d", nextReviewDate: null, graduated: true },
  ];
  assert.deepEqual(L.dueQueue(qs, "2026-12-14").map(q => q.id), ["c", "a"]);
});
test("variant shuffles options and remaps the correct answer", () => {
  const q = { stem: "Tom read 12 books yesterday.", options: ["w", "x", "y", "z"], correctAnswer: "C" };
  for (let seed = 1; seed < 60; seed++) {
    const v = L.makeVariant(q, seed);
    assert.equal(v.options["ABCD".indexOf(v.correctAnswer)], "y", "seed " + seed);
    assert.deepEqual([...v.options].sort(), ["w", "x", "y", "z"]);
    assert.notDeepEqual(v.options, q.options, "order must change, seed " + seed);
  }
  const v = L.makeVariant(q, 7);
  assert.match(v.stem, /19|Lucy|last week/); assert.equal(v.stemChanged, true);
});
test("variant stem without patterns is unchanged but options still shuffle", () => {
  const v = L.makeVariant({ stem: "Choose the best word.", options: ["a","b","c","d"], correctAnswer: "A" }, 3);
  assert.equal(v.stem, "Choose the best word."); assert.equal(v.stemChanged, false);
  assert.equal(v.options["ABCD".indexOf(v.correctAnswer)], "a");
});
test("streak and accuracy", () => {
  const logs = [
    { date: "2026-12-12", result: "correct" }, { date: "2026-12-13", result: "wrong" },
    { date: "2026-12-14", result: "correct" }, { date: "2026-12-14", result: "correct" },
  ];
  assert.equal(L.streakDays(logs, "2026-12-14"), 3);
  assert.equal(L.streakDays(logs, "2026-12-15"), 3); // today pending doesn't break it
  assert.equal(L.accuracy(logs), 75);
  assert.equal(L.accuracy([], null), null);
});
test("reactivate a graduated question", () => {
  const q = L.reactivate({ graduated: true, stage: 30, nextReviewDate: null }, "2026-12-14");
  assert.deepEqual([q.graduated, q.stage, q.nextReviewDate], [false, 1, "2026-12-15"]);
});
test("date math across month/year boundaries", () => {
  assert.equal(L.addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(L.addDays("2027-01-31", 30), "2027-03-02");
  assert.equal(L.daysBetween("2026-12-14", "2027-01-18"), 35);
});
