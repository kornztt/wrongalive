"use strict";
const L = window.WrongAliveLogic;
const K_Q = "wrongalive.questions.v1", K_LOG = "wrongalive.logs.v1", K_LANG = "wrongalive.lang";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let lang = localStorage.getItem(K_LANG) || "en";

const T = {
  en: { tagline:"Your wrong answers come back to life — on day 1 · 3 · 7 · 14 · 30",
    dueToday:"wrong questions resurrect today",
    heroText:"Saving a wrong question is not learning it. WrongAlive buries nothing: every mistake returns as a variant — shuffled options, swapped details — until you beat it five times and it graduates.",
    startReview:"Start today's resurrection →", tabToday:"Today", tabAdd:"Bury a mistake", tabLibrary:"Graveyard", tabStats:"Stats",
    addTitle:"Bury a mistake — it resurrects tomorrow", fStem:"Question", fCorrect:"Correct answer", fMine:"You picked",
    fType:"Type", fTag:"Why did you miss it?", fSource:"Source (optional)", fNote:"Next time, remember… (optional)",
    fSubmit:"Bury it — resurrect tomorrow ↟", filterType:"Type", filterTag:"Mistake cause",
    export:"Export JSON", import:"Import JSON", restoreDemo:"Restore demo data",
    stTotal:"mistakes buried", stToday:"resurrections beaten today", stStreak:"day streak", stGrad:"graduated 🎓",
    stAcc:"accuracy, last 7 days", byCause:"What actually kills your score?",
    foot:"Built during Syntax Hacks 2026 by ZUO TIANRUI. No login, no API key — every question lives only in your browser (localStorage). Demo questions are newly written for this app, not copied from any real CET-4 paper." },
  zh: { tagline:"你的错题会复活——第 1 · 3 · 7 · 14 · 30 天",
    dueToday:"道错题今天复活",
    heroText:"收藏错题不等于学会。WrongAlive 不埋任何一道题：每道错题都会以变式回来——选项打乱、细节替换——直到你连赢五次，它毕业。",
    startReview:"开始今日复活 →", tabToday:"今日复习", tabAdd:"录错题", tabLibrary:"错题墓园", tabStats:"统计",
    addTitle:"埋下一道错题——它明天复活", fStem:"题干", fCorrect:"正确答案", fMine:"你当时选的",
    fType:"题型", fTag:"为什么错？", fSource:"来源（可空）", fNote:"下次注意什么（可空）",
    fSubmit:"埋下它——明天复活 ↟", filterType:"题型", filterTag:"错因",
    export:"导出 JSON", import:"导入 JSON", restoreDemo:"恢复演示数据",
    stTotal:"已埋错题", stToday:"今日打赢的复活", stStreak:"连续复习天数", stGrad:"已毕业 🎓",
    stAcc:"近 7 天答对率", byCause:"到底是什么在扣你的分？",
    foot:"Syntax Hacks 2026 期间由 ZUO TIANRUI 制作。免登录、免 key——所有题目只存在你的浏览器里（localStorage）。演示题为本应用新编，未抄任何 CET-4 真题。" },
};
const TYPE = { vocab:"Vocabulary 词汇", reading:"Reading 阅读", listening:"Listening 听力", translation:"Translation 翻译", writing:"Writing 写作选择" };
const TAG = { vocab:"Unknown word 词汇不认识", grammar:"Grammar 语法没看懂", careless:"Careless 粗心看错", listening:"Didn't hear it 听力没听清" };

