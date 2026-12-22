export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderMcqSection(container, { moduleId, mcqs, answers, onAnswer, title = "Hard Topic MCQs" }) {
  if (!mcqs || !mcqs.length) return;
  const wrap = document.createElement("section");
  wrap.className = "section-block";

  const keys = ["A", "B", "C", "D"];
  let correctCount = 0;
  let answeredCount = 0;
  mcqs.forEach((q) => {
    const picked = answers[`${moduleId}:${q.id}`];
    if (picked !== undefined) {
      answeredCount++;
      if (picked === q.answer) correctCount++;
    }
  });

  const head = document.createElement("div");
  head.className = "section-head";
  head.innerHTML = `<h3><span class="section-tag">QUIZ</span> ${escapeHtml(title)}</h3>`;
  wrap.appendChild(head);

  const summary = document.createElement("div");
  summary.className = "quiz-summary-bar";
  summary.innerHTML = `
    <div>Score: <strong data-score>${correctCount} / ${mcqs.length}</strong>
      <span class="muted">(${answeredCount} answered)</span>
    </div>
    <div class="btn-row">
      <button class="btn" type="button" data-reveal-all>Show All Explanations</button>
      <button class="btn" type="button" data-clear-mod>Clear Quiz</button>
    </div>
  `;
  wrap.appendChild(summary);

  const list = document.createElement("div");
  list.style.display = "flex";
  list.style.flexDirection = "column";
  list.style.gap = "12px";

  function updateSummary() {
    let c = 0, a = 0;
    mcqs.forEach((q) => {
      const p = answers[`${moduleId}:${q.id}`];
      if (p !== undefined) {
        a++;
        if (p === q.answer) c++;
      }
    });
    summary.querySelector("[data-score]").textContent = `${c} / ${mcqs.length}`;
    summary.querySelector(".muted").textContent = `(${a} answered)`;
  }

  function renderCard(q, idx, forceExplain = false) {
    const storeKey = `${moduleId}:${q.id}`;
    const picked = answers[storeKey];
    const hasPicked = picked !== undefined;
    const isCorrect = hasPicked && picked === q.answer;

    const card = document.createElement("div");
    card.className = `mcq-card ${hasPicked ? (isCorrect ? "correct" : "wrong") : ""}`;

    const diffPill = q.difficulty === "Trap"
      ? `<span class="pill pill-rose">TRAP</span>`
      : q.difficulty === "Hard"
        ? `<span class="pill pill-amber">HARD</span>`
        : `<span class="pill pill-cyan">SCENARIO</span>`;

    card.innerHTML = `
      <div class="mcq-meta">
        <span><strong>Q${idx + 1}.</strong> ${q.tag ? escapeHtml(q.tag) : ""}</span>
        ${diffPill}
      </div>
      <div class="mcq-q">${escapeHtml(q.q)}</div>
      ${q.code ? `<pre><code>${escapeHtml(q.code)}</code></pre>` : ""}
      <div class="mcq-options"></div>
    `;

    const optsEl = card.querySelector(".mcq-options");
    q.options.forEach((optText, oi) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mcq-opt";
      if (hasPicked || forceExplain) {
        if (oi === q.answer) btn.classList.add("opt-correct");
        else if (oi === picked && oi !== q.answer) btn.classList.add("opt-wrong");
      }
      btn.innerHTML = `<span class="mcq-opt-key">${keys[oi]}</span><span>${escapeHtml(optText)}</span>`;
      btn.addEventListener("click", () => {
        answers[storeKey] = oi;
        onAnswer(storeKey, oi);
        const replacement = renderCard(q, idx, false);
        card.replaceWith(replacement);
        updateSummary();
      });
      optsEl.appendChild(btn);
    });

    if (hasPicked || forceExplain) {
      const ex = document.createElement("div");
      ex.className = "mcq-explain";
      const verdict = forceExplain && !hasPicked
        ? `<strong style="color:var(--cyan)">Answer: ${keys[q.answer]}</strong>`
        : isCorrect
          ? `<strong style="color:var(--emerald)">✓ Correct (${keys[q.answer]})</strong>`
          : `<strong style="color:var(--rose)">✗ Not quite — you picked ${keys[picked]}, correct is ${keys[q.answer]}</strong>`;

      const whyWrongHtml = (q.whyWrong || [])
        .map((w, wi) => (wi === q.answer || !w) ? "" : `<li><strong>${keys[wi]}:</strong> ${escapeHtml(w)}</li>`)
        .filter(Boolean)
        .join("");

      ex.innerHTML = `
        <div>${verdict}</div>
        <div><strong>Why ${keys[q.answer]} is right:</strong> ${escapeHtml(q.explanation)}</div>
        ${whyWrongHtml ? `<div><strong>Why the others fail:</strong><ul>${whyWrongHtml}</ul></div>` : ""}
      `;
      card.appendChild(ex);
    }

    return card;
  }

  mcqs.forEach((q, i) => list.appendChild(renderCard(q, i, false)));
  wrap.appendChild(list);

  summary.querySelector("[data-reveal-all]").addEventListener("click", () => {
    list.innerHTML = "";
    mcqs.forEach((q, i) => list.appendChild(renderCard(q, i, true)));
  });

  summary.querySelector("[data-clear-mod]").addEventListener("click", () => {
    mcqs.forEach((q) => {
      delete answers[`${moduleId}:${q.id}`];
    });
    onAnswer("__CLEAR_MODULE__", moduleId);
    list.innerHTML = "";
    mcqs.forEach((q, i) => list.appendChild(renderCard(q, i, false)));
    updateSummary();
  });

  container.appendChild(wrap);
}

