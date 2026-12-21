/* ==========================================================================
   Mission 4A — micro:bit : Les Capteurs Logiques (4ème)
   ========================================================================== */

const ACTIVITY_ID = "activite-4a-capteurs-logiques";
const MISSION_ID = "4A";
const TOTAL_QUESTIONS = 8;
const SAFE_ALPHA = "23456789ACDEFHJKMNPRTVWXY";

let startTime = Date.now();
let currentStudentId = "";
let missionStarted = false;

// === LOGGING GOOGLE SHEETS (web_connexion & web_codes) ===
const LOG_WEBAPP_URL =
  "https://script.google.com/macros/s/AKfycbwm-XjvASA3tqWjXWfFTK1WFuIf4EEeB1AqVQA9QC1OjGLNwjMxm1OdEWkDR2Gi5uE/exec";
const MISSION_TITLE = "Mission micro:bit : Les Capteurs Logiques";
const LOG_SKIP_PROF_MODE = true;

function isLogConfigured() {
  return typeof LOG_WEBAPP_URL === "string" && LOG_WEBAPP_URL.startsWith("https://script.google.com/");
}

function sendSheetLog(type, payload) {
  if (!isLogConfigured()) return Promise.resolve(false);
  if (LOG_SKIP_PROF_MODE && profMode && !payload._forceTest) return Promise.resolve(false);

  const body = JSON.stringify({
    type,
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: window.location.href,
    userAgent: navigator.userAgent,
    ...payload
  });

  return fetch(LOG_WEBAPP_URL, {
    method: "POST",
    mode: "no-cors",
    keepalive: true,
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body
  })
    .then(() => true)
    .catch(() => false);
}

const missionLabels = [
  "1. Signal TOR",
  "2. 5 Capteurs",
  "3. Câblage",
  "4. Programme",
  "5. Quiz Final"
];

let currentMission = 1;
let unlockedUpTo = 1;
let profMode = false;
const completedMissions = new Set();
let toastTimer = null;

function renderStepper() {
  const done = completedMissions.size;
  const pct = Math.round((done / 5) * 100);
  document.getElementById("global-prog-text").textContent = `${pct} % (${done} / 5 missions)`;
  document.getElementById("global-prog-fill").style.width = `${pct}%`;

  const stepper = document.getElementById("stepper-bar");
  stepper.style.setProperty("--steps-count", missionLabels.length);
  stepper.innerHTML = missionLabels
    .map((lbl, idx) => {
      const num = idx + 1;
      const isDone = completedMissions.has(num);
      const isCur = currentMission === num;
      const isLocked = !profMode && num > unlockedUpTo;

      let cls = "step-pill";
      let icon = "🔒";
      if (isDone) {
        cls += " done";
        icon = "✅";
      } else if (isLocked) {
        cls += " locked";
        icon = "🔒";
      } else {
        icon = "🔓";
      }
      if (isCur) cls += " current";

      return `<button type="button" class="${cls}" onclick="tryGoMission(${num})"><span>${icon}</span><span>${lbl}</span></button>`;
    })
    .join("");
}

window.tryGoMission = (num) => {
  if (!missionStarted && !profMode) return;
  if (!profMode && num > unlockedUpTo) {
    const t = document.getElementById("lock-toast");
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
    return;
  }
  goToMission(num);
};

window.goToMission = (num) => {
  if (num > unlockedUpTo) unlockedUpTo = num;
  currentMission = num;
  document.querySelectorAll(".mission-panel").forEach((p) => p.classList.remove("active"));
  document.getElementById(`mission-${num}`).classList.add("active");
  renderStepper();
  window.scrollTo({ top: 0, behavior: "smooth" });
};

/* --- Défis Cadenas --- */
const lockDefs = {
  1: {
    opts: ["0 V (État 0) ou 3,3 V (État 1)", "De 0 V à 100 V progressivement", "Uniquement 12 V"],
    ans: 0,
    hint: "Regarde l'affichage de l'oscilloscope : le signal passe uniquement entre 0 V (0) et 3,3 V (1).",
    ok: "Exact ! Un capteur logique (TOR) envoie soit 0 V (0), soit 3,3 V (1)."
  },
  2: {
    opts: ["Bouton-poussoir fin de course", "Capteur ILS (magnétique avec aimant)", "Capteur suiveur de ligne"],
    ans: 1,
    hint: "Relis la carte du capteur qui fonctionne grâce à un aimant sans contact mécanique !",
    ok: "Bravo ! Le capteur ILS détecte la présence d'un aimant à distance, idéal pour une fenêtre."
  },
  3: {
    opts: ["Uniquement sur 3V et GND", "Sur une broche d'entrée/sortie : P0, P1 ou P2", "Sur le bouton A"],
    ans: 1,
    hint: "Regarde la légende des 3 fils : 3V et GND servent à alimenter, le signal va sur P0, P1 ou P2.",
    ok: "Parfait ! Le fil SIG (signal) se branche toujours sur P0, P1 ou P2."
  }
};
const lockSolved = { 1: false, 2: false, 3: false, 4: false };
const forcedLocks = new Set();

function initLocks() {
  [1, 2, 3].forEach((n) => {
    document.getElementById(`lock-opts-${n}`).innerHTML = lockDefs[n].opts
      .map(
        (o, i) => `
      <button type="button" class="lock-opt-btn" onclick="checkLock(${n}, ${i}, this)">${o}</button>
    `
      )
      .join("");
  });
}

window.askForceLock = (n) => {
  if (lockSolved[n]) return;
  document.getElementById(`force-confirm-${n}`).classList.add("show");
};

window.cancelForceLock = (n) => {
  document.getElementById(`force-confirm-${n}`).classList.remove("show");
};

window.confirmForceLock = (n) => {
  if (lockSolved[n]) return;
  lockSolved[n] = true;
  forcedLocks.add(n);

  const box = document.getElementById(`lock-box-${n}`);
  box.classList.remove("unlocked");
  box.classList.add("solved");

  if (n <= 3) {
    document.querySelectorAll(`#lock-opts-${n} .lock-opt-btn`).forEach((b) => (b.disabled = true));
    const fb = document.getElementById(`lock-fb-${n}`);
    fb.className = "lock-feedback show ko";
    fb.textContent = `⚠️ Cadenas ${n} forcé : tu peux passer à la mission suivante (signalé dans ton Code Bilan).`;
    const chk = document.getElementById(`m${n}-chk-lock`);
    chk.classList.add("ok");
    chk.textContent = `⚠️ Cadenas ${n} forcé`;
    document.getElementById(`btn-next-${n}`).classList.add("show");
  } else {
    const fb4 = document.getElementById("lock-fb-4");
    fb4.className = "lock-feedback show ko";
    fb4.textContent =
      "⚠️ Cadenas 4 forcé : tu peux accéder à l'Épreuve Finale (signalé dans ton Code Bilan).";
  }

  completedMissions.add(n);
  if (unlockedUpTo < n + 1) unlockedUpTo = n + 1;
  renderStepper();
};

