// 《中國歷史知多少：時空文物修復師》主程式
// 零外部依賴・手機優先・PWA 可離線・進度只儲存在此裝置。

import { APP_INFO, ERAS, TOTAL_ERAS, getEra } from "./content.js";
import * as Logic from "./logic.js";
import { loadState, saveState, clearState } from "./store.js";
import { icon } from "./icons.js";
import { paintArtifact, fullArtifact, pieceArtifact, puzzleBoard } from "./art.js";
import { drawShareCard } from "./sharecard.js";

const $app = document.getElementById("app");
const $modalRoot = document.getElementById("modal-root");
const $toast = document.getElementById("toast");
const $srLive = document.getElementById("sr-live");

let state = loadState();
const session = { route: null, quiz: null, repair: null };
let toastTimer = 0;
let suppressNextClick = false;
let suppressClickTimer = 0;
let dragState = null;

const HK_TAG = { han: "香港：李鄭屋漢墓", ming: "香港：大埔碗窰" };

// 為題目安排語意自然的斷行，避免窄螢幕把「顏色」等詞拆開。
const QUESTION_BREAKS = {
  "qin-q1": ["這支地下軍團，", "原本是甚麼顏色？"],
  "qin-q2": ["兵馬俑是為哪位皇帝", "建造的陪葬品？"],
  "qin-q3": ["為甚麼人們說兵馬俑", "「千人千面」？"],
  "han-q1": ["漢武帝派誰出使西域，", "促進了絲綢之路的開拓？"],
  "han-q2": ["為甚麼這條古代商路", "叫做「絲綢之路」？"],
  "han-q3": ["下列哪一處是香港的", "漢代考古遺跡？"],
  "tang-q1": ["唐朝首都長安，", "是今天的哪座城市？"],
  "tang-q2": ["唐三彩以哪三種釉色為主？"],
  "tang-q3": ["這最能說明唐朝的長安", "是怎樣的都市？"],
  "song-q1": ["活字印刷術由誰發明？"],
  "song-q2": ["活字印刷和雕版印刷相比，", "最大的好處是甚麼？"],
  "song-q3": ["哪一種今天的技術，", "延續了活字印刷", "「字粒可重排」的概念？"],
  "ming-q1": ["鄭和下西洋", "發生在哪一個朝代？"],
  "ming-q2": ["鄭和下西洋有甚麼主要作用？"],
  "ming-q3": ["大埔碗窰自明代開始", "主要燒製哪一種瓷器？"],
};

function promptHtml(question) {
  const lines = QUESTION_BREAKS[question.id];
  return lines ? lines.join("<br>") : question.prompt;
}

/* ------------------------------------------------------------------ */
/* 小型共用工具                                                       */
/* ------------------------------------------------------------------ */

function announce(message) {
  $srLive.textContent = "";
  window.setTimeout(() => {
    $srLive.textContent = message;
  }, 30);
}

function toast(message) {
  $toast.textContent = message;
  $toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => $toast.classList.remove("is-visible"), 2800);
  announce(message);
}

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

function homeRing() {
  return `<div class="home-ring" aria-hidden="true">
    <svg viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="home-gld" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#f8e4af"/><stop offset=".48" stop-color="#e2b15d"/><stop offset="1" stop-color="#b8863b"/>
        </linearGradient>
        <radialGradient id="home-halo"><stop offset="0" stop-color="#e2b15d" stop-opacity=".19"/><stop offset="1" stop-color="#e2b15d" stop-opacity="0"/></radialGradient>
      </defs>
      <circle cx="110" cy="110" r="104" fill="url(#home-halo)"/>
      <circle cx="110" cy="110" r="91" fill="none" stroke="url(#home-gld)" stroke-width="2.6" stroke-dasharray="260 20 78 16 118 20 160 26 96 18" stroke-linecap="round" transform="rotate(-78 110 110)"/>
      <path d="M111 15 L119 60 L108 79 L129 111 L119 139 L137 172 L128 205" fill="none" stroke="#e2b15d" stroke-width="1.25" opacity=".55"/>
      <path d="M40 170 L64 137 L58 110 L75 89" fill="none" stroke="#e2b15d" stroke-width="1" opacity=".35"/>
      <circle cx="170" cy="58" r="2.4" fill="#f4d695"/><circle cx="46" cy="143" r="1.6" fill="#f4d695" opacity=".8"/>
      <circle cx="153" cy="177" r="1.5" fill="#f4d695" opacity=".65"/><circle cx="66" cy="36" r="1.3" fill="#f4d695" opacity=".45"/>
    </svg>
    <div class="home-glyph">史</div>
  </div>`;
}

function appBar() {
  return `<header class="app-bar">
    <button type="button" class="brand" data-action="nav-home" aria-label="時空修復局，返回首頁">
      <span class="seal" aria-hidden="true">史</span><span>時空修復局</span>
    </button>
    <button type="button" class="avatar-btn" data-action="nav-passport" aria-label="打開我的時空護照">修</button>
  </header>`;
}

function tabBar(active) {
  const items = [
    { id: "timeline", label: "時光軸", iconName: "compass" },
    { id: "studio", label: "修復台", iconName: "spark" },
    { id: "passport", label: "護照", iconName: "book" },
  ];
  return `<nav class="tabbar" aria-label="主要導覽">
    ${items
      .map(
        (item) => `<button type="button" class="tab ${active === item.id ? "is-active" : ""}" data-action="nav-${item.id}" ${active === item.id ? 'aria-current="page"' : ""}>
          ${icon(item.iconName)}<span>${item.label}</span>
        </button>`,
      )
      .join("")}
  </nav>`;
}

function flowBar(title, right = "") {
  return `<header class="flow-bar">
    <button type="button" class="icon-button" data-action="nav-timeline" aria-label="返回文明時光軸">${icon("chev-left")}</button>
    <p class="flow-title">${title}</p>
    <div class="flow-right">${right || '<span class="flow-spacer"></span>'}</div>
  </header>`;
}

function segs(total, filled, label = "進度") {
  const spans = Array.from(
    { length: total },
    (_, i) => `<span class="${i < filled ? "is-on" : ""}"></span>`,
  ).join("");
  return `<div class="progress-segs" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${filled}">${spans}</div>`;
}

/* ------------------------------------------------------------------ */
/* 路由與頁面                                                         */
/* ------------------------------------------------------------------ */

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, "").split("?")[0];
  const parts = raw.split("/").filter(Boolean);
  if (!parts.length) return { name: "home" };
  if (parts[0] === "home") return { name: "home" };
  if (["timeline", "studio", "passport"].includes(parts[0])) {
    return { name: parts[0] };
  }
  if (["quiz", "repair", "codex"].includes(parts[0]) && parts[1]) {
    return { name: parts[0], eraId: parts[1] };
  }
  return { name: "home" };
}

function pathOf(route) {
  if (route.name === "home") return "home";
  if (route.eraId) return `${route.name}/${route.eraId}`;
  return route.name;
}

