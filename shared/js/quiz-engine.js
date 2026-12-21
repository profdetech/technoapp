class QuizEngine {
  constructor({ container, questions, activityId, onProgress }) {
    this.container = typeof container === "string" ? document.querySelector(container) : container;
    this.questions = questions || [];
    this.activityId = activityId;
    this.onProgress = onProgress || (() => {});
    this.currentIndex = 0;
    this.score = 0;
  }

  start() {
    this.currentIndex = 0;
    this.score = 0;
    this.renderQuestion();
  }

  renderQuestion() {
    if (!this.container) return;

    if (this.currentIndex >= this.questions.length) {
      this.renderResult();
      return;
    }

    const q = this.questions[this.currentIndex];
    const progress = Math.round((this.currentIndex / this.questions.length) * 100);
    this.onProgress(progress);

    this.container.innerHTML = `
      <div class="quiz-step">
        <p style="color: var(--text-muted); margin-top: 0;">
          Question ${this.currentIndex + 1} sur ${this.questions.length}
        </p>
        <h3 style="margin-top: 0;">${UI.escapeHtml(q.question)}</h3>
        <div class="quiz-options">
          ${q.options
            .map(
              (opt, idx) =>
                `<button class="quiz-option" data-index="${idx}">${UI.escapeHtml(opt)}</button>`
            )
            .join("")}
        </div>
        <div id="quiz-feedback"></div>
        <div style="margin-top: 1rem;">
          <button id="quiz-next" class="btn" style="display:none;">Question suivante</button>
        </div>
      </div>
    `;

    const buttons = this.container.querySelectorAll(".quiz-option");
    const feedbackEl = this.container.querySelector("#quiz-feedback");
    const nextBtn = this.container.querySelector("#quiz-next");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = Number(btn.dataset.index);
        buttons.forEach((b) => (b.disabled = true));

        if (chosen === q.answer) {
          btn.classList.add("correct");
          this.score++;
          feedbackEl.innerHTML = `<div class="feedback ok"><strong>Bonne réponse !</strong> ${UI.escapeHtml(q.explanation || "")}</div>`;
        } else {
          btn.classList.add("wrong");
          buttons[q.answer]?.classList.add("correct");
          feedbackEl.innerHTML = `<div class="feedback ko"><strong>Pas tout à fait.</strong> ${UI.escapeHtml(q.explanation || "")}</div>`;
        }

        nextBtn.style.display = "inline-flex";
        if (this.currentIndex === this.questions.length - 1) {
          nextBtn.textContent = "Voir le bilan";
        }
      });
    });

    nextBtn.addEventListener("click", () => {
      this.currentIndex++;
      this.renderQuestion();
    });
  }

  renderResult() {
    this.onProgress(100);
    const total = this.questions.length;
    const pct = total > 0 ? Math.round((this.score / total) * 100) : 0;

    if (this.activityId && typeof StorageManager !== "undefined") {
      StorageManager.saveProgress(this.activityId, {
        completed: true,
        score: this.score,
        total,
        percent: pct
      });
    }

    this.container.innerHTML = `
      <div class="quiz-result">
        <h3>Bilan du quiz</h3>
        <p>Score obtenu : <strong>${this.score} / ${total}</strong> (${pct} %)</p>
        <div style="display:flex; gap:0.75rem; flex-wrap:wrap; margin-top:1rem;">
          <button id="quiz-restart" class="btn">Recommencer</button>
          <a href="../../index.html" class="btn btn-secondary">Retour au portail</a>
        </div>
      </div>
    `;

    this.container.querySelector("#quiz-restart").addEventListener("click", () => this.start());
  }
}
