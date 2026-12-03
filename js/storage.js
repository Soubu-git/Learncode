export const STORAGE_KEY = "learncode.state.v1";

export function defaultState() {
  return {
    schemaVersion: 1,
    userSettings: { name:"学習者", authEnabled:false, authHash:"", authSalt:"", sound:false },
    learningProgress: { lessons:{}, concepts:{} },
    answerHistory: [],
    reviewSchedule: {},
    learningStatistics: { totalSeconds:0, learningDays:{}, weakConcepts:{} },
    debugSettings: { virtualNow:null },
    updatedAt: null
  };
}

export function validateState(value) {
  if (!value || typeof value !== "object") throw new Error("JSONのルートはオブジェクトである必要があります。");
  if (!value.userSettings || !value.learningProgress || !value.answerHistory || !value.reviewSchedule) {
    throw new Error("必須データが不足しています。");
  }
  if (!Number.isInteger(value.schemaVersion)) throw new Error("schemaVersionが不正です。");
  if (!Array.isArray(value.answerHistory)) throw new Error("answerHistoryは配列である必要があります。");
  return migrateState(value);
}

export function migrateState(value) {
  const base = defaultState();
  const migrated = {
    ...base,
    ...value,
    userSettings:{...base.userSettings,...(value.userSettings || {})},
    learningProgress:{...base.learningProgress,...(value.learningProgress || {})},
    learningStatistics:{...base.learningStatistics,...(value.learningStatistics || {})},
    debugSettings:{...base.debugSettings,...(value.debugSettings || {})}
  };
  if (migrated.schemaVersion < 1) migrated.schemaVersion = 1;
  migrated.updatedAt = migrated.updatedAt || null;
  return migrated;
}

export function loadState(storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return validateState(JSON.parse(raw));
  } catch (error) {
    throw new Error(`学習データの読み込みに失敗しました: ${error.message}`);
  }
}

export function saveState(state, storage = globalThis.localStorage) {
  const candidate = {...state, updatedAt:new Date().toISOString()};
  validateState(candidate);
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(candidate));
    return candidate;
  } catch (error) {
    throw new Error(`保存に失敗しました。ブラウザの保存容量または設定を確認してください: ${error.message}`);
  }
}

export function exportState(state) {
  return JSON.stringify(validateState(state), null, 2);
}

export function importState(text) {
  let parsed;
  try { parsed = JSON.parse(text); }
  catch { throw new Error("JSON形式が正しくありません。"); }
  return validateState(parsed);
}