function normalizeRoute(route) {
  if (!["quiz", "repair", "codex"].includes(route.name)) return route;
  const era = getEra(route.eraId);
  if (!era) return { name: "timeline" };
  if (!Logic.isEraUnlocked(state, era.id)) return { name: "timeline" };
  const station = Logic.stationOf(state, era.id);

  if (route.name === "quiz") {
    if (station.completed) return { name: "codex", eraId: era.id };
    if (Logic.isQuizComplete(state, era.id)) return { name: "repair", eraId: era.id };
  }
  if (route.name === "repair") {
    if (!Logic.isQuizComplete(state, era.id)) return { name: "quiz", eraId: era.id };
  }
  if (route.name === "codex") {
    if (!station.completed) {
      const action = Logic.nextActionForEra(state, era.id) || "quiz";
      return { name: action, eraId: era.id };
    }
  }
  return route;
}

function handleRoute() {
  const normalized = normalizeRoute(parseHash());
  const target = `#/${pathOf(normalized)}`;
  if (location.hash !== target) history.replaceState(null, "", target);

  const prev = session.route;
  const changed =
    !prev || prev.name !== normalized.name || prev.eraId !== normalized.eraId;

  if (changed) {
    session.route = normalized;
    if (normalized.name === "quiz") {
      const index = Logic.nextQuestionIndex(state, normalized.eraId) ?? 0;
      session.quiz = {
        eraId: normalized.eraId,
        index,
        selected: null,
        status: "idle",
        hintVisible: false,
      };
    } else {
      session.quiz = null;
    }
    if (normalized.name === "repair") {
      session.repair = {
        eraId: normalized.eraId,
        selectedPart: null,
        message: null,
      };
    } else {
      session.repair = null;
    }
    render({ scrollTop: true });
  } else {
    session.route = normalized;
    render();
  }
}

function go(path) {
  const target = `#/${path}`;
  if (location.hash === target) {
    handleRoute();
  } else {
    location.hash = target;
  }
}

function render(opts = {}) {
  const route = session.route || { name: "home" };
  const oldScroll = $app.scrollTop;
  let html = "";
  let title = APP_INFO.name;

  if (route.name === "home") {
    html = viewHome();
  } else if (route.name === "timeline") {
    html = viewTimeline();
    title = `文明時光軸｜${APP_INFO.name}`;
  } else if (route.name === "studio") {
    html = viewStudio();
    title = `修復台｜${APP_INFO.name}`;
  } else if (route.name === "passport") {
    html = viewPassport();
    title = `我的時空護照｜${APP_INFO.name}`;
  } else if (route.name === "quiz") {
    html = viewQuiz();
    title = `知多少｜${getEra(route.eraId)?.stationName || ""}｜${APP_INFO.name}`;
  } else if (route.name === "repair") {
    html = viewRepair();
    title = `修復小遊戲｜${getEra(route.eraId)?.stationName || ""}｜${APP_INFO.name}`;
  } else if (route.name === "codex") {
    html = viewCodex();
    title = `文物圖鑑｜${getEra(route.eraId)?.stationName || ""}｜${APP_INFO.name}`;
  } else {
    html = viewHome();
  }

  $app.innerHTML = html;
  document.title = title;
  $app.scrollTop = opts.scrollTop ? 0 : oldScroll;

  requestAnimationFrame(() => {
    const selector = opts.focusSelector;
    if (selector) {
      const el = $app.querySelector(selector);
      if (el) {
        el.focus({ preventScroll: true });
        if (opts.reveal) {
          el.scrollIntoView({
            block: "nearest",
            behavior: prefersReducedMotion() ? "auto" : "smooth",
          });
        }
      }
    } else if (opts.scrollTop) {
      const h = $app.querySelector("main h1");
      if (h) h.focus({ preventScroll: true });
    }
  });
}

/* ------------------------------------------------------------------ */
/* 首頁                                                               */
/* ------------------------------------------------------------------ */

function viewHome() {
  const summary = Logic.progressSummary(state);
  const done = summary.completed;
  const started = done > 0 || summary.correct > 0;
  const allDone = summary.allDone;
  const cta = allDone ? "查看我的時空護照" : started ? "繼續修復" : "開始修復";
  const lede = allDone
    ? "五件文物，全部修好！"
    : done > 0
      ? `尚有 ${TOTAL_ERAS - done} 件文物，等你修復。`
      : "五件文物，等你修復。";
  const bar = Array.from(
    { length: TOTAL_ERAS },
    (_, i) => `<span class="${i < done ? "is-on" : ""}"></span>`,
  ).join("");

  return `<div class="view theme-dark home-view">
    ${appBar()}
    <main id="main" class="page home-page" tabindex="-1">
      <section class="home-hero" aria-labelledby="home-title">
        ${homeRing()}
        <p class="eyebrow">見習修復員，歡迎你</p>
        <h1 id="home-title" tabindex="-1">中國歷史知多少</h1>
        <p class="home-sub">時空文物修復師</p>
        <p class="home-tag">穿越秦漢唐宋明，親手修復中華記憶</p>
      </section>
      <div class="home-bottom">
        <div class="progress-card">
          <div class="progress-top"><span>文明時光軸</span><span><b>${done}</b><span class="progress-den"> / ${TOTAL_ERAS}</span></span></div>
          <div class="progress-segs">${bar}</div>
          <p>${lede}</p>
        </div>
        <button type="button" class="btn btn-gold" data-action="home-start">${cta} ${icon("arrow")}</button>
      </div>
    </main>
    ${tabBar("timeline")}
  </div>`;
}

/* ------------------------------------------------------------------ */
/* 文明時光軸                                                         */
/* ------------------------------------------------------------------ */

function viewTimeline() {
  const cards = ERAS.map((era, index) => {
    const station = Logic.stationOf(state, era.id);
    const unlocked = Logic.isEraUnlocked(state, era.id);
    const status = station.completed
      ? "completed"
      : !unlocked
        ? "locked"
        : "current";
    const answered = Logic.answeredCountInEra(state, era.id);
    const placed = Logic.placedCountInEra(state, era.id);
    const touched = answered > 0 || placed > 0;
    const hk = HK_TAG[era.id];
    const iconOrState = status === "completed"
      ? `<span class="era-state is-done">${icon("check")} 已修復</span>`
      : status === "locked"
        ? `<span class="era-state is-locked">${icon("lock")} 未解鎖</span>`
        : `<span class="era-pill">${touched ? "繼續" : "進入"} ${icon("arrow")}</span>`;

    return `<li>
      <button type="button" class="era-card is-${status}" data-action="era-open" data-era="${era.id}" ${status === "locked" ? 'aria-disabled="true"' : ""} aria-label="${era.stationName}，${status === "completed" ? "已完成，重溫文物圖鑑" : status === "locked" ? "未解鎖" : touched ? "進行中，繼續修復" : "可以開始"}">
        <span class="stamp" aria-hidden="true">${era.char}</span>
        <span class="era-info">
          <span class="era-name">${era.stationName}</span>
          <span class="era-sub">${era.timelineSub}${hk ? `<span class="hk-tag">${hk}</span>` : ""}</span>
        </span>
        ${iconOrState}
      </button>
    </li>`;
  }).join("");

  return `<div class="view theme-light timeline-view">
    ${appBar()}
    <main id="main" class="page timeline-page" tabindex="-1">
      <header class="page-head">
        <p class="eyebrow">文明時光軸</p>
        <h1 tabindex="-1">選一個時代，開始修復</h1>
        <p class="sub">五件文物，五段中華記憶。</p>
      </header>
      <ol class="era-list">${cards}</ol>
      <p class="timeline-hint">每站：1 件文物 × 3 條問題 × 1 次修復</p>
    </main>
    ${tabBar("timeline")}
  </div>`;
}

