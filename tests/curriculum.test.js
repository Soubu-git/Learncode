import test from "node:test";
import assert from "node:assert/strict";
import { lessons, pythonLessons, csharpLessons, pythonChapters, csharpChapters } from "../js/data-curriculum.js";

test("curriculum includes both languages", () => {
  assert.equal(pythonLessons.length,48);
  assert.equal(csharpLessons.length,48);
  assert.equal(lessons.length,96);
});

test("all lesson IDs are unique", () => {
  assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length);
});

test("lesson data has required fields", () => {
  for (const lesson of lessons) {
    assert.ok(lesson.id);
    assert.ok(lesson.chapterId);
    assert.ok(lesson.title);
    assert.ok(lesson.objectives.length);
    assert.ok(lesson.examples[0].code);
    assert.ok(lesson.step1.explanation);
  }
});

test("chapter sets are complete", () => {
  assert.equal(pythonChapters.length,12);
  assert.equal(csharpChapters.length,12);
  for (const chapter of [...pythonChapters,...csharpChapters]) assert.equal(chapter.lessons.length,4);
});