window.checkLock = (n, idx, btn) => {
  if (lockSolved[n]) return;
  const def = lockDefs[n];
  const fb = document.getElementById(`lock-fb-${n}`);
  if (idx === def.ans) {
    lockSolved[n] = true;
    btn.classList.add("correct");
    document.querySelectorAll(`#lock-opts-${n} .lock-opt-btn`).forEach((b) => (b.disabled = true));
    document.getElementById(`lock-box-${n}`).classList.remove("unlocked");
    document.getElementById(`lock-box-${n}`).classList.add("solved");
    fb.className = "lock-feedback show ok";
    fb.textContent = "🔓 " + def.ok;

    const chk = document.getElementById(`m${n}-chk-lock`);
    chk.classList.add("ok");
    chk.textContent = `✅ Défi Cadenas ${n} réussi`;

    document.getElementById(`btn-next-${n}`).classList.add("show");
    completedMissions.add(n);
    if (unlockedUpTo < n + 1) unlockedUpTo = n + 1;
    renderStepper();
  } else {
    btn.classList.add("wrong");
    fb.className = "lock-feedback show ko";
    fb.textContent = "❌ Pas tout à fait ! " + def.hint;
  }
};

/* --- Mission 1 : Oscilloscope TOR --- */
let torState = 0;
let torToggles = 0;
const oscHistory = new Array(45).fill(0);

const torBtn = document.getElementById("tor-push-btn");
const torStateVal = document.getElementById("tor-state-val");
const torVoltVal = document.getElementById("tor-volt-val");
const torStateBox = document.getElementById("tor-state-box");
const torVoltBox = document.getElementById("tor-volt-box");
const oscLine = document.getElementById("oscillo-line");

function setTorState(val) {
  if (val !== torState) {
    torState = val;
    torToggles++;
    const chk = document.getElementById("m1-chk-toggles");
    const shown = Math.min(torToggles, 4);
    chk.textContent = `${shown >= 4 ? "✅" : "☐"} ${shown} / 4 basculements effectués`;
    if (shown >= 4) {
      chk.classList.add("ok");
      if (!lockSolved[1]) document.getElementById("lock-box-1").classList.add("unlocked");
    }
  }
  torBtn.classList.toggle("pressed", torState === 1);
  torStateVal.textContent = torState;
  torVoltVal.textContent = torState === 1 ? "3,3 V" : "0 V";
  torStateBox.classList.toggle("high", torState === 1);
  torVoltBox.classList.toggle("high", torState === 1);
}

torBtn.addEventListener("click", () => setTorState(torState === 0 ? 1 : 0));

setInterval(() => {
  oscHistory.shift();
  oscHistory.push(torState);
  const pts = [];
  const startX = 50;
  const stepX = 10;
  for (let i = 0; i < oscHistory.length; i++) {
    const x = startX + i * stepX;
    const y = oscHistory[i] === 1 ? 30 : 120;
    if (i > 0 && oscHistory[i] !== oscHistory[i - 1]) {
      const prevY = oscHistory[i - 1] === 1 ? 30 : 120;
      pts.push(`${x},${prevY}`);
    }
    pts.push(`${x},${y}`);
  }
  oscLine.setAttribute("points", pts.join(" "));
}, 120);

/* --- Mission 2 : Galerie des 5 capteurs --- */
const sensorsData = [
  {
    id: "btn",
    name: "1. Bouton-poussoir / Fin de course",
    use: "Ex : détecter la fermeture complète d'un portail.",
    actionOff: "👆 Appuyer sur le bouton",
    actionOn: "✋ Relâcher le bouton",
    state: 0,
    svg: (on) => `<svg width="160" height="80" viewBox="0 0 160 80">
      <rect x="35" y="45" width="90" height="26" rx="5" fill="#334155"/>
      <rect x="55" y="${on ? 36 : 20}" width="50" height="${on ? 12 : 26}" rx="4" fill="${on ? "#16a34a" : "#ef4444"}"/>
      <text x="80" y="63" text-anchor="middle" fill="#fff" font-size="11" font-weight="800" font-family="sans-serif">${on ? "CONTACT = 1" : "REPOS = 0"}</text>
    </svg>`
  },
  {
    id: "pir",
    name: "2. Capteur PIR (Infrarouge)",
    use: "Ex : détecter la présence humaine (alarme, éclairage).",
    actionOff: "🚶 Faire passer une personne",
    actionOn: "🚫 Faire partir la personne",
    state: 0,
    svg: (on) => `<svg width="160" height="80" viewBox="0 0 160 80">
      <rect x="15" y="20" width="50" height="44" rx="6" fill="#16a34a"/>
      <circle cx="40" cy="42" r="14" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
      ${
        on
          ? `<path d="M68 42 Q85 28 100 42 Q85 56 68 42" fill="none" stroke="#ea580c" stroke-width="2.5" stroke-dasharray="3 3"/>
      <circle cx="125" cy="24" r="8" fill="#1e293b"/>
      <line x1="125" y1="32" x2="125" y2="56" stroke="#1e293b" stroke-width="4"/>
      <line x1="125" y1="56" x2="115" y2="72" stroke="#1e293b" stroke-width="3"/>
      <line x1="125" y1="56" x2="135" y2="72" stroke="#1e293b" stroke-width="3"/>`
          : `<text x="115" y="46" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="700" font-family="sans-serif">Personne</text>`
      }
    </svg>`
  },
  {
    id: "ils",
    name: "3. Capteur ILS (Magnétique)",
    use: "Ex : alarme de fenêtre sans contact mécanique.",
    actionOff: "🧲 Approcher l'aimant",
    actionOn: "🧲 Éloigner l'aimant",
    state: 0,
    svg: (on) => `<svg width="160" height="80" viewBox="0 0 160 80">
      <rect x="15" y="30" width="66" height="22" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
      <line x1="20" y1="41" x2="48" y2="${on ? 41 : 36}" stroke="#334155" stroke-width="3"/>
      <line x1="76" y1="41" x2="48" y2="${on ? 41 : 46}" stroke="#334155" stroke-width="3"/>
      <rect x="${on ? 92 : 122}" y="26" width="30" height="30" rx="4" fill="#dc2626"/>
      <text x="${on ? 107 : 137}" y="45" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" font-family="sans-serif">N</text>
    </svg>`
  },
  {
    id: "line",
    name: "4. Suiveur de ligne IR",
    use: "Ex : robot qui suit une piste noire sur fond blanc.",
    actionOff: "⬛ Passer sur la ligne noire",
    actionOn: "⬜ Passer sur fond blanc",
    state: 0,
    svg: (on) => `<svg width="160" height="80" viewBox="0 0 160 80">
      <rect x="10" y="52" width="140" height="20" rx="4" fill="${on ? "#0f172a" : "#f1f5f9"}" stroke="#94a3b8"/>
      <rect x="55" y="10" width="50" height="24" rx="4" fill="#2563eb"/>
      <line x1="72" y1="34" x2="72" y2="52" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="3 2"/>
      <line x1="88" y1="52" x2="88" y2="34" stroke="${on ? "#64748b" : "#22c55e"}" stroke-width="2.5"/>
      <text x="80" y="66" text-anchor="middle" fill="${on ? "#fff" : "#334155"}" font-size="10" font-weight="800" font-family="sans-serif">${on ? "LIGNE NOIRE (1)" : "FOND BLANC (0)"}</text>
    </svg>`
  },
  {
    id: "obs",
    name: "5. Détecteur d'obstacle IR",
    use: "Ex : robot aspirateur ou robot éviteur d'obstacles.",
    actionOff: "🧱 Placer un obstacle",
    actionOn: "💨 Retirer l'obstacle",
    state: 0,
    svg: (on) => `<svg width="160" height="80" viewBox="0 0 160 80">
      <rect x="12" y="22" width="44" height="36" rx="5" fill="#7c3aed"/>
      <circle cx="56" cy="33" r="4" fill="#ef4444"/>
      <circle cx="56" cy="47" r="4" fill="#0f172a"/>
      <line x1="60" y1="33" x2="${on ? 114 : 148}" y2="33" stroke="#ef4444" stroke-width="2" stroke-dasharray="4 3"/>
      ${
        on
          ? `<line x1="114" y1="47" x2="60" y2="47" stroke="#16a34a" stroke-width="2.5"/>
      <rect x="116" y="14" width="28" height="52" rx="4" fill="#ea580c"/>`
          : `<text x="115" y="54" text-anchor="middle" fill="#94a3b8" font-size="10" font-weight="700" font-family="sans-serif">Voie libre</text>`
      }
    </svg>`
  }
];

