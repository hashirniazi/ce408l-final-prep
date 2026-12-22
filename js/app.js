import { overviewModule } from "./data/overview.js";
import { lab1Module } from "./data/lab1_omp_mpi.js";
import { lab3Module } from "./data/lab3_iam.js";
import { lab4Module } from "./data/lab4_ec2_s3.js";
import { lab5Module } from "./data/lab5_vpc_nat.js";
import { lab6Module } from "./data/lab6_alb_asg.js";
import { lab7Module } from "./data/lab7_serverless.js";
import { lab89Module } from "./data/lab8_9_deploy.js";
import { lab10Module } from "./data/lab10_terraform.js";
import { mockExamModule } from "./data/mock_exam.js";
import { renderMcqSection, renderShortLongSection, escapeHtml } from "./quiz.js";
import { mountInteractive } from "./interactives.js";

const MODULES = [
  overviewModule,
  lab1Module,
  lab3Module,
  lab4Module,
  lab5Module,
  lab6Module,
  lab7Module,
  lab89Module,
  lab10Module,
  mockExamModule,
];

const STORAGE_KEY = "ce408l_final_prep_answers_v1";
const TAB_KEY = "ce408l_final_prep_active_tab_v1";

let answers = loadAnswers();
let activeId = localStorage.getItem(TAB_KEY) || MODULES[0].id;
if (!MODULES.some((m) => m.id === activeId)) activeId = MODULES[0].id;
let examSignalOnly = false;

// Mock timer state
let timerSeconds = 120 * 60;
let timerInterval = null;

function loadAnswers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveAnswers() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
}

function getModuleStats(mod) {
  const total = (mod.mcqs || []).length;
  let correct = 0;
  let answered = 0;
  (mod.mcqs || []).forEach((q) => {
    const p = answers[`${mod.id}:${q.id}`];
    if (p !== undefined) {
      answered++;
      if (p === q.answer) correct++;
    }
  });
  return { total, correct, answered };
}

function updateGlobalProgress() {
  let totalAll = 0;
  let correctAll = 0;
  MODULES.forEach((m) => {
    const s = getModuleStats(m);
    totalAll += s.total;
    correctAll += s.correct;
  });
  document.getElementById("overall-score-label").textContent = `${correctAll} / ${totalAll} MCQs`;
  const pct = totalAll ? Math.round((correctAll / totalAll) * 100) : 0;
  document.getElementById("overall-progress-bar").style.width = `${pct}%`;

  const cur = MODULES.find((m) => m.id === activeId);
  if (cur) {
    const s = getModuleStats(cur);
    document.getElementById("tab-quiz-badge").textContent = s.total ? `${s.correct} / ${s.total}` : "Guide";
  }
}

