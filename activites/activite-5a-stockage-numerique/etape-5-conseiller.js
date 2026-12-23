const Etape5Conseiller = (() => {
let m5Choices = [];
let m5Cases = [];
const m5SolvedCases = new Set();
const m5UserAnswers = {};

/* --- Mission 5 : Atelier Conseiller technique --- */
function checkM5Unlock() {
  const count = m5SolvedCases.size;
  const chk = document.getElementById("m5-chk-cases");
  chk.textContent = `${count === 5 ? "✅" : "☐"} ${count} / 5 besoins résolus`;
  if (count === 5) {
    chk.classList.add("ok");
    MissionEngine.unlockLock(5);
  }
}

function renderMission5() {
  document.getElementById("m5-cases-list").innerHTML = m5Cases
    .map((c) => {
      const isSolved = m5SolvedCases.has(c.id);
      const picked = m5UserAnswers[c.id];
      const cardCls = `case-card ${isSolved ? "solved" : picked ? "retry" : ""}`;

      const btnsHtml = m5Choices
        .map((ch) => {
          let cls = "choice-btn";
          if (isSolved && ch.id === c.answer) cls += " is-correct";
          else if (!isSolved && picked === ch.id) cls += " is-wrong";
          return `<button type="button" class="${cls}" ${isSolved ? "disabled" : ""} onclick="pickM5Case(${c.id}, '${ch.id}')">${UI.escapeHtml(ch.label)}</button>`;
        })
        .join("");

      let fbHtml = "";
      if (isSolved) {
        fbHtml = `<div class="case-fb ok">✅ ${UI.escapeHtml(c.okWhy)}</div>`;
      } else if (picked) {
        fbHtml = `<div class="case-fb ko">❌ Pas tout à fait ! ${UI.escapeHtml(c.koHint)}</div>`;
      }

      return `
        <div class="${cardCls}">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
            <strong style="font-size:1rem; color:#1e293b;">${c.icon} ${UI.escapeHtml(c.title)}</strong>
            <span style="font-size:0.82rem; font-weight:800; color:${isSolved ? "#059669" : "#64748b"};">${isSolved ? "✅ Validé" : "À conseiller"}</span>
          </div>
          <p style="font-size:0.92rem; color:#334155; margin-bottom:10px;">${UI.escapeHtml(c.desc)}</p>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">${btnsHtml}</div>
          ${fbHtml}
        </div>
      `;
    })
    .join("");
  checkM5Unlock();
}

window.pickM5Case = (caseId, choiceId) => {
  if (m5SolvedCases.has(caseId)) return;
  const item = m5Cases.find((x) => x.id === caseId);
  m5UserAnswers[caseId] = choiceId;
  if (choiceId === item.answer) m5SolvedCases.add(caseId);
  renderMission5();
};

function init(config) {
  m5Choices = config.conseillerChoices;
  m5Cases = config.conseillerCases;
  renderMission5();
}

return { init };
})();