/* ------------------------------------------------------------------ */
/* 修復台                                                             */
/* ------------------------------------------------------------------ */

function viewStudio() {
  const summary = Logic.progressSummary(state);
  if (summary.allDone) {
    return `<div class="view theme-light studio-view">
      ${appBar()}
      <main id="main" class="page studio-page" tabindex="-1">
        <header class="page-head">
          <p class="eyebrow">修復台</p>
          <h1 tabindex="-1">五件文物，全部修好！</h1>
          <p class="sub">你的文明時光軸已經完整亮起。</p>
        </header>
        <section class="studio-complete">
          <div class="big-check">${icon("check")}</div>
          <p>由秦到明，你已經完成五個時代的修復任務。</p>
          <button type="button" class="btn btn-gold" data-action="nav-passport">查看我的時空護照 ${icon("arrow")}</button>
        </section>
      </main>
      ${tabBar("studio")}
    </div>`;
  }

  const era = Logic.nextIncompleteEra(state);
  const station = Logic.stationOf(state, era.id);
  const next = Logic.nextActionForEra(state, era.id);
  const qDone = Logic.answeredCountInEra(state, era.id);
  const pDone = Logic.placedCountInEra(state, era.id);
  const qTotal = era.questions.length;
  const pTotal = era.repair.zones.length;
  const quizDone = Logic.isQuizComplete(state, era.id);

  const buttonLabel =
    next === "quiz"
      ? qDone > 0
        ? "繼續答題"
        : "開始修復"
      : next === "repair"
        ? pDone > 0
          ? "繼續修復"
          : "開始修復"
        : "查看文物圖鑑";

  const steps = [
    {
      n: 1,
      title: "知多少",
      desc: `${qTotal} 條問題`,
      state: quizDone ? "done" : qDone > 0 ? "active" : "todo",
      stateText: quizDone ? "已完成" : qDone > 0 ? `已答對 ${qDone} / ${qTotal}` : "未開始",
    },
    {
      n: 2,
      title: "動手修復",
      desc: "完成小遊戲",
      state: station.completed ? "done" : quizDone ? "active" : "todo",
      stateText: station.completed ? "已完成" : quizDone ? (pDone > 0 ? `已修復 ${pDone} / ${pTotal}` : "可以開始") : "完成答題後開始",
    },
    {
      n: 3,
      title: "文物圖鑑",
      desc: "解鎖文物卡",
      state: station.completed ? "done" : "todo",
      stateText: station.completed ? "已解鎖" : "完成修復後解鎖",
    },
  ];

  return `<div class="view theme-light studio-view">
    ${appBar()}
    <main id="main" class="page studio-page" tabindex="-1">
      <header class="page-head">
        <p class="eyebrow">修復台</p>
        <h1 tabindex="-1">下一件文物，等你修復</h1>
        <p class="sub">你的下一件文物，是${era.stationName}。</p>
      </header>
      <section class="studio-hero" aria-labelledby="studio-era-title">
        <div class="studio-stamp" aria-hidden="true">${era.char}</div>
        <div class="studio-hero-text">
          <p class="eyebrow">下一站</p>
          <h2 id="studio-era-title">${era.stationName}</h2>
          <p>${era.timelineSub}</p>
        </div>
      </section>
      <ol class="studio-steps">
        ${steps
          .map(
            (s) => `<li class="studio-step is-${s.state}">
              <span class="step-dot">${s.state === "done" ? icon("check") : s.n}</span>
              <span class="step-main"><span class="step-title">${s.title}</span><span class="step-desc">${s.desc}</span></span>
              <span class="step-state">${s.stateText}</span>
            </li>`,
          )
          .join("")}
      </ol>
      <p class="studio-tip">${icon("bulb")} 答錯不要緊：可以看提示再試，重點是理解，不是分數。</p>
      <button type="button" class="btn btn-gold" data-action="continue-next">${buttonLabel} ${icon("arrow")}</button>
    </main>
    ${tabBar("studio")}
  </div>`;
}

/* ------------------------------------------------------------------ */
/* 知多少答題                                                         */
/* ------------------------------------------------------------------ */

