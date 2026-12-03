import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCode, normalizeText, evaluateText, evaluateCode } from "../js/evaluation.js";

test("text answers ignore whitespace and case", () => {
  assert.equal(evaluateText("  処理を 表現する  ","処理を表現する"), true);
  assert.equal(normalizeText("Hello"),"hello");
});

test("code normalization ignores Python comments", () => {
  const code="name = 'x'  # comment\nprint(name)";
  assert.equal(normalizeCode(code,"python"),"name = 'x'\nprint(name)");
});

test("exact accepted Python code passes", () => {
  const result=evaluateCode("name = \"Learncode\"\nprint(name)",{language:"python",correctAnswer:"name = \"Learncode\"\nprint(name)",acceptedAlternatives:[]});
  assert.equal(result.correct,true);
});

test("empty code is rejected", () => {
  const result=evaluateCode("   ",{language:"python",correctAnswer:"print(1)",acceptedAlternatives:[]});
  assert.equal(result.correct,false);
});

test("logically different code is rejected", () => {
  const result=evaluateCode("name = \"Other\"\nprint(name)",{language:"python",correctAnswer:"name = \"Learncode\"\nprint(name)",acceptedAlternatives:[]});
  assert.equal(result.correct,false);
});