const m2Tested = new Set();

function renderSensors() {
  document.getElementById("sensors-grid").innerHTML = sensorsData
    .map(
      (s) => `
    <div class="sensor-card ${m2Tested.has(s.id) ? "tested" : ""}">
      <div class="sensor-top">
        <strong style="font-size:0.96rem;">${s.name}</strong>
        <span class="sensor-state-pill ${s.state ? "on" : ""}">Sortie : ${s.state}</span>
      </div>
      <div class="sensor-svg-box">${s.svg(s.state === 1)}</div>
      <p style="font-size:0.86rem; color:var(--text-muted);">${s.use}</p>
      <button type="button" class="sensor-btn ${s.state ? "active" : ""}" onclick="toggleSensor('${s.id}')">
        ${s.state ? s.actionOn : s.actionOff}
      </button>
    </div>
  `
    )
    .join("");

  const chk = document.getElementById("m2-chk-sensors");
  const c = Math.min(m2Tested.size, 4);
  chk.textContent = `${c >= 4 ? "✅" : "☐"} ${c} / 4 capteurs testés`;
  if (c >= 4) {
    chk.classList.add("ok");
    if (!lockSolved[2]) document.getElementById("lock-box-2").classList.add("unlocked");
  }
}

window.toggleSensor = (id) => {
  const s = sensorsData.find((x) => x.id === id);
  s.state = s.state === 0 ? 1 : 0;
  m2Tested.add(id);
  renderSensors();
};

/* --- Mission 3 : Atelier de câblage PIR --- */
const sensorCoords = {
  GND: { x: 188, y: 177, color: "#1e293b" },
  VCC: { x: 188, y: 203, color: "#dc2626" },
  SIG: { x: 188, y: 229, color: "#eab308" }
};
const mbCoords = {
  P0: { x: 475, y: 244 },
  P1: { x: 525, y: 244 },
  P2: { x: 575, y: 244 },
  "3V": { x: 625, y: 244 },
  GND: { x: 675, y: 244 }
};

let selectedSensorPin = null;
let wires = {};

function initWiringLeds() {
  let html = "";
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      html += `<rect x="${532 + c * 20}" y="${90 + r * 18}" width="8" height="10" rx="2" fill="#334155"/>`;
    }
  }
  document.getElementById("wiring-mb-leds").innerHTML = html;
}

window.selectSensorPin = (pin) => {
  selectedSensorPin = pin;
  document.getElementById("wiring-hint").textContent =
    `🔌 Borne ${pin} sélectionnée ! Clique maintenant sur une broche de la micro:bit (P0, P1, P2, 3V ou GND).`;
};

window.selectMbPin = (mbPin) => {
  if (!selectedSensorPin) {
    document.getElementById("wiring-hint").textContent =
      "👆 Clique d'abord sur une borne du capteur PIR à gauche (GND, VCC ou SIG) !";
    return;
  }
  wires[selectedSensorPin] = mbPin;
  selectedSensorPin = null;
  document.getElementById("wiring-hint").textContent =
    "✅ Fil tracé ! Continue avec les autres bornes puis clique sur « Tester le câblage ».";
  drawWires();
};

function drawWires() {
  const layer = document.getElementById("wires-layer");
  layer.innerHTML = Object.entries(wires)
    .map(([sPin, mPin]) => {
      const p1 = sensorCoords[sPin];
      const p2 = mbCoords[mPin];
      const midX = (p1.x + p2.x) / 2;
      return `<path d="M ${p1.x} ${p1.y} C ${midX} ${p1.y}, ${midX} ${p2.y + 55}, ${p2.x} ${p2.y}"
        fill="none" stroke="${p1.color}" stroke-width="5" stroke-linecap="round"/>`;
    })
    .join("");
}

window.clearWires = () => {
  wires = {};
  selectedSensorPin = null;
  document.getElementById("pir-led").setAttribute("fill", "#475569");
  document.getElementById("wiring-feedback").className = "wiring-feedback";
  document.getElementById("wiring-hint").textContent =
    "👆 Clique sur une borne du capteur PIR (à gauche), puis sur une broche de la micro:bit (à droite).";
  drawWires();
};