function renderSidebar() {
  const nav = document.getElementById("tab-nav");
  nav.innerHTML = "";

  let lastGroup = "";
  MODULES.forEach((mod) => {
    if (mod.group && mod.group !== lastGroup) {
      lastGroup = mod.group;
      const g = document.createElement("div");
      g.className = "tab-group-label";
      g.textContent = mod.group;
      nav.appendChild(g);
    }
    const stats = getModuleStats(mod);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tab-item ${mod.id === activeId ? "active" : ""}`;
    const scoreTxt = stats.total ? `${stats.correct}/${stats.total}` : "—";
    const doneCls = stats.total && stats.correct === stats.total ? "done" : "";
    btn.innerHTML = `
      <span class="tab-left">
        <span class="tab-num">${escapeHtml(mod.num)}</span>
        <span class="tab-title-txt">${escapeHtml(mod.shortTitle)}</span>
      </span>
      <span class="tab-score ${doneCls}">${scoreTxt}</span>
    `;
    btn.addEventListener("click", () => {
      activeId = mod.id;
      localStorage.setItem(TAB_KEY, activeId);
      document.getElementById("sidebar").classList.remove("open");
      renderAll();
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    nav.appendChild(btn);
  });
}

function applyExamSignalFilter() {
  document.querySelectorAll("[data-concept-card]").forEach((el) => {
    if (!examSignalOnly) {
      el.classList.remove("dimmed");
    } else if (el.dataset.examSignal === "true") {
      el.classList.remove("dimmed");
    } else {
      el.classList.add("dimmed");
    }
  });
}

function renderContent() {
  const idx = MODULES.findIndex((m) => m.id === activeId);
  const mod = MODULES[idx];

  document.getElementById("topbar-title").textContent = mod.title;
  const weightEl = document.getElementById("topbar-weight");
  weightEl.textContent = mod.weightLabel;
  weightEl.className = `pill ${mod.weightClass || "pill-amber"}`;

  const timerPill = document.getElementById("mock-timer-pill");
  if (mod.id === "mock-exam") timerPill.classList.remove("hidden");
  else timerPill.classList.add("hidden");

  document.getElementById("prev-tab-btn").disabled = idx === 0;
  document.getElementById("next-tab-btn").disabled = idx === MODULES.length - 1;
  document.getElementById("footer-step-label").textContent = `Tab ${idx + 1} of ${MODULES.length} · ${mod.shortTitle}`;

  const content = document.getElementById("content");
  content.innerHTML = "";

  // Hero
  const hero = document.createElement("div");
  hero.className = "hero";
  hero.innerHTML = `
    <div class="hero-top">
      <span class="pill ${mod.weightClass || "pill-amber"}">${escapeHtml(mod.weightLabel)}</span>
      ${(mod.sources || []).map((s) => `<span class="pill pill-cyan">${escapeHtml(s)}</span>`).join("")}
    </div>
    <h2>${escapeHtml(mod.title)}</h2>
    <p>${mod.summary}</p>
  `;
  content.appendChild(hero);

  // Optional stats row
  if (mod.stats && mod.stats.length) {
    const sg = document.createElement("div");
    sg.className = `grid-${Math.min(4, mod.stats.length)}`;
    sg.innerHTML = mod.stats
      .map(
        (s) => `<div class="stat-card"><div class="stat-val" style="color:${s.color || "#fff"}">${escapeHtml(s.value)}</div><div class="stat-lbl">${escapeHtml(s.label)}</div></div>`
      )
      .join("");
    content.appendChild(sg);
  }

  // Concept breakdown
  if (mod.concepts && mod.concepts.length) {
    const sec = document.createElement("section");
    sec.className = "section-block";
    sec.innerHTML = `<div class="section-head"><h3><span class="section-tag">LEARN</span> High-Yield Concept Breakdown</h3><span class="muted" style="font-size:12px">Amber border = explicitly called out in revision notes</span></div>`;
    const grid = document.createElement("div");
    grid.className = "grid-2";
    mod.concepts.forEach((c) => {
      const card = document.createElement("div");
      card.className = `card ${c.examSignal ? "exam-signal" : ""}`;
      if (c.span === 2) card.style.gridColumn = "1 / -1";
      card.dataset.conceptCard = "true";
      card.dataset.examSignal = c.examSignal ? "true" : "false";
      card.innerHTML = `
        <div class="card-head">
          <h4>${escapeHtml(c.title)}</h4>
          ${c.examSignal ? `<span class="pill pill-amber">EXAM SIGNAL</span>` : ""}
        </div>
        ${c.html}
      `;
      grid.appendChild(card);
    });
    sec.appendChild(grid);
    content.appendChild(sec);
  }

  // Extra custom HTML blocks (tables, cheat sheets)
  if (mod.extraHtml) {
    const extra = document.createElement("section");
    extra.className = "section-block";
    extra.innerHTML = mod.extraHtml;
    content.appendChild(extra);
  }

  // Interactive Lab / Diagram mount
  if (mod.interactive) {
    const sec = document.createElement("section");
    sec.className = "section-block";
    sec.innerHTML = `<div class="section-head"><h3><span class="section-tag">INTERACTIVE</span> Diagram &amp; Practice Lab</h3></div>`;
    const host = document.createElement("div");
    sec.appendChild(host);
    content.appendChild(sec);
    mountInteractive(mod.interactive, host);
  }

  // Hard MCQs
  if (mod.mcqs && mod.mcqs.length) {
    renderMcqSection(content, {
      moduleId: mod.id,
      mcqs: mod.mcqs,
      answers,
      title: mod.id === "mock-exam" ? "Section A — 20 Hard Mock Final MCQs (25% Pre-Mid / 75% Post-Mid)" : "Hard Topic MCQs (With Distractor Breakdown)",
      onAnswer: () => {
        saveAnswers();
        renderSidebar();
        updateGlobalProgress();
      },
    });
  }

  // Short & Long Questions
  if (mod.questions && mod.questions.length) {
    renderShortLongSection(content, {
      questions: mod.questions,
      title: mod.id === "mock-exam" ? "Section B & C — Short Technical + Long Scenario & Terraform Code" : "Short & Long Exam Prompts (Technical-Term Rubrics)",
      tag: mod.id === "mock-exam" ? "SEC B / C" : "PRACTICE",
    });
  }

  applyExamSignalFilter();
}

function renderAll() {
  renderSidebar();
  renderContent();
  updateGlobalProgress();
}

// Timer formatting
function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

document.getElementById("mock-timer-toggle").addEventListener("click", (e) => {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    e.target.textContent = "Resume";
  } else {
    e.target.textContent = "Pause";
    timerInterval = setInterval(() => {
      if (timerSeconds > 0) {
        timerSeconds--;
        document.getElementById("mock-timer-display").textContent = fmtTime(timerSeconds);
      } else {
        clearInterval(timerInterval);
        timerInterval = null;
        e.target.textContent = "Time!";
      }
    }, 1000);
  }
});

document.getElementById("mock-timer-reset").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  timerSeconds = 120 * 60;
  document.getElementById("mock-timer-display").textContent = fmtTime(timerSeconds);
  document.getElementById("mock-timer-toggle").textContent = "Start";
});

document.getElementById("exam-signal-only").addEventListener("change", (e) => {
  examSignalOnly = e.target.checked;
  applyExamSignalFilter();
});

document.getElementById("reset-progress-btn").addEventListener("click", () => {
  if (confirm("Clear all saved MCQ answers across every tab?")) {
    answers = {};
    saveAnswers();
    renderAll();
  }
});

document.getElementById("prev-tab-btn").addEventListener("click", () => {
  const idx = MODULES.findIndex((m) => m.id === activeId);
  if (idx > 0) {
    activeId = MODULES[idx - 1].id;
    localStorage.setItem(TAB_KEY, activeId);
    renderAll();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
});

document.getElementById("next-tab-btn").addEventListener("click", () => {
  const idx = MODULES.findIndex((m) => m.id === activeId);
  if (idx < MODULES.length - 1) {
    activeId = MODULES[idx + 1].id;
    localStorage.setItem(TAB_KEY, activeId);
    renderAll();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
});

document.getElementById("mobile-menu-btn").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

renderAll();