function viewQuiz() {
  const qState = session.quiz;
  const era = getEra(qState.eraId);
  const q = era.questions[qState.index];
  const status = qState.status;
  const chosen = qState.selected;
  const isCorrect = status === "correct";
  const isWrong = status === "wrong";
  const showHint = !isCorrect && qState.hintVisible;
  const isLast = qState.index === era.questions.length - 1;
  const completed = qState.index;

  const bars = Array.from(
    { length: era.questions.length },
    (_, i) => `<span class="${i < completed ? "is-on" : i === completed ? "is-current" : ""}"></span>`,
  ).join("");

  const options = q.options
    .map((label, i) => {
      let cls = "option";
      if (chosen === i && !isCorrect) cls += isWrong ? " is-wrong" : " is-selected";
      if (isCorrect && i === q.answer) cls += " is-correct";
      if (isCorrect && i !== q.answer) cls += " is-muted";
      const mark = isCorrect && i === q.answer
        ? `<span class="option-mark">${icon("check")}</span>`
        : isWrong && chosen === i
          ? `<span class="option-mark">${icon("close")}</span>`
          : "";
      return `<button type="button" class="${cls}" data-option="${i}" aria-pressed="${chosen === i}" ${isCorrect ? "disabled" : ""}>
        <span class="option-letter" aria-hidden="true">${"ABC"[i]}</span>
        <span class="option-text">${label}</span>
        ${mark}
      </button>`;
    })
    .join("");

  let feedback = "";
  if (isCorrect) {
    feedback = `<div class="quiz-feedback is-correct" id="quiz-feedback" role="status" tabindex="-1">
      <div class="feedback-head">${icon("check")} 答對了！</div>
      <p>${q.explanation}</p>
    </div>`;
  } else if (isWrong) {
    feedback = `<div class="quiz-feedback is-wrong" id="quiz-feedback" role="status" tabindex="-1">
      <div class="feedback-head">${icon("bulb")} 再想想！</div>
      <p>答錯不要緊。看看提示，再選一次。</p>
    </div>`;
  }

  const hint = showHint
    ? `<div class="hint-box" id="hint-box" tabindex="-1"><span class="hint-label">${icon("bulb")} 提示</span><p>${q.hint}</p></div>`
    : "";

  const buttonLabel = isCorrect ? (isLast ? "前往修復" : "下一題") : isWrong ? "再試一次" : "確認答案";
  const action = isCorrect ? "quiz-next" : "quiz-confirm";
  const disabled = !isCorrect && chosen === null ? "disabled" : "";

  return `<div class="view theme-light quiz-view">
    <header class="flow-bar">
      <button type="button" class="icon-button" data-action="nav-timeline" aria-label="返回文明時光軸">${icon("chev-left")}</button>
      <p class="flow-title">${era.stationName}</p>
      <span class="flow-pill">第 ${qState.index + 1} 題 / ${era.questions.length}</span>
    </header>
    <main id="main" class="page quiz-page" tabindex="-1">
      <div class="quiz-progress" role="progressbar" aria-label="答題進度" aria-valuemin="1" aria-valuemax="${era.questions.length}" aria-valuenow="${qState.index + 1}">${bars}</div>
      <section class="clue-card" aria-label="文物線索">
        <p class="eyebrow">文物線索</p>
        <p class="clue-text">${q.clue}</p>
        <span class="clue-watermark" aria-hidden="true">${era.char}</span>
      </section>
      <div class="quiz-meta">
        <p class="eyebrow">知多少 · Q${qState.index + 1}</p>
        ${isCorrect ? "" : `<button type="button" class="text-button" data-action="hint-toggle" aria-expanded="${showHint}" aria-controls="hint-box">${showHint ? "收起提示" : "需要提示？"}</button>`}
      </div>
      <h1 class="question-title" id="quiz-title" tabindex="-1">${promptHtml(q)}</h1>
      <div class="options" role="group" aria-labelledby="quiz-title">${options}</div>
      ${hint}
      ${feedback}
      <div class="quiz-foot">
        <p class="quiz-note">答錯不要緊：可以看提示再試，重點是理解，不是分數。</p>
        <button type="button" class="btn btn-gold" data-action="${action}" ${disabled}>${buttonLabel} ${icon("arrow")}</button>
      </div>
    </main>
  </div>`;
}

function selectOption(index) {
  const s = session.quiz;
  if (!s) return;
  const era = getEra(s.eraId);
  const q = era.questions[s.index];
  if (s.status === "correct") return;
  if (!Number.isInteger(index) || index < 0 || index >= q.options.length) return;
  s.selected = index;
  s.status = "selected";
  render({ focusSelector: `[data-option="${index}"]` });
}

function confirmQuiz() {
  const s = session.quiz;
  if (!s || s.selected === null) return;
  const era = getEra(s.eraId);
  const q = era.questions[s.index];

  if (s.selected === q.answer) {
    Logic.recordCorrectAnswer(state, era.id, q.id);
    state = saveState(state);
    s.status = "correct";
    s.hintVisible = false;
    render({ focusSelector: "#quiz-feedback", reveal: true });
    announce(`答對了。${q.explanation}`);
  } else {
    s.status = "wrong";
    s.hintVisible = true;
    render({ focusSelector: "#quiz-feedback", reveal: true });
    announce("答錯了。可以看提示再試。");
  }
}

function nextQuiz() {
  const s = session.quiz;
  if (!s) return;
  const era = getEra(s.eraId);
  const nextIndex = Logic.nextQuestionIndex(state, era.id);
  if (nextIndex === null) {
    go(`repair/${era.id}`);
  } else {
    s.index = nextIndex;
    s.selected = null;
    s.status = "idle";
    s.hintVisible = false;
    render({ scrollTop: true, focusSelector: "#quiz-title" });
  }
}

/* ------------------------------------------------------------------ */
/* 修復小遊戲                                                         */
/* ------------------------------------------------------------------ */

function getRepairDefaultNote(era, placed) {
  const total = era.repair.parts.length;
  return era.repair.type === "paint"
    ? `${era.repair.progressLabel}　·　已按色痕補回 ${placed} / ${total} 處${era.repair.layerLabel}`
    : `${era.repair.progressLabel}　·　已修復 ${placed} / ${total} 塊碎片`;
}

function realPhotoSection(era, variant = "codex") {
  const photo = era.codex.photo;
  if (!photo) return "";
  const isRepair = variant === "repair";
  const mediaClass =
    photo.aspect === "tall" ? "is-tall" : photo.aspect === "square" ? "is-square" : "is-wide";
  return `<section class="real-photo${isRepair ? " real-photo--repair" : ""}" aria-labelledby="real-photo-heading">
    <h2 class="real-photo__head" id="real-photo-heading">${icon("book")} 真實文物</h2>
    <figure class="real-photo__figure">
      <div class="real-photo__media ${mediaClass}">
        <img src="${photo.src}" alt="${photo.alt}" width="${photo.width}" height="${photo.height}" loading="${isRepair ? "eager" : "lazy"}" decoding="async">
      </div>
      <figcaption>
        <p class="real-photo__caption">${photo.caption}</p>
        <p class="real-photo__note">${photo.note}</p>
        <p class="real-photo__credit">圖片：${photo.credit}／<a href="${photo.sourceUrl}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>／<a href="${photo.licenseUrl}" target="_blank" rel="noopener noreferrer">${photo.license}</a>（經裁切及壓縮）</p>
      </figcaption>
    </figure>
  </section>`;
}