window.testWiring = () => {
  const fb = document.getElementById("wiring-feedback");
  if (wires.VCC === "GND" || wires.GND === "3V") {
    fb.className = "wiring-feedback show err";
    fb.textContent =
      "💥 Attention court-circuit ! Ne relie jamais VCC (+3V) et GND (0V) à l'envers ! Efface les fils et recommence.";
    document.getElementById("pir-led").setAttribute("fill", "#ef4444");
    return;
  }
  if (!wires.GND || !wires.VCC || !wires.SIG) {
    fb.className = "wiring-feedback show warn";
    fb.textContent = "⚠️ Il manque encore des fils ! Les 3 bornes (GND, VCC et SIG) doivent être reliées.";
    return;
  }
  const okGnd = wires.GND === "GND";
  const okVcc = wires.VCC === "3V";
  const okSig = ["P0", "P1", "P2"].includes(wires.SIG);

  if (okGnd && okVcc && okSig) {
    fb.className = "wiring-feedback show ok";
    fb.textContent = `✅ Bravo ! Câblage parfait : GND → GND, VCC → 3V et SIG → ${wires.SIG}. La LED du capteur s'allume !`;
    document.getElementById("pir-led").setAttribute("fill", "#4ade80");

    const chk = document.getElementById("m3-chk-wire");
    chk.classList.add("ok");
    chk.textContent = "✅ Câblage validé sans erreur";
    if (!lockSolved[3]) document.getElementById("lock-box-3").classList.add("unlocked");
  } else {
    fb.className = "wiring-feedback show err";
    fb.textContent =
      "❌ Erreur de branchement ! Vérifie : GND sur GND, VCC sur 3V et SIG sur P0, P1 ou P2.";
  }
};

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
  updateM4Sim();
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

  if (progOk && tCount === 4 && !lockSolved[4]) {
    lockSolved[4] = true;
    document.getElementById("lock-box-4").classList.add("solved");
    completedMissions.add(4);
    if (unlockedUpTo < 5) unlockedUpTo = 5;
    renderStepper();
  }
};

/* --- Mission 5 : Quiz Final --- */
const baseQuizData = [
  {
    id: 0,
    topic: "Q1. Les 2 états d'un signal logique (TOR)",
    q: "Un capteur logique (Tout ou Rien) branché sur une micro:bit peut envoyer :",
    opts: ["Seulement 0 (0 V) ou 1 (3,3 V)", "N'importe quelle valeur entre 0 et 1000", "Uniquement du texte"],
    ans: 0,
    why: "Un signal logique (TOR) ne possède que 2 états : BAS (0 / 0 V) ou HAUT (1 / 3,3 V)."
  },
  {
    id: 1,
    topic: "Q2. Différence capteur logique vs analogique",
    q: "Vrai ou Faux : Un capteur de température qui mesure 19,4 °C puis 20,8 °C est un capteur logique.",
    opts: ["Vrai", "Faux"],
    ans: 1,
    why: "Faux ! La température varie progressivement : c'est un capteur analogique."
  },
  {
    id: 2,
    topic: "Q3. Choix du capteur ILS magnétique",
    q: "Quel capteur logique utilise un aimant pour détecter l'ouverture d'une fenêtre sans contact ?",
    opts: ["Un capteur ILS (Interrupteur à Lame Souple)", "Un capteur suiveur de ligne", "Un bouton-poussoir"],
    ans: 0,
    why: "Le capteur ILS se ferme lorsqu'un aimant s'approche, sans aucun contact mécanique."
  },
  {
    id: 3,
    topic: "Q4. Rôle du capteur PIR",
    q: "À quoi sert un capteur PIR (infrarouge passif) ?",
    opts: [
      "À suivre une ligne noire au sol",
      "À détecter un mouvement ou une présence humaine",
      "À mesurer le poids d'un objet"
    ],
    ans: 1,
    why: "Le capteur PIR détecte les variations de chaleur infrarouge liées au passage d'une personne."
  },
  {
    id: 4,
    topic: "Q5. Rôle du capteur suiveur de ligne",
    q: "Quel capteur équipe un robot qui doit rester sur une piste noire tracée sur un sol blanc ?",
    opts: ["Un capteur ILS", "Un capteur suiveur de ligne IR", "Un capteur PIR"],
    ans: 1,
    why: "Le suiveur de ligne infrarouge distingue la réflexion différente entre le blanc (réfléchit) et le noir (absorbe)."
  },
  {
    id: 5,
    topic: "Q6. Câblage d'un capteur sur micro:bit",
    q: "Sur la carte micro:bit, à quoi servent les broches 3V et GND ?",
    opts: [
      "À alimenter le capteur en électricité (+3,3 V et 0 V)",
      "À afficher des images sur les LEDs",
      "À connecter le Bluetooth"
    ],
    ans: 0,
    why: "3V (rouge) et GND (noir) alimentent le capteur. Le fil Signal (SIG) va sur P0, P1 ou P2."
  },
  {
    id: 6,
    topic: "Q7. Opérateur logique ET",
    q: "Avec la condition « si (P0 = 1) ET (P1 = 1) », l'action se déclenche si :",
    opts: ["P0 vaut 1 et P1 vaut 0", "P0 vaut 1 et P1 vaut 1 en même temps", "Les deux valent 0"],
    ans: 1,
    why: "Avec l'opérateur ET, les deux conditions doivent obligatoirement être vraies en même temps."
  },
  {
    id: 7,
    topic: "Q8. Opérateur logique OU",
    q: "Avec la condition « si (P0 = 1) OU (P1 = 1) », l'action se déclenche-t-elle si P0 = 0 et P1 = 1 ?",
    opts: ["Oui, car au moins une des deux conditions est vraie", "Non, car P0 vaut 0"],
    ans: 0,
    why: "Avec l'opérateur OU, il suffit qu'une seule des deux conditions soit vraie pour déclencher l'action."
  }
];

let shuffledQuiz = [];
let fixedResults = new Array(8).fill(0);
let qIdx = 0;
let qScore = 0;
let qLocked = false;
let qRes = [];
let codeGenerated = false;

