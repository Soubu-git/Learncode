import test from "node:test";
import assert from "node:assert/strict";
import { applyFirstResult, addDays, dueReviews, toDayKey } from "../js/review.js";

test("initial mistake schedules one day and resets level", () => {
  const now = new Date(2026, 0, 10, 12);
  const result = applyFirstResult(null, false, now);
  assert.equal(result.level, 0);
  assert.equal(toDayKey(result.nextReview), "2026-01-11");
});

test("first review success advances to level 1 and schedules 3 days", () => {
  const now = new Date(2026, 0, 10, 12);
  const result = applyFirstResult({level:0,nextReview:null,learned:false}, true, now);
  assert.equal(result.level, 1);
  assert.equal(toDayKey(result.nextReview), "2026-01-13");
});

test("level 2 success schedules 7 days", () => {
  const now = new Date(2026, 0, 10, 12);
  const result = applyFirstResult({level:1,nextReview:null,learned:false}, true, now);
  assert.equal(result.level, 2);
  assert.equal(toDayKey(result.nextReview), "2026-01-17");
});

test("level 3 success marks learned", () => {
  const now = new Date(2026, 0, 10, 12);
  const result = applyFirstResult({level:2,nextReview:null,learned:false}, true, now);
  assert.equal(result.level, 3);
  assert.equal(result.learned, true);
  assert.equal(result.nextReview, null);
});

test("retry success after miss is still failure for the cycle", () => {
  const now = new Date(2026, 0, 10, 12);
  const miss = applyFirstResult({level:1,nextReview:null,learned:false,failedInCurrentCycle:false}, false, now);
  assert.equal(miss.level, 0);
  assert.equal(miss.failedInCurrentCycle, true);
  const retry = applyFirstResult(miss, true, now);
  assert.equal(retry.level, 0);
  assert.equal(toDayKey(retry.nextReview), "2026-01-11");
});

test("due reviews includes overdue and excludes learned", () => {
  const now = new Date(2026, 0, 10);
  const due = dueReviews({a:{level:0,nextReview:"2026-01-09T00:00:00.000Z",learned:false},b:{level:3,nextReview:null,learned:true}},now);
  assert.equal(due.length, 1);
  assert.equal(due[0].overdue, true);
});

test("addDays does not use UTC date arithmetic", () => {
  const result = addDays(new Date(2026, 2, 28, 10), 2);
  assert.equal(toDayKey(result), "2026-03-30");
});