function viewRepair() {
  const s = session.repair;
  const era = getEra(s.eraId);
  const station = Logic.stationOf(state, era.id);
  const placed = Logic.placedCountInEra(state, era.id);
  const total = era.repair.parts.length;
  const complete = station.completed;
  const selected = s.selectedPart;
  const usedParts = new Set(Object.values(station.slots));
  const isPlace = era.repair.type === "place";

  const board = isPlace ? buildPlaceBoard(era, station) : "";
  const art = era.repair.type === "paint"
    ? paintArtifact(era, station.slots, era.repair.parts, !complete)
    : board;

  const tray = isPlace
    ? buildPieceTray(era, usedParts, selected, complete)
    : buildPaintTray(era, usedParts, selected, complete);

  const ring = flowBar(
    era.stationName,
    `<span class="flow-pill">修復 ${placed} / ${total}</span>`,
  );

  const doneCredit = isPlace
    ? "互動修復為教學示意；上方為真實文物照片。"
    : "互動補色按出土顏料痕跡設計，屬教學示意；並非個別文物的完整復原。上方為真實文物照片。";
  const ariaCurrent = complete
    ? `<div class="repair-complete" role="status">
        <div class="done-check">${icon("check")}</div>
        <div>
          <h2 id="repair-done-title" tabindex="-1">修復完成！</h2>
          <p>${era.repair.completeText}</p>
        </div>
      </div>
      ${realPhotoSection(era, "repair")}
      <button type="button" class="btn btn-gold repair-done-btn" data-action="repair-to-codex">查看文物圖鑑 ${icon("arrow")}</button>
      <p class="repair-credit">${doneCredit}</p>`
    : `<div class="tray-wrap">
        <p class="tray-label">${isPlace ? `${total} 塊不規則碎片・按紋路與形狀配對` : `選一種${era.repair.colorWord}，再點對應色痕；也可以直接拖放`}</p>
        ${tray}
      </div>
      <div class="repair-progress"><span>修復進度</span>${segs(total, placed, "修復進度")}<b>${placed} / ${total}</b></div>
      <p class="repair-credit">${isPlace ? "點選碎片再點位置，或直接拖放。拼錯不要緊，可以再試。" : `先看色痕，再選${era.repair.colorWord}；點選再點位置，或直接拖放。配錯不要緊，可以再試。`}</p>`;

  const defaultNote = getRepairDefaultNote(era, placed);
  const message = s.message?.text || defaultNote;

  return `<div class="view theme-dark repair-view">
    ${ring}
    <main id="main" class="page repair-page" tabindex="-1">
      <section class="repair-head">
        <p class="eyebrow">修復小遊戲</p>
        <h1 tabindex="-1" id="repair-title">${era.repair.heading}</h1>
        <p>${era.repair.instruction}</p>
      </section>
      <div class="arena-wrap">
        <div class="arena ${complete ? "is-complete" : ""} ${selected ? "has-selection" : ""}">${art}</div>
        ${complete ? "" : `<p class="arena-note ${s.message?.type || ""}" id="arena-note" role="status" aria-live="polite" tabindex="-1">${message}</p>`}
      </div>
      <div class="repair-body">${ariaCurrent}</div>
    </main>
  </div>`;
}

function buildPaintTray(era, usedParts, selected, complete) {
  return `<div class="paint-tray" role="group" aria-label="${era.repair.colorWord}碎片">
    ${era.repair.parts
      .map((part) => {
        const used = usedParts.has(part.id);
        return `<button type="button" class="paint-chip ${used ? "is-used" : ""} ${selected === part.id ? "is-selected" : ""}" data-part="${part.id}" aria-pressed="${selected === part.id}" aria-label="${part.label}色彩碎片${used ? "，已使用" : "，先點選再點位置，或直接拖放"}" ${used || complete ? "disabled" : ""}>
          <span class="swatch" style="--pigment:${part.color}" aria-hidden="true"></span>
          <span class="chip-label">${part.label}</span>
          ${used ? `<span class="chip-check" aria-hidden="true">${icon("check")}</span>` : ""}
        </button>`;
      })
      .join("")}
  </div>`;
}

function buildPieceTray(era, usedParts, selected, complete) {
  return `<div class="piece-tray" role="group" aria-label="文物碎片">
    ${era.repair.parts
      .map((part) => {
        const used = usedParts.has(part.id);
        return `<button type="button" class="piece-btn ${used ? "is-used" : ""} ${selected === part.id ? "is-selected" : ""}" data-part="${part.id}" aria-pressed="${selected === part.id}" aria-label="${part.label}${used ? "，已使用" : "，先點選再點位置，或直接拖放"}" ${used || complete ? "disabled" : ""}>
          <span class="piece-art" aria-hidden="true">${pieceArtifact(era, part.id)}</span>
          ${used ? `<span class="chip-check" aria-hidden="true">${icon("check")}</span>` : ""}
        </button>`;
      })
      .join("")}
  </div>`;
}

function buildPlaceBoard(era, station) {
  const { width, height } = era.repair.puzzle;
  const maxWidth = Math.min(340, Math.round(320 * width / height));
  return `<div class="puzzle-board-frame" style="max-width:${maxWidth}px;aspect-ratio:${width} / ${height}">
    ${puzzleBoard(era, station.slots)}
  </div>`;
}

function selectPart(partId) {
  const s = session.repair;
  if (!s) return;
  const era = getEra(s.eraId);
  const station = Logic.stationOf(state, era.id);
  if (station.completed) return;
  const part = era.repair.parts.find((p) => p.id === partId);
  if (!part || Object.values(station.slots).includes(partId)) return;
  s.selectedPart = s.selectedPart === partId ? null : partId;
  s.message = s.selectedPart
    ? {
        type: "info",
        text:
          era.repair.type === "paint"
            ? `已選取「${part.label}」。點一下文物上有對應淡色痕的位置，或直接拖放。`
            : `已選取「${part.label}」。點一下文物上虛線的位置，或直接拖放。`,
      }
    : null;
  render({ focusSelector: `[data-part="${partId}"]` });
}

function repairErrorMessage(reason, part, era, zoneId) {
  if (reason === "wrong-slot") {
    if (era.repair.type === "paint") {
      const target = era.repair.parts.find((p) => p.target === zoneId);
      return target
        ? `這個位置的色痕示意是「${target.label}」，對照淡色痕再試一次吧。`
        : "這個位置的色痕和顏料不相配，再對照淡色痕試一次吧。";
    }
    return "這塊拼不上這個位置，再觀察一下圖案的形狀吧。";
  }
  if (reason === "filled") return "這個位置已經修好了，試試其他位置。";
  if (reason === "used") return "這塊碎片已經放好了。";
  if (reason === "completed") return "這件文物已經修復完成！";
  return "未能放置，請再試一次。";
}

function attemptPlace(partId, zoneId) {
  const s = session.repair;
  if (!s) return;
  const era = getEra(s.eraId);
  const station = Logic.stationOf(state, era.id);
  const part = era.repair.parts.find((p) => p.id === partId);
  if (!part) return;

  // 先清除拖放高亮
  document.querySelectorAll(".drop-hover").forEach((el) => el.classList.remove("drop-hover"));

  const before = station.completed;
  const result = Logic.placePart(state, era.id, zoneId, partId, Date.now());

  if (!result.ok) {
    s.message = { type: "warn", text: repairErrorMessage(result.reason, part, era, zoneId) };
  render({ focusSelector: "#arena-note", reveal: true });
    announce(s.message.text);
    return;
  }

  state = saveState(state);
  s.selectedPart = null;
  if (result.completed && !before) {
    s.message = null;
    render({ focusSelector: "#repair-done-title", reveal: true });
    announce(`修復完成！${era.repair.completeText}`);
    return;
  }

  const placed = Logic.placedCountInEra(state, era.id);
  s.message =
    era.repair.type === "paint"
      ? {
          type: "success",
          text: `已按色痕補回 ${placed} / ${era.repair.parts.length} 處${era.repair.layerLabel}。`,
        }
      : {
          type: "success",
          text: `已修復 ${placed} / ${era.repair.parts.length} 塊碎片。`,
        };
  const nextPart = $app.querySelector("[data-part]:not(:disabled)");
  const selector = nextPart ? `[data-part="${nextPart.dataset.part}"]` : "#arena-note";
  render({ focusSelector: selector });
  announce(s.message.text);
}