function shuffleArr(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareShuffledQuiz() {
  shuffledQuiz = shuffleArr(baseQuizData).map((item) => {
    const indexedOpts = item.opts.map((text, idx) => ({ text, isCorrect: idx === item.ans }));
    const mixedOpts = shuffleArr(indexedOpts);
    return {
      id: item.id,
      topic: item.topic,
      q: item.q,
      why: item.why,
      opts: mixedOpts.map((o) => o.text),
      ans: mixedOpts.findIndex((o) => o.isCorrect)
    };
  });
  fixedResults = new Array(8).fill(0);
  qIdx = 0;
  qScore = 0;
  qLocked = false;
  qRes = [];
}

function renderQuizQ() {
  qLocked = false;
  const item = shuffledQuiz[qIdx];
  document.getElementById("q-prog-label").textContent = `Question ${qIdx + 1} / 8`;
  document.getElementById("q-score-live").textContent = `Score : ${qScore} / 8`;
  document.getElementById("q-prog-fill").style.width = `${((qIdx + 1) / 8) * 100}%`;
  document.getElementById("q-text").textContent = `${qIdx + 1}. ${item.q}`;
  document.getElementById("q-feedback").className = "quiz-feedback";
  document.getElementById("q-next-btn").style.display = "none";

  document.getElementById("q-options").innerHTML = item.opts
    .map(
      (o, i) => `
    <button type="button" class="quiz-opt-btn" onclick="answerQuiz(${i})">
      <strong>${String.fromCharCode(65 + i)}.</strong> <span>${o}</span>
    </button>
  `
    )
    .join("");
}

window.answerQuiz = (chosen) => {
  if (qLocked) return;
  qLocked = true;
  const item = shuffledQuiz[qIdx];
  const ok = chosen === item.ans;
  if (ok) qScore++;
  fixedResults[item.id] = ok ? 1 : 0;
  qRes.push({ id: item.id, topic: item.topic, ok });

  document.getElementById("q-score-live").textContent = `Score : ${qScore} / 8`;
  document.querySelectorAll("#q-options .quiz-opt-btn").forEach((b, i) => {
    b.disabled = true;
    if (i === item.ans) b.classList.add("correct");
    else if (i === chosen && !ok) b.classList.add("wrong");
  });

  const fb = document.getElementById("q-feedback");
  fb.className = `quiz-feedback show ${ok ? "ok" : "ko"}`;
  fb.innerHTML = `<strong>${ok ? "✅ Bonne réponse !" : "❌ Pas tout à fait !"}</strong><br><strong>Pourquoi ?</strong> ${item.why}`;

  const nxt = document.getElementById("q-next-btn");
  nxt.textContent = qIdx === 7 ? "Voir mon Bilan Final 🏆" : "Question suivante →";
  nxt.style.display = "inline-block";
};

document.getElementById("q-next-btn").addEventListener("click", () => {
  qIdx++;
  if (qIdx < 8) renderQuizQ();
  else showBilan();
});

function showBilan() {
  completedMissions.add(5);
  renderStepper();
  document.getElementById("quiz-active-area").style.display = "none";
  document.getElementById("quiz-bilan").classList.add("show");

  const pct = Math.round((qScore / 8) * 100);
  document.getElementById("bilan-score").textContent = `${qScore} / 8 (${pct} %)`;

  const lvl = document.getElementById("bilan-level");
  lvl.className = "bilan-level";
  if (qScore >= 7) {
    lvl.classList.add("lvl-tbm");
    lvl.textContent = "🌟 Maîtrise très satisfaisante";
  } else if (qScore >= 5) {
    lvl.classList.add("lvl-ms");
    lvl.textContent = "👍 Maîtrise satisfaisante";
  } else if (qScore >= 3) {
    lvl.classList.add("lvl-mf");
    lvl.textContent = "⚠️ Maîtrise fragile";
  } else {
    lvl.classList.add("lvl-mi");
    lvl.textContent = "📌 Maîtrise insuffisante";
  }

  if (typeof StorageManager !== "undefined") {
    StorageManager.saveProgress(ACTIVITY_ID, {
      completed: true,
      score: qScore,
      total: TOTAL_QUESTIONS,
      percent: pct
    });
  }

  const sortedRes = qRes.slice().sort((a, b) => a.id - b.id);
  const oks = sortedRes.filter((r) => r.ok);
  const kos = sortedRes.filter((r) => !r.ok);
  document.getElementById("bilan-ok-list").innerHTML = oks.length
    ? oks.map((r) => `<li>✅ ${r.topic}</li>`).join("")
    : "<li>Aucun point validé.</li>";
  document.getElementById("bilan-ko-list").innerHTML = kos.length
    ? kos.map((r) => `<li>📌 ${r.topic}</li>`).join("")
    : "<li>🎉 Bravo, aucune notion à revoir !</li>";

  const cleanId = sanitizeStudentId(currentStudentId || "PROF").padEnd(4, "X");
  document.getElementById("bilan-locked-id").textContent = cleanId;

  if (qScore === TOTAL_QUESTIONS) {
    document.getElementById("code-bilan-intro").textContent =
      "🎉 Score parfait (100 %) ! Ton Code Bilan a été généré automatiquement avec ton identifiant :";
    generateAndDisplayBilanCode();
  } else {
    document.getElementById("code-bilan-intro").textContent =
      "Tu as obtenu moins de 100 %. Choisis de recommencer le quiz ou de terminer pour générer ton Code Bilan :";
    document.getElementById("code-choice-area").style.display = "block";
    document.getElementById("code-output-area").classList.remove("show");
    document.getElementById("quiz-locked-notice").style.display = "none";
    document.getElementById("btn-restart-mission").style.display = "none";
  }
}

function restartQuiz() {
  if (codeGenerated) return;
  prepareShuffledQuiz();
  document.getElementById("quiz-bilan").classList.remove("show");
  document.getElementById("quiz-active-area").style.display = "block";
  renderQuizQ();
}

document.getElementById("btn-choice-restart-quiz").addEventListener("click", restartQuiz);

document.getElementById("btn-finish-generate-code").addEventListener("click", () => {
  if (codeGenerated) return;
  document.getElementById("code-bilan-intro").textContent =
    "Ton Code Bilan a été généré avec l'identifiant saisi au début de la mission :";
  generateAndDisplayBilanCode();
});

document.getElementById("btn-restart-mission").addEventListener("click", () => {
  window.location.reload();
});

/* --- Code Bilan Universel (41 caractères) --- */
function _sig4(payload) {
  let h1 = 0x5f3759df ^ 0x1a2b3c4d;
  let h2 = 0x9e3779b9;
  const s = payload + "|" + String.fromCharCode(52, 65, 45, 85, 78, 73, 86, 35, 57, 55, 42);
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ (c + i * 17), 0x85ebca6b);
    h1 = (h1 << 7) | (h1 >>> 25);
    h2 = (h2 << 11) | (h2 >>> 21);
  }
  let val = ((h1 ^ h2) >>> 0) % 390625;
  let out = "";
  for (let i = 0; i < 4; i++) {
    out = SAFE_ALPHA[val % 25] + out;
    val = Math.floor(val / 25);
  }
  return out;
}

function generateSalt4() {
  let s = "";
  if (window.crypto && window.crypto.getRandomValues) {
    const buf = new Uint32Array(4);
    window.crypto.getRandomValues(buf);
    for (let i = 0; i < 4; i++) s += SAFE_ALPHA[buf[i] % 25];
  } else {
    for (let i = 0; i < 4; i++) s += SAFE_ALPHA[Math.floor(Math.random() * 25)];
  }
  return s;
}

function getCurrentJJHHMM() {
  const now = new Date();
  const jj = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return jj + hh + mm;
}

function sanitizeStudentId(raw) {
  return raw
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 4);
}

const startIdInput = document.getElementById("start-student-id");
const startIdCounter = document.getElementById("start-id-counter");
const startIdError = document.getElementById("start-id-error");
const btnStartMission = document.getElementById("btn-start-mission");

