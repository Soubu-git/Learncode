export function normalizeCode(code, language) {
  let text = String(code || "").replace(/\r\n?/g,"\n").trim();
  if (language === "python") text = text.replace(/\s+#.*$/gm,"").replace(/^\s*#.*/gm,"").replace(/^ +| +$/gm,"");
  if (language === "csharp") text = text.replace(/\s*\/\/.*$/gm,"").replace(/\s*\/\*[^]*?\*\/\s*/g,"");
  return text.replace(/[ \t]+/g," ").replace(/\n{3,}/g,"\n\n").trim();
}

export function evaluateText(answer, correctAnswer, alternatives = []) {
  const normalizedAnswer = normalizeText(answer);
  const candidates = [correctAnswer,...alternatives].map(normalizeText);
  return candidates.includes(normalizedAnswer);
}

export function normalizeText(value) {
  return String(value || "").replace(/\s+/g,"").trim().toLocaleLowerCase("ja-JP");
}

export function evaluateCode(answer, question) {
  const normalized = normalizeCode(answer, question.language);
  const candidates = [question.correctAnswer,...(question.acceptedAlternatives || [])].map(v => normalizeCode(v,question.language));
  if (!normalized) return {correct:false,reason:"コードが空です。"};
  if (candidates.includes(normalized)) return {correct:true,reason:"正解と一致しました。"};

  if (question.testCases?.length) {
    const outputChecks = question.testCases.filter(test => test.expectedOutput !== undefined);
    if (outputChecks.length && !normalized.includes("(")) {
      return {correct:false,reason:"必要な処理の呼び出しまたは式が見つかりません。"};
    }
  }

  return {correct:false,reason:"構造または処理の内容に不一致があります。"};
}
