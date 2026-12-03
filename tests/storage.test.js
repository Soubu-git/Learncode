import test from "node:test";
import assert from "node:assert/strict";
import { defaultState, validateState, importState, exportState, saveState, loadState, STORAGE_KEY } from "../js/storage.js";

function mockStorage() {
  const values=new Map();
  return {getItem:k=>values.has(k)?values.get(k):null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
}

test("default state has required schema fields", () => {
  const state=defaultState();
  assert.equal(state.schemaVersion,1);
  assert.ok(Array.isArray(state.answerHistory));
});

test("invalid state is rejected", () => {
  assert.throws(()=>validateState({}),/必須データ/);
});

test("invalid JSON import is rejected", () => {
  assert.throws(()=>importState("{"),/JSON形式/);
});

test("valid JSON export can be imported", () => {
  const exported=exportState(defaultState());
  assert.equal(importState(exported).schemaVersion,1);
});

test("state saves and restores", () => {
  const storage=mockStorage();
  const state=defaultState(); state.userSettings.name="Tester";
  saveState(state,storage);
  assert.equal(loadState(storage).userSettings.name,"Tester");
  assert.ok(storage.getItem(STORAGE_KEY));
});

test("save failure is reported", () => {
  const storage={setItem(){throw new Error("quota")}};
  assert.throws(()=>saveState(defaultState(),storage),/保存に失敗/);
});