function launchMissionWithId() {
  const cleanId = sanitizeStudentId(startIdInput.value);
  startIdInput.value = cleanId;
  if (cleanId.length !== 4) {
    startIdError.style.display = "block";
    startIdInput.focus();
    return;
  }
  startIdError.style.display = "none";
  currentStudentId = cleanId;
  missionStarted = true;
  startTime = Date.now();

  sendSheetLog("connexion", {
    idEleve: currentStudentId,
    evenement: "DEMARRAGE"
  });

  document.getElementById("header-student-id").textContent = currentStudentId;
  document.getElementById("header-student-pill").style.display = "inline-flex";
  document.getElementById("header-progress-pill").style.display = "inline-flex";
  document.getElementById("stepper-bar").style.display = "grid";
  if (!profMode) document.getElementById("btn-open-prof").style.display = "inline-block";
  goToMission(1);
  const objModal = document.getElementById("objectives-modal");
  if (objModal) objModal.classList.add("open");
}

document.getElementById("btn-close-objectives").addEventListener("click", () => {
  document.getElementById("objectives-modal").classList.remove("open");
});
document.getElementById("objectives-modal").addEventListener("click", (e) => {
  if (e.target === document.getElementById("objectives-modal")) {
    document.getElementById("objectives-modal").classList.remove("open");
  }
});

startIdInput.addEventListener("input", (e) => {
  const clean = sanitizeStudentId(e.target.value);
  if (e.target.value !== clean) e.target.value = clean;
  const ok = clean.length === 4;
  startIdCounter.textContent = ok ? "4 / 4 caractères ✅" : `${clean.length} / 4 caractères`;
  startIdCounter.style.color = ok ? "var(--green)" : "var(--text-muted)";
  btnStartMission.disabled = !ok;
  if (ok) startIdError.style.display = "none";
});

startIdInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") launchMissionWithId();
});

btnStartMission.addEventListener("click", launchMissionWithId);

function bitsToHex4(bitsStr) {
  const padded16 = bitsStr.padEnd(16, "0").slice(0, 16);
  return parseInt(padded16, 2).toString(16).toUpperCase().padStart(4, "0");
}

function hex4ToBits(hex4, nbQ) {
  return parseInt(hex4, 16).toString(2).padStart(16, "0").slice(0, nbQ);
}

function forcedSetToHex2(setObj) {
  let mask = 0;
  setObj.forEach((num) => {
    if (num >= 1 && num <= 8) mask |= 1 << (num - 1);
  });
  return mask.toString(16).toUpperCase().padStart(2, "0");
}

function hex2ToForcedList(hex2) {
  const mask = parseInt(hex2, 16);
  const list = [];
  for (let i = 0; i < 8; i++) {
    if ((mask & (1 << i)) !== 0) list.push(i + 1);
  }
  return list;
}

function buildBilanCode(missionId, idEleve, score, nbQ, dureeMin, bitsStr, forcedHex2, jjhhmm, sel4) {
  const score2 = String(score).padStart(2, "0");
  const nbQ2 = String(nbQ).padStart(2, "0");
  const duree2 = String(Math.min(99, Math.max(1, dureeMin))).padStart(2, "0");
  const rep4 = bitsToHex4(bitsStr);
  const core = `${missionId}-${idEleve}-${score2}-${nbQ2}-${duree2}-${rep4}-${forcedHex2}-${jjhhmm}-${sel4}`;
  const cle4 = _sig4(core);
  return `${core}-${cle4}`;
}

function generateAndDisplayBilanCode() {
  codeGenerated = true;
  const cleanId = sanitizeStudentId(currentStudentId || "PROF").padEnd(4, "X");
  document.getElementById("bilan-locked-id").textContent = cleanId;

  const bitsStr = fixedResults.join("");
  const dureeMin = Math.min(99, Math.max(1, Math.round((Date.now() - startTime) / 60000)));
  const forcedHex2 = forcedSetToHex2(forcedLocks);
  const jjhhmm = getCurrentJJHHMM();
  const sel4 = generateSalt4();
  const fullCode = buildBilanCode(
    MISSION_ID,
    cleanId,
    qScore,
    TOTAL_QUESTIONS,
    dureeMin,
    bitsStr,
    forcedHex2,
    jjhhmm,
    sel4
  );

  const forcedList = hex2ToForcedList(forcedHex2);
  const forcedFmt = forcedList.length ? `${forcedList.length} (C${forcedList.join(", C")})` : "Aucun";
  const missedList = [];
  for (let q = 0; q < TOTAL_QUESTIONS; q++) {
    if (fixedResults[q] === 0) missedList.push(`Q${q + 1}`);
  }
  const tauxPct = `${Math.round((qScore / TOTAL_QUESTIONS) * 100)}%`;

  sendSheetLog("code", {
    idEleve: cleanId,
    codeBilan: fullCode,
    score: qScore,
    nbQ: TOTAL_QUESTIONS,
    taux: tauxPct,
    niveau: getLevelCode(qScore, TOTAL_QUESTIONS),
    dureeMin,
    cadenasForces: forcedFmt,
    questionsRatees: missedList.length ? missedList.join(", ") : "Aucune"
  });

  document.getElementById("code-choice-area").style.display = "none";
  document.getElementById("generated-code-text").textContent = fullCode;
  document.getElementById("code-output-area").classList.add("show");
  document.getElementById("quiz-locked-notice").style.display = "block";
  document.getElementById("btn-restart-mission").style.display = "inline-block";
  document.getElementById("btn-copy-code").textContent = "📋 Copier mon Code Bilan";
}

document.getElementById("btn-copy-code").addEventListener("click", () => {
  const codeText = document.getElementById("generated-code-text").textContent;
  const tmp = document.createElement("textarea");
  tmp.value = codeText;
  tmp.style.position = "fixed";
  tmp.style.opacity = "0";
  document.body.appendChild(tmp);
  tmp.select();
  try {
    document.execCommand("copy");
  } catch (e) {}
  document.body.removeChild(tmp);
  const btn = document.getElementById("btn-copy-code");
  btn.textContent = "✅ Code copié !";
  setTimeout(() => {
    btn.textContent = "📋 Copier mon Code Bilan";
  }, 2200);
});

/* --- Mode Prof & Décodeur de Classe --- */
const profModal = document.getElementById("prof-modal");
const profInput = document.getElementById("prof-input");
const profErr = document.getElementById("prof-error");
const profPanel = document.getElementById("prof-panel");
let lastDecodedRows = [];

let profGateUnlocked = false;
let profGateTimer = null;
const badgeClasse = document.getElementById("badge-classe");
const btnOpenProf = document.getElementById("btn-open-prof");

badgeClasse.addEventListener("click", () => {
  profGateUnlocked = true;
  badgeClasse.classList.add("prof-armed");
  btnOpenProf.disabled = false;
  if (!profMode) btnOpenProf.style.display = "inline-block";
  clearTimeout(profGateTimer);
  profGateTimer = setTimeout(() => {
    profGateUnlocked = false;
    badgeClasse.classList.remove("prof-armed");
    btnOpenProf.disabled = true;
  }, 5000);
});