// Demo questions: newly written for WrongAlive (not CET-4 paper text).
// Dates are relative to first open so judges always see a live queue.
function seed() {
  const t = L.todayISO();
  const mk = (n, stem, options, correct, mine, type, tag, note, stage, dueIn, cc, wc) => ({
    id: "demo-" + n, stem, options, correctAnswer: correct, myAnswer: mine, type, mistakeTag: tag,
    source: "WrongAlive demo (newly written)", note, stage,
    nextReviewDate: dueIn === null ? null : L.addDays(t, dueIn),
    graduated: dueIn === null, correctCount: cc, wrongCount: wc, createdAt: L.addDays(t, -20),
  });
  return [
    mk(1,"Tom read 12 books yesterday, ___ he?",["didn't","did","wasn't","hasn't"],"A","B","vocab","grammar","Positive statement → negative tag; past tense → didn't.",1,0,0,1),
    mk(2,"The library will ___ open until 10 p.m. during the exam week.",["remain","remains","remained","remaining"],"A","B","vocab","grammar","will + base verb.",3,0,1,1),
    mk(3,"Mary was so tired that she could ___ keep her eyes open.",["hardly","hard","nearly","almost"],"A","D","vocab","vocab","hardly = almost not; the sentence needs a negative sense.",1,-1,0,2),
    mk(4,"If it ___ tomorrow, the sports meeting will be put off.",["rains","will rain","rained","would rain"],"A","B","vocab","grammar","if-clause for a real future condition uses present tense.",7,0,2,1),
    mk(5,"The new policy is aimed ___ reducing plastic waste on campus.",["at","to","for","with"],"A","B","reading","vocab","be aimed at doing something.",1,1,0,1),
    mk(6,"___ the heavy rain, the volunteers kept working by the river.",["Despite","Although","Because","Unless"],"A","B","reading","grammar","Despite + noun phrase; Although needs a clause.",3,2,1,1),
    mk(7,"He speaks English so fluently that people often ___ him for a native speaker.",["mistake","misunderstand","confuse","regard"],"A","C","vocab","vocab","mistake A for B is the fixed phrase.",14,5,3,1),
    mk(8,"The report suggests that students ___ more sleep before exams.",["get","gets","got","getting"],"A","B","writing","grammar","suggest that + subject + base verb (subjunctive).",1,0,0,1),
    mk(9,"You'd better ___ your phone before the listening test starts.",["turn off","to turn off","turning off","turned off"],"A","B","listening","careless","had better + base verb, no to.",30,9,4,1),
    mk(10,"Neither the teacher nor the students ___ in the classroom now.",["are","is","was","be"],"A","B","vocab","grammar","neither…nor agrees with the nearer subject: students → are.",30,null,5,1),
  ];
}
function load() {
  try {
    const q = JSON.parse(localStorage.getItem(K_Q));
    if (Array.isArray(q)) return q;
  } catch (e) { /* fall through to seed */ }
  const s = seed(); save(s); return s;
}
function save(qs) { localStorage.setItem(K_Q, JSON.stringify(qs)); }
function loadLogs() { try { return JSON.parse(localStorage.getItem(K_LOG)) || []; } catch (e) { return []; } }
function saveLogs(l) { localStorage.setItem(K_LOG, JSON.stringify(l)); }

let questions = load();
let session = null; // {queue:[ids], i, answered}

function applyLang() {
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = T[lang][el.dataset.i18n] || el.textContent; });
  $("#langBtn").textContent = lang === "zh" ? "English" : "中文";
}
$("#langBtn").onclick = () => { lang = lang === "zh" ? "en" : "zh"; localStorage.setItem(K_LANG, lang); applyLang(); render(); };

function show(view) {
  document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  ["today","add","library","stats"].forEach((v) => $("#view-" + v).classList.toggle("hidden", v !== view));
}
document.querySelectorAll(".tab").forEach((b) => b.onclick = () => { show(b.dataset.view); render(); });
$("#startBtn").onclick = () => { show("today"); startSession(); };

function pills(q) {
  const t = L.todayISO();
  const due = L.isDue(q, t);
  return `<span class="pill ${q.graduated ? "grad" : due ? "due" : ""}">${q.graduated ? "🎓 graduated 已毕业" : "↟ day-" + q.stage + " · " + q.nextReviewDate}</span>
    <span class="pill">${esc(TYPE[q.type] || q.type)}</span><span class="pill">${esc(TAG[q.mistakeTag] || q.mistakeTag)}</span>
    <span class="pill">✓${q.correctCount} ✗${q.wrongCount}</span>`;
}

