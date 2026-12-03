import { chapters, lessons, pythonLessons, csharpLessons } from "./data-curriculum.js";
import { loadState, saveState, defaultState, exportState, importState } from "./storage.js";
import { effectiveNow, dueReviews, applyFirstResult, toDayKey } from "./review.js";
import { evaluateText, evaluateCode } from "./evaluation.js";

const app = document.querySelector("#app");
let state;
try { state = loadState(); } catch (error) { state = defaultState(); toast(error.message); }
let currentLessonId = null;
let currentStep = 1;
let pyodidePromise = null;

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>'"]/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[char]));
}

function toast(message) {
  const region = document.querySelector("#toast-region");
  if (!region) return;
  const item = document.createElement("div");
  item.className = "toast";
  item.textContent = message;
  region.append(item);
  setTimeout(() => item.remove(), 5000);
}

function persist(message = "学習データを保存しました。") {
  try { state = saveState(state); toast(message); return true; }
  catch (error) { toast(error.message); return false; }
}

function isAuthenticated() {
  if (!state.userSettings.authEnabled) return true;
  return sessionStorage.getItem("learncode.authenticated") === "1";
}

async function passwordHash(password, salt) {
  const bytes = new TextEncoder().encode(salt + password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(v => v.toString(16).padStart(2,"0")).join("");
}

function shell(content) {
  const nav = [
    ["/home","ホーム"],["/languages","言語"],["/curriculum","カリキュラム"],["/review","復習"],["/statistics","統計"],["/weak","苦手項目"],["/settings","設定"]
  ];
  return `<div class="app-shell"><aside class="sidebar"><div class="brand"><span class="brand-mark">LC</span><span>Learncode</span></div><nav class="nav-list">${nav.map(([href,label]) => `<a class="nav-link${location.hash === "#"+href ? " active" : ""}" href="#${href}">${escapeHtml(label)}</a>`).join("")}</nav></aside><main class="main"><header class="topbar"><strong>${escapeHtml(state.userSettings.name)}の学習</strong><span class="badge" id="virtual-badge">${effectiveNow(state.debugSettings).toLocaleDateString("ja-JP")}</span></header><div class="content">${content}</div></main></div>`;
}

function progressForLesson(id) { return state.learningProgress.lessons[id]?.steps || []; }
function lessonProgressPercent(id) { return Math.round(progressForLesson(id).length / 3 * 100); }

function renderHome() {
  const now = effectiveNow(state.debugSettings);
  const due = dueReviews(state.reviewSchedule, now);
  const completed = Object.values(state.learningProgress.lessons).filter(v => v.steps?.includes(3)).length;
  const percent = lessons.length ? Math.round(completed / lessons.length * 100) : 0;
  const learningDays = Object.keys(state.learningStatistics.learningDays).length;
  const continueLesson = lessons.find(l => !progressForLesson(l.id).includes(3)) || lessons[0];
  app.innerHTML = shell(`<h1>ホーム</h1><div class="grid grid-3"><section class="card"><div class="stat-label">今日の復習</div><div class="stat-value">${due.length}</div></section><section class="card"><div class="stat-label">レッスン完了</div><div class="stat-value">${completed}/${lessons.length}</div></section><section class="card"><div class="stat-label">学習日数</div><div class="stat-value">${learningDays}日</div></section></div><section class="card" style="margin-top:16px"><h2 class="section-heading">続きから学習</h2><p>${continueLesson ? escapeHtml(continueLesson.title) : "カリキュラムを確認してください"}</p><div class="progress-track"><div class="progress-fill" style="width:${continueLesson ? lessonProgressPercent(continueLesson.id) : 0}%"></div></div><div class="actions" style="margin-top:12px">${continueLesson ? `<a class="btn primary" href="#/lesson?id=${continueLesson.id}">レッスンを開く</a>` : ""}<a class="btn" href="#/curriculum">カリキュラム</a><a class="btn" href="#/review">復習を開始</a></section><section class="card"><h2 class="section-heading">学習状況</h2><div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div><p class="muted">全体進捗: ${percent}%</p></section>`);
}

function renderLanguages() {
  app.innerHTML = shell(`<h1>言語を選択</h1><div class="grid grid-2"><a class="card" href="#/curriculum?language=python" style="text-decoration:none;color:inherit"><h2>Python</h2><p class="muted">変数・条件分岐・関数から実践的な設計まで学びます。</p><span class="badge">${pythonLessons.length}レッスン</span></a><a class="card" href="#/curriculum?language=csharp" style="text-decoration:none;color:inherit"><h2>C#</h2><p class="muted">静的型付け・.NET・オブジェクト指向・非同期処理を学びます。</p><span class="badge">${csharpLessons.length}レッスン</span></a></div>`);
}

function renderCurriculum(params) {
  const language = params.get("language") || "python";
  const selectedChapters = chapters[language] || chapters.python;
  app.innerHTML = shell(`<h1>カリキュラム</h1><div class="actions" style="margin-bottom:16px"><a class="btn${language === "python" ? " primary" : ""}" href="#/curriculum?language=python">Python</a><a class="btn${language === "csharp" ? " primary" : ""}" href="#/curriculum?language=csharp">C#</a></div>${selectedChapters.map(chapter => {
    const chapterLessons = lessons.filter(l => l.language === language && l.chapterId === chapter.id);
    const done = chapterLessons.filter(l => progressForLesson(l.id).includes(3)).length;
    const percent = chapterLessons.length ? Math.round(done/chapterLessons.length*100) : 0;
    return `<section class="card"><div class="actions" style="justify-content:space-between"><h2>${escapeHtml(chapter.title)}</h2><span class="badge">${done}/${chapterLessons.length}完了・${percent}%</span></div><div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div><div class="grid" style="margin-top:12px">${chapterLessons.map(l => `<a class="nav-link" href="#/lesson?id=${l.id}">${escapeHtml(l.title)} <span class="badge">${progressForLesson(l.id).length}/3ステップ</span></a>`).join("")}</div></section>`;
  }).join("")}`);
}

function renderLesson(params) {
  const id = params.get("id") || lessons[0].id;
  const lesson = lessons.find(l => l.id === id) || lessons[0];
  currentLessonId = lesson.id;
  if (params.get("review") === "1") currentStep = 3;
  const example = lesson.examples[0];
  const steps = progressForLesson(lesson.id);
  app.innerHTML = shell(`<div class="actions" style="justify-content:space-between"><div><span class="badge">${lesson.id}</span><h1>${escapeHtml(lesson.title)}</h1></div><span class="badge">${lesson.estimatedMinutes}分</span></div><div class="step-tabs"><button class="step-tab${currentStep===1?" active":""}" data-step="1">STEP 1 習う ${steps.includes(1)?"✓":""}</button><button class="step-tab${currentStep===2?" active":""}" data-step="2">STEP 2 入力練習 ${steps.includes(2)?"✓":""}</button><button class="step-tab${currentStep===3?" active":""}" data-step="3">STEP 3 テスト ${steps.includes(3)?"✓":""}</button></div><div id="lesson-step"></div>`);
  renderLessonStep(lesson);
}

function renderLessonStep(lesson) {
  const target = document.querySelector("#lesson-step");
  const example = lesson.examples[0];
  if (currentStep === 1) {
    target.innerHTML = `<div class="lesson-layout"><article class="card"><h2>学習目標</h2><ul>${lesson.objectives.map(v=>`<li>${escapeHtml(v)}</li>`).join("")}</ul><p>${escapeHtml(lesson.step1.explanation)}</p><h2>専門用語</h2>${lesson.terminology.map(t=>`<p><strong>${escapeHtml(t.term)}</strong>：${escapeHtml(t.meaning)}</p>`).join("")}<h2>処理の流れ</h2><ol>${lesson.step1.flow.map(v=>`<li>${escapeHtml(v)}</li>`).join("")}</ol></article><aside class="card"><h2>コード例</h2><pre class="code-block"><code>${escapeHtml(example.code)}</code></pre><h3>行ごとの解説</h3>${example.lineExplanations.map(v=>`<div class="line-explanation"><span class="line-number">${v.line}</span><span>${escapeHtml(v.text)}</span></div>`).join("")}<p><strong>実行結果</strong><br><code>${escapeHtml(example.expectedOutput)}</code></p><p><strong>実際の利用</strong><br>${escapeHtml(example.practicalUse)}</p></aside></div><div class="actions" style="margin-top:16px"><button class="btn primary" id="complete-step-1">理解して次へ</button></div>`;
  } else if (currentStep === 2) {
    target.innerHTML = `<div class="lesson-layout"><article class="card"><h2>お手本に沿って入力</h2><div class="field"><label for="practice-code">コード入力</label><textarea id="practice-code" class="code" spellcheck="false">${escapeHtml(lesson.step2.fullCode)}</textarea></div><div class="actions" style="margin-top:12px"><button class="btn" id="mode-example">お手本表示</button><button class="btn" id="mode-hidden">一部を隠す</button><button class="btn" id="mode-hint">ヒントだけ</button><button class="btn" id="mode-free">自力入力</button><button class="btn" id="reset-code">リセット</button></div><div id="practice-hints"></div></article><aside class="card"><h2>課題</h2><p>${escapeHtml(lesson.step2.prompt)}</p><div class="actions"><button class="btn" id="run-code">構文確認</button><button class="btn primary" id="judge-code">判定</button></div><div id="code-result" class="result hidden"></div></aside></div>`;
  } else {
    target.innerHTML = `<section class="card"><h2>理解度テスト</h2><p>${escapeHtml(lesson.step3.question)}</p><div id="choices">${lesson.step3.choices.map((choice,i)=>`<button class="btn question-option" data-choice="${escapeHtml(choice)}">${i+1}. ${escapeHtml(choice)}</button>`).join("")}</div><div id="test-result"></div></section>`;
  }
}

function completeStep(step) {
  const progress = state.learningProgress.lessons[currentLessonId] || {steps:[],startedAt:new Date().toISOString()};
  progress.steps = [...new Set([...progress.steps,step])];
  progress.updatedAt = new Date().toISOString();
  state.learningProgress.lessons[currentLessonId] = progress;
  persist("学習状態を保存しました。");
}

function recordAnswer(question, answer, correct) {
  const now = effectiveNow(state.debugSettings);
  state.answerHistory.push({id:question.id || currentLessonId,lessonId:currentLessonId,answer,correct,answeredAt:now.toISOString()});
  const key = question.conceptId || `${currentLessonId}-concept`;
  const previous = state.reviewSchedule[key] || {level:0,nextReview:null,learned:false};
  state.reviewSchedule[key] = applyFirstResult(previous,correct,now);
  const stat = state.learningStatistics.weakConcepts[key] || {answers:0,wrong:0};
  stat.answers++; if (!correct) stat.wrong++;
  state.learningStatistics.weakConcepts[key] = stat;
  state.learningStatistics.learningDays[toDayKey(now)] = true;
}

function scheduleRetryResult(correct) {
  const now = effectiveNow(state.debugSettings);
  const key = currentLessonId;
  state.answerHistory.push({lessonId:key,answer:"復習結果",correct,answeredAt:now.toISOString()});
  if (!correct) {
    state.reviewSchedule[key] = applyFirstResult(state.reviewSchedule[key],false,now);
  } else {
    state.reviewSchedule[key] = applyFirstResult(state.reviewSchedule[key],true,now);
  }
  persist("復習結果を保存しました。");
}

function renderReview() {
  const due = dueReviews(state.reviewSchedule,effectiveNow(state.debugSettings));
  const learned = Object.values(state.reviewSchedule).filter(v=>v.learned).length;
  app.innerHTML = shell(`<h1>復習</h1><div class="grid grid-3"><section class="card"><div class="stat-label">今日の復習数</div><div class="stat-value">${due.length}</div></section><section class="card"><div class="stat-label">期限超過数</div><div class="stat-value">${due.filter(v=>v.overdue).length}</div></section><section class="card"><div class="stat-label">習得済み数</div><div class="stat-value">${learned}</div></section></div><section class="card" style="margin-top:16px"><h2>復習中の項目</h2>${due.length ? `<div class="grid">${due.map(item=>{const lesson=lessons.find(l=>l.concepts?.includes(item.conceptId) || l.reviewConceptIds?.includes(item.conceptId));return `<div><strong>${escapeHtml(lesson?.title || item.conceptId)}</strong><span class="badge">レベル ${item.level}</span><span class="badge">${item.overdue?"期限超過":"期限到来"}</span><button class="btn review-start" data-concept="${escapeHtml(item.conceptId)}">復習する</button></div>`}).join("")}</div>` : `<p class="muted">現在期限に到来した復習項目はありません。</p>`}</section>`);
}

function renderStatistics() {
  const history = state.answerHistory;
  const answers = history.length;
  const correct = history.filter(v=>v.correct).length;
  const rate = answers ? Math.round(correct/answers*100) : 0;
  const completed = Object.values(state.learningProgress.lessons).filter(v=>v.steps?.includes(3)).length;
  const learned = Object.values(state.reviewSchedule).filter(v=>v.learned).length;
  app.innerHTML = shell(`<h1>統計</h1><div class="grid grid-3"><section class="card"><div class="stat-label">正答率</div><div class="stat-value">${rate}%</div></section><section class="card"><div class="stat-label">回答回数</div><div class="stat-value">${answers}</div></section><section class="card"><div class="stat-label">習得済み項目</div><div class="stat-value">${learned}</div></section></div><div class="grid grid-2" style="margin-top:16px"><section class="card"><h2>学習状況</h2><p>学習レッスン数：${completed}</p><p>学習日数：${Object.keys(state.learningStatistics.learningDays).length}</p><p>総学習時間：${Math.floor(state.learningStatistics.totalSeconds/60)}分</p></section><section class="card"><h2>最近の回答</h2>${history.slice(-8).reverse().map(v=>`<p><span class="badge ${v.correct?"success":"warning"}">${v.correct?"正解":"不正解"}</span> ${escapeHtml(v.lessonId)}</p>`).join("")||'<p class="muted">まだ回答履歴がありません。</p>'}</section></div>`);
}

function renderWeak() {
  const weak = Object.entries(state.learningStatistics.weakConcepts).map(([id,v])=>({id,...v,score:v.answers ? v.wrong/v.answers : 0})).sort((a,b)=>b.score-a.score);
  app.innerHTML = shell(`<h1>苦手項目</h1><section class="card"><p class="muted">不正解率と回答回数をもとに並べています。</p>${weak.length?`<table class="table"><thead><tr><th>項目</th><th>回答数</th><th>不正解</th><th>不正解率</th></tr></thead><tbody>${weak.map(v=>`<tr><td>${escapeHtml(v.id)}</td><td>${v.answers}</td><td>${v.wrong}</td><td>${Math.round(v.score*100)}%</td></tr>`).join("")}</tbody></table>`:`<p>苦手項目はまだ記録されていません。</p>`}</section>`);
}

function renderSettings() {
  const virtual = effectiveNow(state.debugSettings);
  app.innerHTML = shell(`<h1>設定・データ管理</h1><div class="grid grid-2"><section class="card"><h2>利用者設定</h2><div class="field"><label for="display-name">表示名</label><input id="display-name" value="${escapeHtml(state.userSettings.name)}"></div><div class="actions" style="margin-top:12px"><button class="btn primary" id="save-name">保存</button><button class="btn" id="logout">ログアウト</button></div></section><section class="card"><h2>簡易ログイン</h2><p class="muted">クライアント側簡易認証です。教材の秘匿や本格的なアクセス制御には使用できません。</p><div class="field"><label for="password">新しいパスワード</label><input id="password" type="password" autocomplete="new-password"></div><div class="actions" style="margin-top:12px"><button class="btn" id="enable-auth">ログインを有効化</button><button class="btn danger" id="disable-auth">無効化</button></div></section></div><section class="card" style="margin-top:16px"><h2>データ管理</h2><div class="actions"><button class="btn" id="export-data">JSONエクスポート</button><input id="import-file" type="file" accept="application/json"><button class="btn" id="import-data">JSONインポート</button></div></section><section class="card" style="margin-top:16px"><h2>デバッグ領域：仮想日時</h2><p>現在の仮想日時：<strong>${escapeHtml(virtual.toLocaleString("ja-JP"))}</strong></p><p class="badge ${state.debugSettings.virtualNow?"warning":""}">${state.debugSettings.virtualNow?"仮想日時を使用中":"現実日時を使用中"}</p><div class="actions"><button class="btn" id="day-plus">1日進める</button><button class="btn" id="day-minus">1日戻す</button><input id="virtual-date" type="datetime-local" value="${state.debugSettings.virtualNow ? new Date(state.debugSettings.virtualNow).toISOString().slice(0,16) : ""}"><button class="btn" id="set-virtual">任意日時を設定</button><button class="btn" id="reset-virtual">現実日時に戻す</button></div></section>`);
}

function renderLogin() {
  app.innerHTML = `<div class="auth-screen"><section class="card auth-card"><h1>Learncode</h1>${state.userSettings.authEnabled ? `<p>簡易ログインを行ってください。</p><div class="login-grid"><div class="field"><label for="login-password">パスワード</label><input id="login-password" type="password"></div><button class="btn primary" id="login-submit">ログイン</button><button class="btn" id="skip-auth">認証なしで続ける</button></div>` : `<p>簡易ログインは設定されていません。学習を開始できます。</p><button class="btn primary" id="start-learning">学習を開始</button><p class="muted">ログイン画面は設定から有効化できます。この認証はセキュリティ機能ではありません。</p>`}</section></div>`;
}

function bindGlobalEvents() {
  app.onclick = async event => {
    const stepButton = event.target.closest("[data-step]");
    if (stepButton) { currentStep=Number(stepButton.dataset.step); renderLesson(new URLSearchParams(location.hash.includes("?") ? location.hash.split("?")[1] : "")); return; }

    if (event.target.closest("#complete-step-1")) { completeStep(1); currentStep=2; renderLesson(new URLSearchParams("id="+currentLessonId)); }
    if (event.target.closest("#mode-example")) { const lesson=lessons.find(l=>l.id===currentLessonId); document.querySelector("#practice-code").value=lesson.step2.fullCode; }
    if (event.target.closest("#mode-hidden")) { const lesson=lessons.find(l=>l.id===currentLessonId); document.querySelector("#practice-code").value=lesson.step2.fullCode.split("\n").map((line,i)=>i===0?lesson.language==="python"?"name = ______":"string name = ______;":line).join("\n"); }
    if (event.target.closest("#mode-hint") ) { document.querySelector("#practice-hints").innerHTML=`<div class="result">${lessons.find(l=>l.id===currentLessonId).step2.hints.map(h=>`<p>${escapeHtml(h)}</p>`).join("")}</div>`; }
    if (event.target.closest("#mode-free")) document.querySelector("#practice-code").value="";
    if (event.target.closest("#reset-code")) { const lesson=lessons.find(l=>l.id===currentLessonId); document.querySelector("#practice-code").value=lesson.step2.fullCode; }

    if (event.target.closest("#run-code")) {
      const lesson=lessons.find(l=>l.id===currentLessonId); const code=document.querySelector("#practice-code").value; const box=document.querySelector("#code-result"); box.classList.remove("hidden");
      if (lesson.language === "csharp") { box.classList.add("fail"); box.textContent="C#実行環境は未対応です。構文確認と判定は利用できますが、実行は実行済みとして扱われません。"; }
      else {
        box.textContent="Python実行環境を読み込み中です。";
        try {
          if (!window.loadPyodide) { await loadPyodideScript(); }
          if (!pyodidePromise) pyodidePromise=window.loadPyodide({indexURL:"https://cdn.jsdelivr.net/pyodide/v0.27.7/full/"});
          const pyodide=await pyodidePromise; const result=await pyodide.runPythonAsync(code+"\nimport sys\n"); box.classList.remove("fail"); box.textContent=result==null?"実行成功。出力がある場合はブラウザコンソールに出力されます。":"実行結果: "+String(result);
        } catch(error) { box.classList.add("fail"); box.textContent="実行に失敗しました: "+error.message; }
      }
    }

    if (event.target.closest("#judge-code")) {
      const lesson=lessons.find(l=>l.id===currentLessonId); const answer=document.querySelector("#practice-code").value; const result=evaluateCode(answer,{language:lesson.language,correctAnswer:lesson.step2.fullCode,acceptedAlternatives:[]}); const box=document.querySelector("#code-result"); box.classList.remove("hidden"); box.classList.toggle("fail",!result.correct); box.textContent=result.correct?"正解：入力内容が課題の処理と一致しました。":"不正解："+result.reason+" 正しい考え方は課題文とお手本を確認してください。";
      if (result.correct) { completeStep(2); persist("STEP 2を完了しました。復習スケジュールはSTEP 3の結果から更新します。"); }
    }

    const choice=event.target.closest("[data-choice]");
    if (choice) {
      const lesson=lessons.find(l=>l.id===currentLessonId); const correct=evaluateText(choice.dataset.choice,lesson.step3.correctAnswer); const box=document.querySelector("#test-result"); box.innerHTML=`<div class="result${correct?"":" fail"}"><strong>${correct?"正解":"不正解"}</strong><p>正解：${escapeHtml(lesson.step3.correctAnswer)}</p><p>${escapeHtml(lesson.step3.explanation)}</p></div>`; completeStep(3); recordAnswer({id:lesson.id,conceptId:lesson.reviewConceptIds[0]},choice.dataset.choice,correct); persist("STEP 3の結果を保存しました。");
    }

    if (event.target.closest(".review-start")) { const lesson=lessons.find(l=>l.reviewConceptIds.includes(event.target.closest(".review-start").dataset.concept)); if (lesson) location.hash="#/lesson?id="+lesson.id+"&review=1"; }

    if (event.target.closest("#save-name")) { state.userSettings.name=document.querySelector("#display-name").value.trim()||"学習者"; persist(); renderSettings(); }
    if (event.target.closest("#enable-auth")) enableAuth();
    if (event.target.closest("#disable-auth")) { state.userSettings.authEnabled=false; state.userSettings.authHash=""; state.userSettings.authSalt=""; sessionStorage.removeItem("learncode.authenticated"); persist("簡易ログインを無効化しました。"); renderSettings(); }
    if (event.target.closest("#logout")) { sessionStorage.removeItem("learncode.authenticated"); location.hash="#/login"; }

    if (event.target.closest("#export-data")) { const blob=new Blob([exportState(state)],{type:"application/json"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="learncode-backup.json"; a.click(); URL.revokeObjectURL(url); }
    if (event.target.closest("#import-data")) importDataFile();

    if (event.target.closest("#day-plus") || event.target.closest("#day-minus") || event.target.closest("#set-virtual") || event.target.closest("#reset-virtual")) setVirtualTime(event.target.closest("button").id);

    if (event.target.closest("#login-submit")) login();
    if (event.target.closest("#skip-auth")) { sessionStorage.setItem("learncode.authenticated","1"); location.hash="#/home"; }
    if (event.target.closest("#start-learning")) location.hash="#/home";
  };
}

async function enableAuth() {
  const password=document.querySelector("#password").value;
  if (password.length < 6) { toast("パスワードは6文字以上で設定してください。"); return; }
  const salt=crypto.getRandomValues(new Uint32Array(4)).join("-");
  state.userSettings.authSalt=salt; state.userSettings.authHash=await passwordHash(password,salt); state.userSettings.authEnabled=true;
  sessionStorage.setItem("learncode.authenticated","1"); persist("簡易ログインを有効化しました。");
}

async function login() {
  const password=document.querySelector("#login-password").value;
  const hash=await passwordHash(password,state.userSettings.authSalt);
  if (hash===state.userSettings.authHash) { sessionStorage.setItem("learncode.authenticated","1"); location.hash="#/home"; }
  else toast("パスワードが一致しません。");
}

async function importDataFile() {
  const input=document.querySelector("#import-file"); const file=input.files[0]; if (!file) { toast("インポートするJSONファイルを選択してください。"); return; }
  try { state=saveState(importState(await file.text())); toast("JSONデータを検証し、復元しました。"); renderSettings(); } catch(error) { toast(error.message); }
}

function setVirtualTime(id) {
  const now=effectiveNow(state.debugSettings);
  if (id==="day-plus") state.debugSettings.virtualNow=new Date(now.getTime()+86400000).toISOString();
  if (id==="day-minus") state.debugSettings.virtualNow=new Date(now.getTime()-86400000).toISOString();
  if (id==="set-virtual") { const value=document.querySelector("#virtual-date").value; if (!value) return toast("日時を入力してください。"); state.debugSettings.virtualNow=new Date(value).toISOString(); }
  if (id==="reset-virtual") state.debugSettings.virtualNow=null;
  persist("仮想日時を更新しました。"); renderSettings();
}

function loadPyodideScript() {
  return new Promise((resolve,reject)=>{ const script=document.createElement("script"); script.src="https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js"; script.onload=resolve; script.onerror=()=>reject(new Error("Pyodideの読み込みに失敗しました。ネットワークまたはスクリプト制限を確認してください。")); document.head.append(script); });
}

function route() {
  if (!isAuthenticated() && location.hash!=="#/login") { location.replace("#/login"); return; }
  const hash=location.hash.slice(1)||"/home"; const [path,query=""]=hash.split("?"); const params=new URLSearchParams(query);
  if (path==="/login") renderLogin();
  else if (path==="/home") renderHome();
  else if (path==="/languages") renderLanguages();
  else if (path==="/curriculum") renderCurriculum(params);
  else if (path==="/lesson") renderLesson(params);
  else if (path==="/review") renderReview();
  else if (path==="/statistics") renderStatistics();
  else if (path==="/weak") renderWeak();
  else if (path==="/settings") renderSettings();
  else app.innerHTML=shell(`<h1>ページが見つかりません</h1><a class="btn" href="#/home">ホームへ</a>`);
}

bindGlobalEvents();
window.addEventListener("hashchange",route);
route();