function openProfModal() {
  if (!profGateUnlocked) return;
  profInput.value = "";
  profErr.classList.remove("show");
  profModal.classList.add("open");
  setTimeout(() => profInput.focus(), 50);
}

function closeProfModal() {
  profModal.classList.remove("open");
}

function unlockAllMissions() {
  if (!missionStarted) {
    missionStarted = true;
    if (!currentStudentId) currentStudentId = "PROF";
    document.getElementById("header-student-id").textContent = currentStudentId;
    document.getElementById("header-student-pill").style.display = "inline-flex";
    document.getElementById("header-progress-pill").style.display = "inline-flex";
    document.getElementById("stepper-bar").style.display = "grid";
    goToMission(1);
  }
  unlockedUpTo = 5;
  [1, 2, 3].forEach((n) => {
    document.getElementById(`lock-box-${n}`).classList.add("unlocked");
    document.getElementById(`btn-next-${n}`).classList.add("show");
  });
  document.getElementById("lock-box-4").classList.add("solved");
  renderStepper();
}

function validateProf() {
  if (profInput.value === "profdetech") {
    profMode = true;
    document.getElementById("btn-open-prof").style.display = "none";
    document.getElementById("prof-badge").classList.add("show");
    closeProfModal();
    profPanel.classList.add("open");
    renderStepper();
  } else {
    profErr.classList.add("show");
    profInput.select();
  }
}

document.getElementById("btn-open-prof").addEventListener("click", openProfModal);
document.getElementById("btn-prof-cancel").addEventListener("click", closeProfModal);
document.getElementById("btn-prof-ok").addEventListener("click", validateProf);
profInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") validateProf();
  if (e.key === "Escape") closeProfModal();
});
profModal.addEventListener("click", (e) => {
  if (e.target === profModal) closeProfModal();
});

document.getElementById("btn-open-prof-panel").addEventListener("click", () => profPanel.classList.add("open"));
document.getElementById("btn-close-prof-panel").addEventListener("click", () => profPanel.classList.remove("open"));
profPanel.addEventListener("click", (e) => {
  if (e.target === profPanel) profPanel.classList.remove("open");
});
document.getElementById("btn-prof-unlock-all").addEventListener("click", () => {
  unlockAllMissions();
  profPanel.classList.remove("open");
});
document.getElementById("btn-prof-reset-all").addEventListener("click", () => window.location.reload());
document.getElementById("btn-reset-prof").addEventListener("click", () => window.location.reload());
document.getElementById("btn-prof-test-logs").addEventListener("click", () => {
  if (!isLogConfigured()) {
    alert("⚠️ Configurez d'abord LOG_WEBAPP_URL avec l'URL de votre déploiement Google Apps Script.");
    return;
  }
  const p1 = sendSheetLog("connexion", {
    idEleve: "TEST",
    evenement: "TEST_PROF",
    _forceTest: true
  });
  const p2 = sendSheetLog("code", {
    idEleve: "TEST",
    codeBilan: buildBilanCode(
      MISSION_ID,
      "TEST",
      8,
      TOTAL_QUESTIONS,
      5,
      "11111111",
      "00",
      getCurrentJJHHMM(),
      generateSalt4()
    ),
    score: 8,
    nbQ: TOTAL_QUESTIONS,
    taux: "100%",
    niveau: "TBM",
    dureeMin: 5,
    cadenasForces: "Aucun",
    questionsRatees: "Aucune",
    _forceTest: true
  });
  Promise.all([p1, p2]).then(() => {
    alert("✅ Logs de test envoyés ! Vérifiez les onglets web_connexion et web_codes dans Google Sheets.");
  });
});
document.getElementById("btn-prof-quit").addEventListener("click", () => {
  profMode = false;
  profPanel.classList.remove("open");
  document.getElementById("prof-badge").classList.remove("show");
  document.getElementById("btn-open-prof").style.display = "inline-block";
  renderStepper();
});

function getLevelCode(score, nbQ) {
  const ratio = nbQ > 0 ? score / nbQ : 0;
  if (ratio >= 0.85) return "TBM";
  if (ratio >= 0.6) return "MS";
  if (ratio >= 0.35) return "MF";
  return "MI";
}

document.getElementById("btn-decode-samples").addEventListener("click", () => {
  const c1 = buildBilanCode("4A", "L2D8", 7, 8, 14, "11011111", "00", "131042", "X7W9");
  const c2 = c1;
  const c3 = buildBilanCode("4A", "N4P7", 5, 8, 11, "10101110", "00", "131045", "K4P2").replace(
    "-05-08-",
    "-08-08-"
  );
  const c4 = buildBilanCode("4A", "E3M9", 8, 8, 1, "11111111", "04", "131046", "M3T8");

  document.getElementById("prof-decoder-input").value =
    `Lucas Dupont : ${c1}\n` +
    `Hugo Martin : ${c2}\n` +
    `Noah Petit : ${c3}\n` +
    `Emma Laurent : ${c4}`;
  analyzeClassCodes();
});