function renderToday() {
  const t = L.todayISO();
  const due = L.dueQueue(questions, t);
  $("#dueCount").textContent = due.length;
  $("#startBtn").disabled = due.length === 0;
  if (session) { renderSession(); $("#todayList").innerHTML = ""; return; }
  $("#session").innerHTML = "";
  if (!due.length) {
    const upcoming = questions.filter((q) => !q.graduated && q.nextReviewDate > t)
      .sort((a, b) => a.nextReviewDate < b.nextReviewDate ? -1 : 1)[0];
    $("#todayList").innerHTML = `<div class="empty"><div class="big">🌱</div>
      <h2>${lang === "zh" ? "今天没有复活的错题" : "Nothing resurrects today"}</h2>
      <p>${upcoming ? (lang === "zh" ? "下一道在 " : "Next resurrection: ") + upcoming.nextReviewDate : (lang === "zh" ? "去埋一道新错题吧。" : "Go bury a new mistake.")}</p></div>`;
    return;
  }
  $("#todayList").innerHTML = `<h2>${lang === "zh" ? "今日复活队列" : "Today's resurrection queue"} (${due.length})</h2>` +
    due.map((q) => `<div class="qcard"><div class="meta">${pills(q)}</div><h3>${esc(q.stem)}</h3>
      <p class="hint">${esc(q.source || "")}</p></div>`).join("");
}

function startSession() {
  const due = L.dueQueue(questions, L.todayISO());
  if (!due.length) { renderToday(); return; }
  session = { queue: due.map((q) => q.id), i: 0, won: 0 };
  renderToday();
  $("#session").scrollIntoView({ behavior: "smooth" });
}
function renderSession() {
  const box = $("#session");
  if (session.i >= session.queue.length) {
    box.innerHTML = `<div class="empty"><div class="big">🎉</div>
      <h2>${lang === "zh" ? "今日复活全部打完" : "All of today's resurrections are done"}</h2>
      <p>${session.won}/${session.queue.length} ${lang === "zh" ? "答对——它们已排到下一站（3/7/14/30 天），答错的明天再来。" : "correct — winners moved to their next stop (3/7/14/30 days); losers return tomorrow."}</p>
      <button class="primary" onclick="location.reload()">${lang === "zh" ? "看今日队列" : "Back to today"}</button></div>`;
    session = null; return;
  }
  const q = questions.find((x) => x.id === session.queue[session.i]);
  if (!q) { session.i++; renderSession(); return; }
  const seedN = [...q.id].reduce((a, c) => a + c.charCodeAt(0), 0) + session.i * 97 + q.correctCount + q.wrongCount;
  const v = L.makeVariant(q, seedN);
  box.innerHTML = `
    <div class="progress"><i style="width:${100 * session.i / session.queue.length}%"></i></div>
    <div class="qcard">
      <div class="meta">${pills(q)}<span class="pill">variant 变式 ${session.i + 1}/${session.queue.length}</span></div>
      <h3>${esc(v.stem)}</h3>
      <p class="hint">${lang === "zh" ? "这是变式题：选项已打乱" + (v.stemChanged ? "，题干细节已替换" : "") + "。凭真本事答，别靠背位置。" : "This is a variant: options are shuffled" + (v.stemChanged ? " and details swapped" : "") + ". Answer the idea, not the letter you memorized."}</p>
      <div id="choices">${v.options.map((o, i) =>
        `<button class="choice" data-letter="${"ABCD"[i]}" type="button"><strong>${"ABCD"[i]}.</strong> ${esc(o)}</button>`).join("")}</div>
      <div id="after"></div>
    </div>`;
  box.querySelectorAll(".choice").forEach((btn) => btn.onclick = () => answer(q, v, btn.dataset.letter, box));
}
function answer(q, v, picked, box) {
  const correct = picked === v.correctAnswer;
  const t = L.todayISO();
  const updated = L.applyAnswer(q, correct, t);
  questions = questions.map((x) => x.id === q.id ? updated : x); save(questions);
  const logs = loadLogs(); logs.push({ date: t, questionId: q.id, result: correct ? "correct" : "wrong", isVariant: true }); saveLogs(logs);
  if (correct) session.won++;
  box.querySelectorAll(".choice").forEach((b) => {
    b.disabled = true;
    if (b.dataset.letter === v.correctAnswer) b.classList.add("right");
    else if (b.dataset.letter === picked) b.classList.add("wrong");
  });
  const next = updated.graduated
    ? (lang === "zh" ? "🎓 它毕业了！五次复活全赢，不再回来。" : "🎓 It graduated! Five resurrections beaten — it never comes back.")
    : (lang === "zh" ? `下次复活：${updated.nextReviewDate}（第 ${updated.stage} 天站）` : `Next resurrection: ${updated.nextReviewDate} (day-${updated.stage} stop)`);
  $("#after").innerHTML = `
    <p class="verdict ${correct ? "ok" : "no"}">${correct ? "↟ " + (lang === "zh" ? "打赢了！" : "Beaten!") : "🪦 " + (lang === "zh" ? "它又赢了——明天再战。" : "It wins again — rematch tomorrow.")}</p>
    <div class="original"><strong>${lang === "zh" ? "原题对照" : "The original"}:</strong> ${esc(q.stem)}<br>
    ${q.options.map((o, i) => `${"ABCD"[i]}. ${esc(o)}`).join("　")}<br>
    <strong>${lang === "zh" ? "同考点" : "Same point"}:</strong> ${esc(q.note || TAG[q.mistakeTag])}
    ${q.myAnswer ? `<br><span class="hint">${lang === "zh" ? "你当初选了" : "You originally picked"} ${esc(q.myAnswer)} · ${lang === "zh" ? "正确答案" : "correct"} ${esc(q.correctAnswer)}</span>` : ""}</div>
    <p><strong>${next}</strong></p>
    <button class="primary" id="nextBtn" type="button">${session.i + 1 >= session.queue.length ? (lang === "zh" ? "完成" : "Finish") : (lang === "zh" ? "下一道 →" : "Next →")}</button>`;
  $("#nextBtn").onclick = () => { session.i++; renderToday(); };
  $("#dueCount").textContent = L.dueQueue(questions, t).length;
}