function handleZoneClick(zoneId) {
  const s = session.repair;
  if (!s) return;
  const era = getEra(s.eraId);
  const station = Logic.stationOf(state, era.id);
  if (station.completed) return;
  if (!s.selectedPart) {
    s.message = { type: "info", text: `先選一塊${era.repair.colorWord || "顏料"}／碎片，再點這個位置。` };
    render({ focusSelector: "#arena-note", reveal: true });
    announce(s.message.text);
    return;
  }
  attemptPlace(s.selectedPart, zoneId);
}

/* ------------------------------------------------------------------ */
/* 文物圖鑑                                                           */
/* ------------------------------------------------------------------ */

function viewCodex() {
  const route = session.route;
  const era = getEra(route.eraId);
  const completed = Logic.completedCount(state);
  const c = era.codex;
  const station = Logic.stationOf(state, era.id);

  const facts = c.facts.map((f) => `<li>${f}</li>`).join("");
  const hk = c.hk
    ? `<div class="today-box hk-box">
        <p class="today-label">${icon("compass")} ${c.hk.title}</p>
        <p>${c.hk.text}</p>
      </div>`
    : "";

  return `<div class="view theme-light codex-view">
    <header class="flow-bar">
      <button type="button" class="icon-button" data-action="nav-timeline" aria-label="返回文明時光軸">${icon("chev-left")}</button>
      <p class="flow-title">文物圖鑑</p>
      <span class="flow-pill">${icon("check")} 已修復 ${completed} 件</span>
    </header>
    <main id="main" class="page codex-page" tabindex="-1">
      <div class="done-banner" aria-hidden="true"><span class="done-tick">${icon("check")}</span><span>修復完成</span></div>
      <article class="codex-card">
        <div class="codex-head">
          <div class="artifact-frame" role="img" aria-label="${c.title}的互動修復示意圖，並非文物照片或考古復原圖">${fullArtifact(era)}</div>
          <div class="codex-titles">
            <p class="eyebrow">${c.eyebrow}</p>
            <h1 tabindex="-1">${c.title}</h1>
            <div class="tags">${c.tags.map((t) => `<span>${t}</span>`).join("")}</div>
          </div>
        </div>
        <div class="codex-body">
          ${realPhotoSection(era)}
          <h2 class="subhead">你知道嗎？</h2>
          <ul class="facts">${facts}</ul>
          <div class="today-box">
            <p class="today-label">${icon("spark")} 今日連線</p>
            <p>${c.today}</p>
          </div>
          ${hk}
          <p class="source">資料來源：${c.source}　｜　互動修復為教學示意</p>
        </div>
      </article>
      <div class="codex-foot">
        <p class="collected-note">已收藏進你的文明時光軸。</p>
        <button type="button" class="btn btn-gold" data-action="nav-passport">收進時空護照 ${icon("arrow")}</button>
        <button type="button" class="text-link" data-action="nav-timeline">返回文明時光軸</button>
      </div>
    </main>
  </div>`;
}

/* ------------------------------------------------------------------ */
/* 我的時空護照                                                       */
/* ------------------------------------------------------------------ */

function viewPassport() {
  const summary = Logic.progressSummary(state);
  const recent = Logic.recentlyCompleted(state);
  const nodes = ERAS.map((era) => {
    const station = Logic.stationOf(state, era.id);
    const unlocked = Logic.isEraUnlocked(state, era.id);
    const touched = Logic.answeredCountInEra(state, era.id) > 0 || Logic.placedCountInEra(state, era.id) > 0;
    let cls = "";
    let stateText = "未解鎖";
    if (station.completed) {
      cls = "is-done";
      stateText = "已修復";
    } else if (unlocked) {
      cls = "is-current";
      stateText = touched ? "進行中" : "下一站";
    }
    return `<button type="button" class="pass-node ${cls}" data-action="passport-era" data-era="${era.id}" ${station.completed || unlocked ? "" : 'aria-disabled="true"'} aria-label="${era.stationName}，${stateText}">
      <span class="pass-circle" aria-hidden="true">${era.char}</span>
      <span class="pass-state">${stateText}</span>
      <span class="pass-sub">${era.passportLabel}</span>
    </button>`;
  }).join("");

  let recentHtml = "";
  if (recent) {
    recentHtml = `<button type="button" class="recent-card" data-action="passport-recent" data-era="${recent.id}" aria-label="最近修復：${recent.stationName}，重溫文物圖鑑">
      <span class="recent-stamp" aria-hidden="true">${recent.char}</span>
      <span class="recent-info"><span class="recent-label">最近修復</span><span class="recent-name">${recent.stationName}</span><span class="recent-tag">✦ 已完成修復</span></span>
      <span class="recent-chev" aria-hidden="true">${icon("chev-right")}</span>
    </button>`;
  } else {
    recentHtml = `<div class="recent-empty">
      <span class="recent-empty-icon" aria-hidden="true">${icon("spark")}</span>
      <div><strong>你的時光護照仍空白</strong><p>由第一站「秦・兵馬俑」開始，累積第一篇修復紀錄。</p></div>
      <button type="button" class="text-button" data-action="continue-next">開始第一站 →</button>
    </div>`;
  }

  const shareDisabled = summary.completed === 0;
  const shareHint = shareDisabled
    ? "完成第一件文物後，就可以生成分享卡。"
    : "分享卡不會顯示你的真實姓名。";
  const anyProgress = summary.correct > 0 || summary.completed > 0;

  return `<div class="view theme-dark passport-view">
    ${appBar()}
    <main id="main" class="page passport-page" tabindex="-1">
      <header class="passport-head">
        <p class="eyebrow">我的文明時光軸</p>
        <h1 tabindex="-1">我的時空護照</h1>
        <p>${summary.completed > 0 ? `見習修復員，你已修復了 ${summary.completed} 件文物。` : "見習修復員，你的修復旅程正等待開始。"}</p>
      </header>
      <div class="stats">
        <div class="stat"><div class="stat-n">${summary.completed}<small> / ${TOTAL_ERAS}</small></div><div class="stat-l">已修復文物</div></div>
        <div class="stat"><div class="stat-n">${summary.correct}<small> 題</small></div><div class="stat-l">已答對「知多少」</div></div>
      </div>
      <section class="passport-strip" aria-labelledby="passport-strip-title">
        <div class="strip-top"><span id="passport-strip-title">文明足跡</span><em>秦 · 漢 · 唐 · 宋 · 明</em></div>
        <div class="nodes">${nodes}</div>
      </section>
      ${recentHtml}
      <p class="passport-quote">每一道裂痕，都是文明走過的證明。<br>修好它，也把故事傳下去。</p>
      <div class="passport-foot">
        <button type="button" class="btn btn-gold" data-action="passport-share" ${shareDisabled ? "disabled" : ""} aria-describedby="share-hint">分享我的修復成果 ${icon("arrow")}</button>
        <p class="share-hint" id="share-hint">${shareHint}</p>
        <div class="passport-tools">
          ${anyProgress ? `<button type="button" class="text-link" data-action="reset-open">${icon("restart")} 重設旅程</button>` : `<span>作品版本 ${APP_INFO.version}</span>`}
        </div>
      </div>
    </main>
    ${tabBar("passport")}
  </div>`;
}