function analyzeClassCodes() {
  const rawLines = document
    .getElementById("prof-decoder-input")
    .value.split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const resultsDiv = document.getElementById("prof-decoder-results");
  const exportBtn = document.getElementById("btn-export-csv");

  if (rawLines.length === 0) {
    resultsDiv.innerHTML =
      '<p style="margin-top:12px; color:#b45309; font-weight:700;">⚠️ Colle au moins un Code Bilan dans la zone ci-dessus.</p>';
    exportBtn.style.display = "none";
    return;
  }

  const codeRegex =
    /(([345][A-Z])-([A-Z0-9]{4})-(\d{2})-(\d{2})-(\d{2})-([0-9A-F]{4})-([0-9A-F]{2})-(\d{6})-([A-Z0-9]{4})-([A-Z0-9]{4}))/i;
  const saltCounts = {};
  const parsed = rawLines.map((line, idx) => {
    const match = line.match(codeRegex);
    if (!match) {
      return { lineNum: idx + 1, prefix: line, validFormat: false };
    }
    const full = match[1].toUpperCase();
    const missionId = match[2].toUpperCase();
    const idEleve = match[3].toUpperCase();
    const score = parseInt(match[4], 10);
    const nbQ = parseInt(match[5], 10);
    const duree = parseInt(match[6], 10);
    const rep4 = match[7].toUpperCase();
    const forcedHex2 = match[8].toUpperCase();
    const jjhhmm = match[9];
    const sel4 = match[10].toUpperCase();
    const cle4 = match[11].toUpperCase();

    const bits = hex4ToBits(rep4, nbQ);
    const forcedList = hex2ToForcedList(forcedHex2);
    const dateHeureFmt = `J${jjhhmm.slice(0, 2)} • ${jjhhmm.slice(2, 4)}h${jjhhmm.slice(4, 6)}`;

    const prefix = line.slice(0, match.index).replace(/[:\-–—\s]+$/, "").trim() || `Ligne ${idx + 1}`;
    const core = `${missionId}-${idEleve}-${match[4]}-${match[5]}-${match[6]}-${rep4}-${forcedHex2}-${jjhhmm}-${sel4}`;
    const expectedCle = _sig4(core);
    const bitsSum = bits.split("").reduce((a, b) => a + parseInt(b, 10), 0);
    const sigOk = cle4 === expectedCle && bitsSum === score && nbQ >= 1 && nbQ <= 16;

    saltCounts[sel4] = (saltCounts[sel4] || 0) + 1;

    const missed = [];
    for (let q = 0; q < nbQ; q++) {
      if (bits[q] === "0") missed.push(`Q${q + 1}`);
    }

    return {
      lineNum: idx + 1,
      prefix,
      validFormat: true,
      full,
      missionId,
      idEleve,
      score,
      nbQ,
      niveau: getLevelCode(score, nbQ),
      bits,
      duree,
      forcedList,
      forcedFmt: forcedList.length ? `${forcedList.length} (C${forcedList.join(", C")})` : "Aucun",
      dateHeureFmt,
      sel4,
      sigOk,
      missed
    };
  });

  const qCorrectCounts = new Array(TOTAL_QUESTIONS).fill(0);
  let validCountForStats = 0;

  lastDecodedRows = parsed.map((r) => {
    if (!r.validFormat) {
      return { ...r, statusText: "❌ Format invalide", statusCls: "st-err" };
    }
    let statusText = "✅ Valide";
    let statusCls = "st-ok";

    if (!r.sigOk) {
      statusText = "❌ Code falsifié";
      statusCls = "st-err";
    } else if (saltCounts[r.sel4] > 1) {
      statusText = "🚨 COPIE DÉTECTÉE (doublon)";
      statusCls = "st-err";
    } else if (r.duree <= 1) {
      statusText = "⏱️ Trop rapide (< 2 min)";
      statusCls = "st-warn";
    } else if (r.forcedList.length > 0) {
      statusText = `⚠️ ${r.forcedList.length} cadenas forcé(s)`;
      statusCls = "st-warn";
    }

    if (r.sigOk && r.nbQ === TOTAL_QUESTIONS) {
      validCountForStats++;
      for (let q = 0; q < TOTAL_QUESTIONS; q++) {
        if (r.bits[q] === "1") qCorrectCounts[q]++;
      }
    }
    return { ...r, statusText, statusCls };
  });

  let html = `
    <div class="decoder-table-wrap">
      <table class="decoder-table">
        <thead>
          <tr>
            <th>Élève / Ligne</th>
            <th>Mission</th>
            <th>ID encodé</th>
            <th>Score</th>
            <th>Niveau</th>
            <th>Durée</th>
            <th>Cadenas forcés</th>
            <th>Jour / Heure</th>
            <th>Questions ratées</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
  `;

  lastDecodedRows.forEach((r) => {
    if (!r.validFormat) {
      html += `<tr>
        <td>${UI.escapeHtml(r.prefix)}</td><td colspan="8" style="color:#991b1b;">Code non reconnu</td>
        <td><span class="status-pill st-err">${UI.escapeHtml(r.statusText)}</span></td>
      </tr>`;
    } else {
      html += `<tr>
        <td><strong>${UI.escapeHtml(r.prefix)}</strong></td>
        <td><code>${UI.escapeHtml(r.missionId)}</code></td>
        <td><code>${UI.escapeHtml(r.idEleve)}</code></td>
        <td><strong>${r.score} / ${r.nbQ}</strong></td>
        <td><strong>${UI.escapeHtml(r.niveau)}</strong></td>
        <td>${r.duree} min</td>
        <td style="color:${r.forcedList.length ? "#b45309" : "#166534"}; font-weight:700;">${UI.escapeHtml(r.forcedFmt)}</td>
        <td>${UI.escapeHtml(r.dateHeureFmt)}</td>
        <td>${r.missed.length ? UI.escapeHtml(r.missed.join(", ")) : "Aucune"}</td>
        <td><span class="status-pill ${r.statusCls}">${UI.escapeHtml(r.statusText)}</span></td>
      </tr>`;
    }
  });
  html += `</tbody></table></div>`;

  if (validCountForStats > 0) {
    html += `<div class="class-errors-box">
      <h4 style="margin-bottom:10px; color:#1e3a8a;">📈 Taux de réussite de la classe par notion (${validCountForStats} copie(s) authentique(s))</h4>`;
    baseQuizData.forEach((q, idx) => {
      const pct = Math.round((qCorrectCounts[idx] / validCountForStats) * 100);
      const barColor = pct >= 75 ? "#16a34a" : pct >= 50 ? "#f59e0b" : "#dc2626";
      html += `
        <div class="err-bar-row">
          <span title="${UI.escapeHtml(q.topic)}">${UI.escapeHtml(q.topic)}</span>
          <div class="err-bar-track"><div class="err-bar-fill" style="width:${pct}%; background:${barColor};"></div></div>
          <span style="text-align:right;">${pct} %</span>
        </div>
      `;
    });
    html += `</div>`;
  }

  resultsDiv.innerHTML = html;
  exportBtn.style.display = "inline-block";
}

document.getElementById("btn-decode-codes").addEventListener("click", analyzeClassCodes);

document.getElementById("btn-export-csv").addEventListener("click", () => {
  if (!lastDecodedRows.length) return;
  const headers = [
    "Eleve / Ligne",
    "Mission",
    "ID encode",
    "Score",
    "Nb questions",
    "Niveau",
    "Duree (min)",
    "Cadenas forces",
    "Jour / Heure",
    "Questions ratees",
    "Statut"
  ];
  const lines = [headers.join(";")];
  lastDecodedRows.forEach((r) => {
    const row = r.validFormat
      ? [
          r.prefix,
          r.missionId,
          r.idEleve,
          r.score,
          r.nbQ,
          r.niveau,
          r.duree,
          r.forcedFmt,
          r.dateHeureFmt,
          r.missed.join(" "),
          r.statusText
        ]
      : [r.prefix, "", "", "", "", "", "", "", "", "", r.statusText];
    lines.push(row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";"));
  });
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "bilan_classe_microbit_4e.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

window.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-confirm-portal]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (!window.confirm("Veux-tu vraiment quitter la mission pour retourner au portail ?")) {
        event.preventDefault();
      }
    });
  });

  renderStepper();
  initLocks();
  renderSensors();
  initWiringLeds();
  updateM4Sim();
  prepareShuffledQuiz();
  renderQuizQ();
});