$("#addForm").onsubmit = (e) => {
  e.preventDefault();
  const t = L.todayISO(), s = L.scheduleNew(t);
  const q = {
    id: "q-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    stem: $("#fStem").value.trim(),
    options: [$("#fA").value.trim(), $("#fB").value.trim(), $("#fC").value.trim(), $("#fD").value.trim()],
    correctAnswer: $("#fCorrect").value, myAnswer: $("#fMine").value,
    type: $("#fType").value, mistakeTag: $("#fTag").value,
    source: $("#fSource").value.trim(), note: $("#fNote").value.trim(),
    stage: s.stage, nextReviewDate: s.nextReviewDate, graduated: false,
    correctCount: 0, wrongCount: 1, createdAt: t,
  };
  if (q.correctAnswer === q.myAnswer && !confirm(lang === "zh" ? "你选的和正确答案一样——确定还要埋吗？" : "Your pick equals the correct answer — bury it anyway?")) return;
  questions.unshift(q); save(questions);
  e.target.reset();
  $("#addMsg").textContent = lang === "zh" ? `🪦 已埋下。它将在明天（${s.nextReviewDate}）第一次复活。` : `🪦 Buried. First resurrection: tomorrow, ${s.nextReviewDate}.`;
  render();
};

function renderLibrary() {
  const ft = $("#filterType").value, fg = $("#filterTag").value;
  const rows = questions.filter((q) => (!ft || q.type === ft) && (!fg || q.mistakeTag === fg))
    .slice().sort((a, b) => (a.nextReviewDate || "9999") < (b.nextReviewDate || "9999") ? -1 : 1);
  $("#libraryList").innerHTML = rows.length ? rows.map((q) => `
    <div class="qcard"><div class="meta">${pills(q)}</div><h3>${esc(q.stem)}</h3>
      <p>${q.options.map((o, i) => `${"ABCD"[i]}. ${esc(o)}`).join("　")}</p>
      <p class="hint">${lang === "zh" ? "正确" : "Correct"} ${esc(q.correctAnswer)} · ${lang === "zh" ? "你选了" : "you picked"} ${esc(q.myAnswer || "—")}
      ${q.source ? " · " + esc(q.source) : ""}${q.note ? " · " + esc(q.note) : ""}</p>
      <div class="row">
        ${q.graduated ? `<button class="ghost" data-act="revive" data-id="${q.id}">${lang === "zh" ? "重新激活" : "Reactivate"}</button>` : ""}
        <button class="ghost" data-act="due" data-id="${q.id}">${lang === "zh" ? "拉到今天复活" : "Resurrect today"}</button>
        <button class="ghost" data-act="del" data-id="${q.id}">${lang === "zh" ? "删除" : "Delete"}</button>
      </div></div>`).join("")
    : `<div class="empty"><div class="big">🪦</div><p>${lang === "zh" ? "这里还没有错题。" : "No mistakes here yet."}</p></div>`;
  $("#libraryList").querySelectorAll("[data-act]").forEach((b) => b.onclick = () => {
    const id = b.dataset.id, t = L.todayISO();
    if (b.dataset.act === "del") { if (!confirm(lang === "zh" ? "删掉这道题？" : "Delete this question?")) return; questions = questions.filter((q) => q.id !== id); }
    if (b.dataset.act === "revive") questions = questions.map((q) => q.id === id ? L.reactivate(q, t) : q);
    if (b.dataset.act === "due") questions = questions.map((q) => q.id === id ? { ...q, graduated: false, nextReviewDate: t } : q);
    save(questions); render();
  });
}
$("#filterType").onchange = renderLibrary;
$("#filterTag").onchange = renderLibrary;
$("#exportBtn").onclick = () => {
  const blob = new Blob([JSON.stringify({ questions, logs: loadLogs() }, null, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "wrongalive-export.json"; a.click();
  URL.revokeObjectURL(a.href);
};
$("#importFile").onchange = async (e) => {
  try {
    const data = JSON.parse(await e.target.files[0].text());
    if (!Array.isArray(data.questions)) throw new Error("bad file");
    questions = data.questions; save(questions);
    if (Array.isArray(data.logs)) saveLogs(data.logs);
    alert(lang === "zh" ? "导入成功。" : "Imported."); render();
  } catch (err) { alert(lang === "zh" ? "导入失败：文件格式不对。" : "Import failed: not a WrongAlive export."); }
};
$("#demoBtn").onclick = () => {
  if (!confirm(lang === "zh" ? "用演示数据替换当前全部题目？" : "Replace all current questions with demo data?")) return;
  questions = seed(); save(questions); saveLogs([]); session = null; render();
};

function renderStats() {
  const t = L.todayISO(), logs = loadLogs();
  $("#stTotal").textContent = questions.length;
  $("#stToday").textContent = logs.filter((l) => l.date === t && l.result === "correct").length;
  $("#stStreak").textContent = L.streakDays(logs, t);
  $("#stGrad").textContent = questions.filter((q) => q.graduated).length;
  const acc = L.accuracy(logs, L.addDays(t, -6));
  $("#stAcc").textContent = acc === null ? "—" : acc + "%";
  const counts = { vocab: 0, grammar: 0, careless: 0, listening: 0 };
  questions.forEach((q) => { if (q.mistakeTag in counts) counts[q.mistakeTag]++; });
  const max = Math.max(1, ...Object.values(counts));
  $("#causeBars").innerHTML = Object.entries(counts).map(([k, n]) => `
    <div class="barRow"><span>${esc(TAG[k])}</span><div class="bar"><i style="width:${100 * n / max}%"></i></div><span>${n}</span></div>`).join("");
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  $("#causeHint").textContent = top && top[1] > 0
    ? (lang === "zh" ? `你最大的杀手是「${TAG[top[0]]}」（${top[1]} 道）。先补这一类，比盲目刷整套卷子划算。`
                     : `Your biggest killer is "${TAG[top[0]]}" (${top[1]} questions). Fixing that one cause beats grinding whole papers.`)
    : "";
}
function render() { renderToday(); renderLibrary(); renderStats(); }
applyLang(); render();