/* ------------------------------------------------------------------ */
/* 分享卡與重設旅程對話框                                             */
/* ------------------------------------------------------------------ */

function shareText(summary) {
  const completedNames = ERAS.filter((era) => Logic.stationOf(state, era.id).completed)
    .map((era) => era.stationName)
    .join("、");
  return `我在《中國歷史知多少：時空文物修復師》修復了 ${summary.completed} / ${TOTAL_ERAS} 件文物。${completedNames ? `已修復：${completedNames}。` : ""}一起穿越秦漢唐宋明，親手修復中華記憶！`;
}

async function copyText(value) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // 下文使用舊式複製方法。
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = value;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

function openDialog(html) {
  $modalRoot.innerHTML = html;
  const dialog = $modalRoot.querySelector("dialog");
  if (!dialog) return null;
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (dialog.isConnected) dialog.remove();
  });
  dialog.showModal();
  const heading = dialog.querySelector("h2");
  if (heading) {
    heading.setAttribute("tabindex", "-1");
    requestAnimationFrame(() => heading.focus({ preventScroll: true }));
  }
  return dialog;
}

function openShareDialog() {
  const summary = Logic.progressSummary(state);
  if (summary.completed === 0) {
    toast("完成第一件文物後，就可以生成分享卡。");
    return;
  }
  const shareData = {
    completed: summary.completed,
    correct: summary.correct,
    total: TOTAL_ERAS,
    totalQuestions: summary.totalQuestions,
    eras: ERAS.map((era) => ({
      char: era.char,
      label: era.passportLabel,
      completed: Logic.stationOf(state, era.id).completed,
    })),
  };
  const text = shareText(summary);
  const html = `<dialog class="modal share-modal" aria-labelledby="share-title">
    <div class="modal-inner">
      <div class="modal-top">
        <div><p class="modal-eyebrow">文明時光軸</p><h2 id="share-title">我的時空護照</h2></div>
        <button type="button" class="modal-close" data-modal-close aria-label="關閉分享卡">${icon("close")}</button>
      </div>
      <div class="share-preview"><canvas id="share-canvas" width="1080" height="1350" role="img" aria-label="我的時空護照分享卡預覽：已修復 ${summary.completed} / ${TOTAL_ERAS} 件文物"></canvas></div>
      <p class="share-privacy">${icon("lock")} 分享卡只會顯示修復進度，不會顯示你的真實姓名。</p>
      <p class="share-status" id="share-status" role="status" aria-live="polite"></p>
      <div class="modal-actions">
        <button type="button" class="btn btn-gold" id="share-download">${icon("download")} 下載分享卡</button>
        <button type="button" class="btn btn-outline" id="share-native" hidden>${icon("share")} 分享…</button>
        <button type="button" class="btn btn-ghost" id="share-copy">${icon("copy")} 複製分享文字</button>
      </div>
    </div>
  </dialog>`;

  const dialog = openDialog(html);
  if (!dialog) return;
  const canvas = dialog.querySelector("#share-canvas");
  drawShareCard(canvas, shareData);
  const shareStatus = dialog.querySelector("#share-status");
  const setShareStatus = (message) => {
    if (shareStatus) shareStatus.textContent = message;
  };

  const download = dialog.querySelector("#share-download");
  download.addEventListener("click", () => {
    const link = document.createElement("a");
    link.download = "我的時空護照-中國歷史知多少.png";
    link.href = canvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    link.remove();
    setShareStatus("已開始下載分享卡（PNG，1080 × 1350）。");
  });

  const copyBtn = dialog.querySelector("#share-copy");
  copyBtn.addEventListener("click", async () => {
    const ok = await copyText(text);
    setShareStatus(ok ? "已複製分享文字。" : "未能自動複製，請長按選取分享文字。");
  });

  const native = dialog.querySelector("#share-native");
  if (navigator.share && typeof File !== "undefined") {
    canvas.toBlob((blob) => {
      if (!blob) return;
      try {
        const file = new File([blob], "我的時空護照-中國歷史知多少.png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          native.hidden = false;
          native.addEventListener("click", async () => {
            try {
              await navigator.share({
                files: [file],
                title: "我的時空護照｜中國歷史知多少",
                text,
              });
            } catch (err) {
              if (err?.name !== "AbortError") {
                setShareStatus("未能分享，請嘗試下載分享卡。");
              }
            }
          });
        }
      } catch {
        native.hidden = true;
      }
    }, "image/png");
  }
}

function openResetDialog() {
  const html = `<dialog class="modal reset-modal" aria-labelledby="reset-title">
    <div class="modal-inner">
      <div class="modal-top">
        <div><p class="modal-eyebrow">重新開始</p><h2 id="reset-title">清除所有修復進度？</h2></div>
        <button type="button" class="modal-close" data-modal-close aria-label="取消重設">${icon("close")}</button>
      </div>
      <p class="reset-text">你的答題紀錄、修復進度與時光護照都會被清除。這個動作無法復原。</p>
      <div class="modal-actions">
        <button type="button" class="btn btn-danger" id="reset-confirm">${icon("restart")} 清除進度</button>
        <button type="button" class="btn btn-outline" data-modal-close>取消</button>
      </div>
    </div>
  </dialog>`;
  const dialog = openDialog(html);
  if (!dialog) return;
  dialog.querySelector("#reset-confirm").addEventListener("click", () => {
    state = saveState(Logic.createInitialState());
    dialog.close();
    toast("已重新開始旅程。");
    go("home");
  });
}

/* ------------------------------------------------------------------ */
/* 對話框事件                                                         */
/* ------------------------------------------------------------------ */

$modalRoot.addEventListener("click", (event) => {
  const closer = event.target.closest("[data-modal-close]");
  if (closer) {
    const dialog = closer.closest("dialog");
    if (dialog) dialog.close();
  }
});

/* ------------------------------------------------------------------ */
/* 點擊與鍵盤事件                                                     */
/* ------------------------------------------------------------------ */

