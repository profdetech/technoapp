const Etape4Programmation = (() => {
/* --- Mission 4 : MakeCode & Table de vérité --- */
const icons5x5 = {
  ALARME: [
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 1, 0, 0]
  ],
  COEUR: [
    [0, 1, 0, 1, 0],
    [1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1],
    [0, 1, 1, 1, 0],
    [0, 0, 1, 0, 0]
  ],
  CROIX: [
    [1, 0, 0, 0, 1],
    [0, 1, 0, 1, 0],
    [0, 0, 1, 0, 0],
    [0, 1, 0, 1, 0],
    [1, 0, 0, 0, 1]
  ],
  OK: [
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 1, 0],
    [1, 0, 1, 0, 0],
    [0, 1, 0, 0, 0]
  ],
  VIDE: [
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0]
  ]
};

const m4In = { p0: 0, p1: 0 };
const m4TestedCases = new Set();

function evalProgram(p0, p1) {
  const reqP0 = parseInt(document.getElementById("mc-p0").value, 10);
  const op = document.getElementById("mc-op").value;
  const reqP1 = parseInt(document.getElementById("mc-p1").value, 10);
  const thenIcon = document.getElementById("mc-then").value;
  const elseIcon = document.getElementById("mc-else").value;

  const c1 = p0 === reqP0;
  const c2 = p1 === reqP1;
  const cond = op === "ET" ? c1 && c2 : c1 || c2;
  return cond ? thenIcon : elseIcon;
}

function isProgramCorrect() {
  return (
    document.getElementById("mc-p0").value === "1" &&
    document.getElementById("mc-op").value === "ET" &&
    document.getElementById("mc-p1").value === "1" &&
    document.getElementById("mc-then").value === "ALARME"
  );
}

function drawLedMatrix(iconName) {
  const mat = icons5x5[iconName] || icons5x5.VIDE;
  let html = "";
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const on = mat[r][c] === 1;
      html += `<rect x="${76 + c * 19}" y="${56 + r * 19}" width="11" height="11" rx="2.5"
        fill="${on ? "#ef4444" : "#334155"}"/>`;
    }
  }
  document.getElementById("sim-led-matrix").innerHTML = html;
}

window.toggleM4Input = (pin) => {
  m4In[pin] = m4In[pin] === 0 ? 1 : 0;
  m4TestedCases.add(`${m4In.p0}-${m4In.p1}`);
  window.updateM4Sim();
};

window.updateM4Sim = () => {
  document.getElementById("in-card-p0").classList.toggle("active", m4In.p0 === 1);
  document.getElementById("in-lbl-p0").textContent =
    m4In.p0 === 1 ? "Mouvement détecté ! (1)" : "Aucun mouvement (0)";
  document.getElementById("in-card-p1").classList.toggle("active", m4In.p1 === 1);
  document.getElementById("in-lbl-p1").textContent =
    m4In.p1 === 1 ? "Alarme activée (1)" : "Alarme désactivée (0)";

  const curIcon = evalProgram(m4In.p0, m4In.p1);
  drawLedMatrix(curIcon);
  document.getElementById("sim-status-text").textContent = `Affichage actuel : ${curIcon}`;

  const combos = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1]
  ];
  document.getElementById("truth-tbody").innerHTML = combos
    .map(([a, b]) => {
      const key = `${a}-${b}`;
      const isCur = a === m4In.p0 && b === m4In.p1;
      const isTested = m4TestedCases.has(key);
      const res = evalProgram(a, b);
      return `<tr class="${isCur ? "active-row" : ""} ${isTested ? "tested-row" : ""}">
        <td>${a}</td><td>${b}</td><td>${res}</td><td>${isTested ? "✅" : "☐"}</td>
      </tr>`;
    })
    .join("");

  const progOk = isProgramCorrect();
  const chkProg = document.getElementById("m4-chk-prog");
  chkProg.classList.toggle("ok", progOk);
  chkProg.textContent = `${progOk ? "✅" : "☐"} Programme alarme correct`;

  const tCount = m4TestedCases.size;
  const chkTruth = document.getElementById("m4-chk-truth");
  chkTruth.classList.toggle("ok", tCount === 4);
  chkTruth.textContent = `${tCount === 4 ? "✅" : "☐"} ${tCount} / 4 combinaisons testées`;

  if (progOk && tCount === 4) {
    MissionEngine.completeLock(4);
  }
};

function init() {
  window.updateM4Sim();
}

return { init };
})();