export function renderShortLongSection(container, { questions, title = "Short & Long Exam Questions", tag = "SEC B / C" }) {
  if (!questions || !questions.length) return;
  const wrap = document.createElement("section");
  wrap.className = "section-block";

  const head = document.createElement("div");
  head.className = "section-head";
  head.innerHTML = `<h3><span class="section-tag">${escapeHtml(tag)}</span> ${escapeHtml(title)}</h3>`;
  wrap.appendChild(head);

  questions.forEach((item, idx) => {
    const card = document.createElement("div");
    card.className = "rubric-card";

    const header = document.createElement("div");
    header.className = "rubric-header";
    header.innerHTML = `
      <div>
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:5px;flex-wrap:wrap">
          <span class="pill ${item.type === "Long" ? "pill-violet" : "pill-amber"}">${escapeHtml(item.type || "Short")}</span>
          ${item.marks ? `<span class="pill pill-cyan">${escapeHtml(item.marks)}</span>` : ""}
        </div>
        <div style="font-weight:600;color:#f3f7ff">${idx + 1}. ${escapeHtml(item.prompt)}</div>
        ${item.code ? `<pre style="margin-top:8px"><code>${escapeHtml(item.code)}</code></pre>` : ""}
      </div>
      <span class="pill pill-cyan" data-toggle-lbl>Reveal Answer</span>
    `;

    const body = document.createElement("div");
    body.className = "rubric-body hidden";

    const termsHtml = (item.terms || [])
      .map((t) => `<span class="term-chip">${escapeHtml(t)}</span>`)
      .join("");

    body.innerHTML = `
      ${termsHtml ? `<div><strong style="font-size:12px;color:var(--violet)">REQUIRED TECHNICAL TERMS:</strong><div class="rubric-terms">${termsHtml}</div></div>` : ""}
      <div style="color:#d6e1f2;margin-top:4px">${item.answerHtml}</div>
    `;

    header.addEventListener("click", () => {
      const hidden = body.classList.toggle("hidden");
      header.querySelector("[data-toggle-lbl]").textContent = hidden ? "Reveal Answer" : "Hide Answer";
    });

    card.appendChild(header);
    card.appendChild(body);
    wrap.appendChild(card);
  });

  container.appendChild(wrap);
}