function handleAction(action, el) {
  switch (action) {
    case "nav-home":
      go("home");
      break;
    case "nav-timeline":
      go("timeline");
      break;
    case "nav-studio":
      go("studio");
      break;
    case "nav-passport":
      go("passport");
      break;
    case "home-start": {
      const summary = Logic.progressSummary(state);
      if (summary.allDone) go("passport");
      else go("timeline");
      break;
    }
    case "era-open": {
      const era = getEra(el.dataset.era);
      if (!era) return;
      if (!Logic.isEraUnlocked(state, era.id)) {
        toast("先完成上一站，時光軸就會亮起。");
        return;
      }
      const next = Logic.nextActionForEra(state, era.id);
      if (next) go(`${next}/${era.id}`);
      break;
    }
    case "continue-next": {
      const next = Logic.nextAction(state);
      if (next.kind === "all-done") go("passport");
      else go(`${next.kind}/${next.eraId}`);
      break;
    }
    case "quiz-confirm":
      confirmQuiz();
      break;
    case "quiz-next":
      nextQuiz();
      break;
    case "hint-toggle": {
      const s = session.quiz;
      if (!s || s.status === "correct") return;
      s.hintVisible = !s.hintVisible;
      render({ focusSelector: '[data-action="hint-toggle"]' });
      break;
    }
    case "repair-to-codex": {
      const eraId = session.route?.eraId;
      if (eraId) go(`codex/${eraId}`);
      break;
    }
    case "passport-era": {
      const era = getEra(el.dataset.era);
      if (!era) return;
      const station = Logic.stationOf(state, era.id);
      if (station.completed) {
        go(`codex/${era.id}`);
      } else if (Logic.isEraUnlocked(state, era.id)) {
        const next = Logic.nextActionForEra(state, era.id);
        if (next) go(`${next}/${era.id}`);
      } else {
        toast("完成上一站，就會解鎖這個時代。");
      }
      break;
    }
    case "passport-recent": {
      const era = getEra(el.dataset.era);
      if (era) go(`codex/${era.id}`);
      break;
    }
    case "passport-share":
      openShareDialog();
      break;
    case "reset-open":
      openResetDialog();
      break;
    default:
      break;
  }
}

function handleAppClick(event) {
  if (suppressNextClick) {
    suppressNextClick = false;
    window.clearTimeout(suppressClickTimer);
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  const actionEl = event.target.closest("[data-action]");
  if (actionEl) {
    event.preventDefault();
    handleAction(actionEl.dataset.action, actionEl);
    return;
  }
  const optionEl = event.target.closest("[data-option]");
  if (optionEl) {
    selectOption(Number(optionEl.dataset.option));
    return;
  }
  const partEl = event.target.closest("[data-part]");
  if (partEl) {
    if (!partEl.disabled) selectPart(partEl.dataset.part);
    return;
  }
  const zoneEl = event.target.closest("[data-dropzone]");
  if (zoneEl) {
    handleZoneClick(zoneEl.dataset.dropzone);
  }
}

function handleKeyDown(event) {
  if (event.key !== "Enter" && event.key !== " ") return;
  const target = event.target;
  if (!(target instanceof Element)) return;
  if (target.closest("button, a, input, textarea, select")) return;
  const actionable = target.closest("[data-dropzone][tabindex]");
  if (actionable) {
    event.preventDefault();
    actionable.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  }
}

/* ------------------------------------------------------------------ */
/* 拖放：Pointer Events（同時支援滑鼠、觸控與鍵盤點選）                 */
/* ------------------------------------------------------------------ */

function createDragGhost(el) {
  const ghost = el.cloneNode(true);
  ghost.classList.add("drag-ghost");
  ghost.removeAttribute("data-part");
  ghost.removeAttribute("data-action");
  ghost.removeAttribute("aria-label");
  ghost.setAttribute("aria-hidden", "true");
  ghost.tabIndex = -1;
  document.body.appendChild(ghost);
  return ghost;
}

function clearDropHover() {
  document.querySelectorAll(".drop-hover").forEach((el) => el.classList.remove("drop-hover"));
}

function highlightDropAt(x, y) {
  clearDropHover();
  const el = document.elementFromPoint(x, y);
  const zone = el?.closest?.("[data-dropzone]");
  if (zone) zone.classList.add("drop-hover");
}

function onPointerDown(event) {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  const part = event.target.closest?.("[data-part]");
  if (!part || part.disabled || session.route?.name !== "repair") return;
  dragState = {
    el: part,
    partId: part.dataset.part,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    moved: false,
    ghost: null,
  };
}

function onPointerMove(event) {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  const dx = event.clientX - dragState.startX;
  const dy = event.clientY - dragState.startY;
  if (!dragState.moved && Math.hypot(dx, dy) > 6) {
    dragState.moved = true;
    dragState.ghost = createDragGhost(dragState.el);
    document.body.classList.add("is-dragging");
  }
  if (!dragState.moved) return;
  event.preventDefault();
  if (dragState.ghost) {
    dragState.ghost.style.left = `${event.clientX}px`;
    dragState.ghost.style.top = `${event.clientY}px`;
  }
  highlightDropAt(event.clientX, event.clientY);
}

function finishDrag(event, cancelled = false) {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  const { moved, ghost, partId } = dragState;
  let zone = null;
  if (moved && !cancelled) {
    const el = document.elementFromPoint(event.clientX, event.clientY);
    zone = el?.closest?.("[data-dropzone]")?.dataset.dropzone || null;
  }
  if (ghost) ghost.remove();
  document.body.classList.remove("is-dragging");
  clearDropHover();
  dragState = null;
  if (moved) {
    // 阻止拖放完成後瀏覽器再派發 click。
    suppressNextClick = true;
    window.clearTimeout(suppressClickTimer);
    suppressClickTimer = window.setTimeout(() => {
      suppressNextClick = false;
    }, 80);
    if (zone) attemptPlace(partId, zone);
  }
}

function onPointerUp(event) {
  finishDrag(event);
}

function onPointerCancel(event) {
  finishDrag(event, true);
}

/* ------------------------------------------------------------------ */
/* 啟動                                                               */
/* ------------------------------------------------------------------ */

function init() {
  if (!location.hash || location.hash === "#") {
    history.replaceState(null, "", "#/home");
  }
  window.addEventListener("hashchange", handleRoute);
  $app.addEventListener("click", handleAppClick);
  const skipLink = document.querySelector(".skip-link");
  if (skipLink) {
    skipLink.addEventListener("click", (event) => {
      event.preventDefault();
      const main = document.getElementById("main");
      if (main) main.focus({ preventScroll: false });
    });
  }
  document.addEventListener("keydown", handleKeyDown);
  document.addEventListener("pointerdown", onPointerDown);
  document.addEventListener("pointermove", onPointerMove, { passive: false });
  document.addEventListener("pointerup", onPointerUp);
  document.addEventListener("pointercancel", onPointerCancel);
  window.addEventListener("blur", () => {
    if (dragState) {
      if (dragState.ghost) dragState.ghost.remove();
      document.body.classList.remove("is-dragging");
      clearDropHover();
      dragState = null;
    }
  });

  if (
    "serviceWorker" in navigator &&
    (location.protocol === "https:" ||
      location.hostname === "localhost" ||
      location.hostname === "127.0.0.1")
  ) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  handleRoute();
}

init();
