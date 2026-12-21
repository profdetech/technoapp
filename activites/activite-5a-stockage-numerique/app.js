/* ==========================================================================
   Mission 5A : Le Stockage Numérique (5ème)
   Utilise le modèle commun ../../shared/css/mission.css + ./data.json
   ========================================================================== */

const SAFE_ALPHA = "23456789ACDEFHJKMNPRTVWXY";
const CODE_REGEX =
  /(([3456][A-Z])-([A-Z0-9]{4})-(\d{2})-(\d{2})-(\d{2})-([0-9A-F]{4})-([0-9A-F]{2})-(\d{6})-([A-Z0-9]{4})-([A-Z0-9]{4}))/i;

// === LOGGING GOOGLE SHEETS (web_connexion & web_codes) ===
const LOG_WEBAPP_URL =
  "https://script.google.com/macros/s/AKfycbwm-XjvASA3tqWjXWfFTK1WFuIf4EEeB1AqVQA9QC1OjGLNwjMxm1OdEWkDR2Gi5uE/exec";
const LOG_SKIP_PROF_MODE = true;

let config = null;
let ACTIVITY_ID = "activite-5a-stockage-numerique";
let MISSION_ID = "5A";
let MISSION_TITLE = "Mission 5A : Le Stockage Numérique";
let TOTAL_STEPS = 6;
let TOTAL_QUESTIONS = 10;
let stepLabels = [];
let lockChallenges = {};
let unitsData = [];
let labSupports = [];
let labFiles = [];
let m2Supports = [];
let m3Data = {};
let m5Choices = [];
let m5Cases = [];
let questionBank = [];

/* --- SVGs dédiés aux unités et aux 10 supports historiques --- */
const UNIT_SVGS = {
  o: `<svg width="42" height="42" viewBox="0 0 48 48"><rect x="6" y="6" width="36" height="36" rx="8" fill="#2563eb"/><text x="24" y="32" text-anchor="middle" fill="#fff" font-size="24" font-weight="800" font-family="sans-serif">A</text></svg>`,
  ko: `<svg width="42" height="42" viewBox="0 0 48 48"><rect x="9" y="5" width="30" height="38" rx="4" fill="#059669"/><line x1="15" y1="15" x2="33" y2="15" stroke="#fff" stroke-width="3"/><line x1="15" y1="23" x2="33" y2="23" stroke="#fff" stroke-width="3"/><line x1="15" y1="31" x2="26" y2="31" stroke="#fff" stroke-width="3"/></svg>`,
  mo: `<svg width="42" height="42" viewBox="0 0 48 48"><rect x="5" y="10" width="38" height="28" rx="5" fill="#d97706"/><circle cx="17" cy="20" r="4" fill="#fff"/><path d="M9 34 L19 24 L27 31 L33 25 L40 34 Z" fill="#fef08a"/></svg>`,
  go: `<svg width="42" height="42" viewBox="0 0 48 48"><rect x="5" y="9" width="38" height="30" rx="5" fill="#ea580c"/><polygon points="20,17 33,24 20,31" fill="#fff"/></svg>`,
  to: `<svg width="42" height="42" viewBox="0 0 48 48"><rect x="6" y="10" width="36" height="28" rx="6" fill="#4f46e5"/><circle cx="24" cy="24" r="9" fill="#c7d2fe"/><circle cx="24" cy="24" r="3" fill="#4f46e5"/></svg>`
};

const SUPPORT_SVGS = {
  perfo: `<svg width="68" height="50" viewBox="0 0 90 65"><rect x="10" y="10" width="70" height="45" rx="3" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/><rect x="20" y="20" width="8" height="5" fill="#1e293b"/><rect x="36" y="20" width="8" height="5" fill="#1e293b"/><rect x="52" y="32" width="8" height="5" fill="#1e293b"/><rect x="28" y="38" width="8" height="5" fill="#1e293b"/></svg>`,
  ramac: `<svg width="68" height="50" viewBox="0 0 90 65"><rect x="16" y="6" width="58" height="53" rx="4" fill="#cbd5e1" stroke="#334155" stroke-width="2.5"/><rect x="22" y="12" width="30" height="40" fill="#93c5fd" stroke="#1d4ed8"/><line x1="25" y1="22" x2="49" y2="22" stroke="#1e3a8a" stroke-width="2"/><line x1="25" y1="32" x2="49" y2="32" stroke="#1e3a8a" stroke-width="2"/><line x1="25" y1="42" x2="49" y2="42" stroke="#1e3a8a" stroke-width="2"/><rect x="57" y="14" width="11" height="9" fill="#ef4444"/></svg>`,
  k7: `<svg width="68" height="50" viewBox="0 0 90 65"><rect x="8" y="10" width="74" height="46" rx="5" fill="#334155" stroke="#0f172a" stroke-width="2.5"/><rect x="14" y="15" width="62" height="22" rx="2" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/><rect x="24" y="21" width="42" height="12" rx="6" fill="#1e293b"/><circle cx="32" cy="27" r="4.5" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5"/><circle cx="58" cy="27" r="4.5" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5"/><line x1="36" y1="27" x2="54" y2="27" stroke="#b45309" stroke-width="2.5"/><polygon points="22,56 26,44 64,44 68,56" fill="#475569" stroke="#1e293b" stroke-width="1.5"/><circle cx="33" cy="51" r="2" fill="#0f172a"/><circle cx="57" cy="51" r="2" fill="#0f172a"/></svg>`,
  disquette: `<svg width="68" height="50" viewBox="0 0 90 65"><path d="M20 6 H66 L72 12 V59 H20 Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.5"/><rect x="32" y="6" width="24" height="18" fill="#cbd5e1"/><rect x="27" y="34" width="36" height="25" fill="#ffffff"/></svg>`,
  cd: `<svg width="68" height="50" viewBox="0 0 90 65"><circle cx="45" cy="32" r="26" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2.5"/><circle cx="45" cy="32" r="7" fill="#ffffff" stroke="#4f46e5" stroke-width="2"/></svg>`,
  hdd: `<svg width="68" height="50" viewBox="0 0 90 65"><rect x="16" y="6" width="58" height="53" rx="5" fill="#e2e8f0" stroke="#334155" stroke-width="2.5"/><circle cx="42" cy="32" r="18" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><circle cx="42" cy="32" r="5" fill="#334155"/><line x1="64" y1="48" x2="46" y2="36" stroke="#ea580c" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  usb: `<svg width="68" height="50" viewBox="0 0 90 65"><rect x="14" y="21" width="20" height="22" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><rect x="34" y="16" width="42" height="32" rx="6" fill="#059669" stroke="#064e3b" stroke-width="2.5"/></svg>`,
  microsd: `<svg width="68" height="50" viewBox="0 0 90 65"><path d="M28 8 H62 V57 H28 V30 L34 24 V8 Z" fill="#1e293b"/><rect x="38" y="14" width="18" height="11" fill="#f59e0b"/><text x="45" y="46" text-anchor="middle" fill="#38bdf8" font-size="10" font-weight="800" font-family="sans-serif">SD</text></svg>`,
  ssd: `<svg width="68" height="50" viewBox="0 0 90 65"><rect x="12" y="14" width="66" height="36" rx="6" fill="#065f46" stroke="#064e3b" stroke-width="2.5"/><rect x="20" y="22" width="18" height="20" fill="#1e293b"/><rect x="42" y="22" width="18" height="20" fill="#1e293b"/><rect x="64" y="22" width="8" height="20" fill="#f59e0b"/></svg>`,
  cloud: `<svg width="68" height="50" viewBox="0 0 90 65"><path d="M24 50 H66 A12 12 0 0 0 68 27 A16 16 0 0 0 36 21 A12 12 0 0 0 24 50 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="2.5"/></svg>`
};

/* --- État de session --- */
let missionStarted = false;
let currentStudentId = "";
let currentStep = 1;
let unlockedUpTo = 1;
let profMode = false;
let startTime = Date.now();
let toastTimer = null;

const completedSteps = new Set();
const forcedLocks = new Set();
const lockSolved = { 1: false, 2: false, 3: false, 4: false, 5: false };

const m1Visited = new Set();
let activeLabSup = null;
let labCounts = { doc: 0, photo: 0, song: 0, movie: 0, game: 0 };
const labTestedSupports = new Set();

const m2Visited = new Set();
let m2ActiveId = null;

let m3Family = "hdd";
let m3Step = 0;
const m3Explored = { hdd: false, usb: false, sd: false };
let m3TowerDone = false;
let tModMB = 32000;
let tModLabel = "1 Clé USB (32 Go)";
let tOldKey = "k7";

let m4SpeedDone = false;
let m4ShockDone = false;

const m5SolvedCases = new Set();
const m5UserAnswers = {};

let activeQuizQuestions = [];
let qIdx = 0;
let qScore = 0;
let qLock = false;
let fixedResults = [];
let codeGenerated = false;
let lastGeneratedCode = "";
let lastDecodedRows = [];

/* --- Google Sheets logging --- */
function isLogConfigured() {
  return typeof LOG_WEBAPP_URL === "string" && LOG_WEBAPP_URL.startsWith("https://script.google.com/");
}

function sendSheetLog(payload) {
  if (!isLogConfigured()) return false;
  const forceTest = Boolean(payload && payload._forceTest);
  if (LOG_SKIP_PROF_MODE && profMode && !forceTest) return false;

  const cleanPayload = { ...payload };
  delete cleanPayload._forceTest;

  try {
    fetch(LOG_WEBAPP_URL, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(cleanPayload)
    }).catch(() => {});
    return true;
  } catch (e) {
    return false;
  }
}

/* --- Stepper & Navigation --- */
function showLockToast(msg) {
  const t = document.getElementById("lock-toast");
  t.textContent = msg || "🔒 Termine la mission précédente pour débloquer cette étape !";
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

function renderStepper() {
  const doneCount = completedSteps.size;
  const pct = TOTAL_STEPS > 0 ? Math.round((doneCount / TOTAL_STEPS) * 100) : 0;
  document.getElementById("global-prog-text").textContent = `${pct} % (${doneCount} / ${TOTAL_STEPS} missions)`;
  document.getElementById("global-prog-fill").style.width = `${pct}%`;

  const stepper = document.getElementById("stepper-bar");
  stepper.style.setProperty("--steps-count", TOTAL_STEPS);
  stepper.innerHTML = stepLabels
    .map((label, idx) => {
      const num = idx + 1;
      const isDone = completedSteps.has(num);
      const isCurrent = missionStarted && currentStep === num;
      const isLocked = !profMode && (!missionStarted || num > unlockedUpTo);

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
      if (isCurrent) cls += " current";

      return `<button type="button" class="${cls}" onclick="tryGoMission(${num})" aria-label="Étape ${num} : ${UI.escapeHtml(label)}"><span>${icon}</span><span>${UI.escapeHtml(label)}</span></button>`;
    })
    .join("");
}

window.tryGoMission = (num) => {
  if (!missionStarted && !profMode) return;
  if (!profMode && num > unlockedUpTo) {
    showLockToast();
    return;
  }
  goToMission(num);
};

window.goToMission = (num) => {
  if (num > unlockedUpTo) unlockedUpTo = num;
  currentStep = num;
  document.querySelectorAll(".mission-panel").forEach((p) => p.classList.remove("active"));
  document.getElementById(`mission-${num}`).classList.add("active");
  renderStepper();
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.openObjectivesModal = () => {
  document.getElementById("objectives-modal").classList.add("open");
};

/* --- Cadenas (1 à 5) --- */
function renderLockChallenge(mNum) {
  const cfg = lockChallenges[mNum];
  const container = document.getElementById(`lock-opts-${mNum}`);
  if (!cfg || !container) return;
  container.innerHTML = cfg.options
    .map(
      (opt, idx) =>
        `<button type="button" class="lock-opt-btn" onclick="checkLock(${mNum}, ${idx}, this)">${UI.escapeHtml(opt)}</button>`
    )
    .join("");
}

function completeMissionStep(mNum, wasForced) {
  lockSolved[mNum] = true;
  const box = document.getElementById(`lock-box-${mNum}`);
  const chk = document.getElementById(`m${mNum}-chk-lock`);
  const forceZone = document.getElementById(`force-zone-${mNum}`);

  if (wasForced) {
    forcedLocks.add(mNum);
    box.classList.remove("unlocked");
    box.classList.add("forced-state");
    chk.classList.remove("ok");
    chk.classList.add("forced");
    chk.textContent = `⚠️ Défi Cadenas ${mNum} forcé`;
  } else {
    box.classList.remove("unlocked", "forced-state");
    box.classList.add("solved");
    chk.classList.remove("forced");
    chk.classList.add("ok");
    chk.textContent = `✅ Défi Cadenas ${mNum} réussi`;
  }

  if (forceZone) forceZone.style.display = "none";
  document.querySelectorAll(`#lock-opts-${mNum} .lock-opt-btn`).forEach((b) => (b.disabled = true));
  document.getElementById(`btn-next-${mNum}`).classList.add("show");

  completedSteps.add(mNum);
  if (unlockedUpTo < mNum + 1) unlockedUpTo = mNum + 1;
  renderStepper();
}

window.checkLock = (mNum, idx, btnEl) => {
  if (lockSolved[mNum]) return;
  const cfg = lockChallenges[mNum];
  const fb = document.getElementById(`lock-fb-${mNum}`);
  if (idx === cfg.answer) {
    btnEl.classList.add("correct");
    fb.className = "lock-feedback show ok";
    fb.textContent = "🔓 " + cfg.okMsg;
    completeMissionStep(mNum, false);
  } else {
    btnEl.classList.add("wrong");
    fb.className = "lock-feedback show ko";
    fb.textContent = "❌ Pas tout à fait ! " + cfg.hint;
  }
};

window.askForceLock = (mNum) => {
  if (lockSolved[mNum]) return;
  document.getElementById(`force-confirm-${mNum}`).classList.add("show");
};

window.cancelForceLock = (mNum) => {
  document.getElementById(`force-confirm-${mNum}`).classList.remove("show");
};

window.confirmForceLock = (mNum) => {
  if (lockSolved[mNum]) return;
  const fb = document.getElementById(`lock-fb-${mNum}`);
  fb.className = "lock-feedback show ko";
  fb.textContent = `⚠️ Cadenas ${mNum} débloqué par forçage. Cette action est enregistrée dans ton Code Bilan.`;
  completeMissionStep(mNum, true);
};

/* --- Mission 1 : Échelle des volumes & Labo --- */
function fmtKB(kb) {
  if (kb <= 0) return "0 Ko";
  if (kb < 1000) return `${Math.round(kb)} Ko`;
  if (kb < 1000000) return `${(kb / 1000).toFixed(2).replace(".", ",")} Mo`;
  if (kb < 1000000000) return `${(kb / 1000000).toFixed(2).replace(".", ",")} Go`;
  return `${(kb / 1000000000).toFixed(2).replace(".", ",")} To`;
}

function checkM1Unlock() {
  const chkUnits = document.getElementById("m1-chk-units");
  chkUnits.textContent = `${m1Visited.size === 5 ? "✅" : "☐"} ${m1Visited.size} / 5 unités explorées`;
  if (m1Visited.size === 5) chkUnits.classList.add("ok");

  const oldTested = labTestedSupports.has("k7") || labTestedSupports.has("floppy");
  const countSups = Math.min(labTestedSupports.size, 2);
  const labOk = labTestedSupports.size >= 2 && oldTested;
  const chkLab = document.getElementById("m1-chk-lab");
  chkLab.textContent = `${labOk ? "✅" : "☐"} ${countSups} / 2 supports testés (dont K7 ou Disquette)`;
  if (labOk) chkLab.classList.add("ok");

  if (m1Visited.size === 5 && labOk && !lockSolved[1]) {
    document.getElementById("lock-box-1").classList.add("unlocked");
  }
}

function renderMission1Units() {
  document.getElementById("m1-units-grid").innerHTML = unitsData
    .map(
      (u) => `
    <button type="button" class="unit-card ${u.cls} ${m1Visited.has(u.id) ? "revealed" : ""}" onclick="revealUnit('${u.id}')">
      <div class="unit-title-pill">${UI.escapeHtml(u.title)}</div>
      <span class="unit-closed-hint">👆 Clique pour découvrir</span>
      <div class="unit-revealed-content">
        ${UNIT_SVGS[u.id] || ""}
        <div style="font-weight:800; font-size:0.86rem; color:#475569;">${UI.escapeHtml(u.rule)}</div>
        <div style="font-weight:700; font-size:0.86rem;">${UI.escapeHtml(u.repere)}</div>
      </div>
    </button>
  `
    )
    .join("");
  checkM1Unlock();
}

window.revealUnit = (id) => {
  m1Visited.add(id);
  renderMission1Units();
};

function renderLab() {
  document.getElementById("m1-lab-supports").innerHTML = labSupports
    .map(
      (s) =>
        `<button type="button" class="choice-btn ${s.id === activeLabSup.id ? "active" : ""}" onclick="pickLabSup('${s.id}')">${s.icon} ${UI.escapeHtml(s.name)} (${UI.escapeHtml(s.label)})</button>`
    )
    .join("");

  document.getElementById("m1-file-grid").innerHTML = labFiles
    .map(
      (f) => `
    <div class="file-card">
      <div style="font-size:0.88rem; font-weight:700;">${f.icon} ${UI.escapeHtml(f.name)}<br><small style="color:#64748b;">${UI.escapeHtml(f.label)}</small></div>
      <div style="display:flex; align-items:center; gap:6px;">
        <button type="button" class="step-btn" onclick="modFile('${f.key}', -1)">−</button>
        <strong style="min-width:20px; text-align:center;">${labCounts[f.key]}</strong>
        <button type="button" class="step-btn" onclick="modFile('${f.key}', 1)">+</button>
      </div>
    </div>
  `
    )
    .join("");

  const used = labFiles.reduce((s, f) => s + labCounts[f.key] * f.sizeKB, 0);
  const rem = Math.max(0, activeLabSup.capKB - used);
  const pct = Math.min((used / activeLabSup.capKB) * 100, 100);

  document.getElementById("m1-gauge-name").textContent = `${activeLabSup.icon} ${activeLabSup.name} (${activeLabSup.label})`;
  document.getElementById("m1-gauge-usage").textContent = `${fmtKB(used)} / ${activeLabSup.label} (${pct.toFixed(1).replace(".", ",")} %)`;
  document.getElementById("m1-gauge-rem").textContent = `Espace restant : ${fmtKB(rem)}`;

  const fill = document.getElementById("m1-gauge-fill");
  fill.style.width = `${pct}%`;
  fill.className = "gauge-fill" + (pct >= 90 ? " full" : pct >= 65 ? " warn" : "");
}

window.pickLabSup = (id) => {
  activeLabSup = labSupports.find((s) => s.id === id);
  window.clearLab();
};

window.clearLab = () => {
  labCounts = { doc: 0, photo: 0, song: 0, movie: 0, game: 0 };
  document.getElementById("m1-lab-alert").classList.remove("show");
  renderLab();
};

window.modFile = (key, delta) => {
  const file = labFiles.find((f) => f.key === key);
  const alertEl = document.getElementById("m1-lab-alert");
  alertEl.classList.remove("show");

  labTestedSupports.add(activeLabSup.id);
  checkM1Unlock();

  if (delta < 0) {
    if (labCounts[key] > 0) labCounts[key]--;
    renderLab();
    return;
  }

  const used = labFiles.reduce((s, f) => s + labCounts[f.key] * f.sizeKB, 0);
  if (used + file.sizeKB > activeLabSup.capKB) {
    alertEl.textContent = `😲 Ça déborde ! Impossible d'ajouter ${file.icon} ${file.name} (${file.label}) sur ${activeLabSup.name} (${activeLabSup.label}).`;
    alertEl.classList.add("show");
    return;
  }

  labCounts[key]++;
  renderLab();
};

/* --- Mission 2 : Frise historique --- */
function renderMission2() {
  document.getElementById("m2-timeline-grid").innerHTML = m2Supports
    .map(
      (s) => `
    <button type="button" class="tl-btn ${s.id === m2ActiveId ? "active" : ""} ${m2Visited.has(s.id) ? "visited" : ""}" onclick="inspectSupport('${s.id}')">
      ${s.star ? '<span class="tl-star" title="Obligatoire">⭐</span>' : ""}
      <span class="tl-check">✅</span>
      <span class="tl-year">${UI.escapeHtml(s.year)}</span>
      ${SUPPORT_SVGS[s.id] || ""}
      <span class="tl-name">${UI.escapeHtml(s.name)}</span>
    </button>
  `
    )
    .join("");

  const detail = document.getElementById("m2-support-detail");
  if (!m2ActiveId) {
    detail.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:18px; color:#475569; font-weight:700;">👆 Clique sur un support dans la frise ci-dessus pour lire sa fiche détaillée !</div>`;
  } else {
    const cur = m2Supports.find((s) => s.id === m2ActiveId);
    detail.innerHTML = `
      <div class="support-visual-box">
        <div style="transform:scale(1.3); margin:6px 0;">${SUPPORT_SVGS[cur.id] || ""}</div>
        <span class="tech-badge ${cur.techCls}">${UI.escapeHtml(cur.tech)}</span>
      </div>
      <div>
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <span class="tl-year" style="font-size:0.86rem; padding:4px 10px;">${UI.escapeHtml(cur.year)}</span>
          <h3 style="font-size:1.3rem;">${UI.escapeHtml(cur.name)} ${cur.star ? "⭐" : ""}</h3>
        </div>
        <div class="detail-cap-box">
          <div style="font-size:1.12rem; font-weight:800; color:#1d4ed8;">Capacité : ${UI.escapeHtml(cur.cap)}</div>
          <div style="font-weight:600; margin-top:3px;">${UI.escapeHtml(cur.repere)}</div>
        </div>
        <div class="anecdote-box"><strong>💡 Anecdote :</strong> ${UI.escapeHtml(cur.anecdote)}</div>
      </div>
    `;
  }

  const chkCount = document.getElementById("m2-chk-count");
  const chkK7 = document.getElementById("m2-chk-k7");
  const chkHdd = document.getElementById("m2-chk-hdd");

  chkCount.textContent = `${m2Visited.size >= 5 ? "✅" : "☐"} ${Math.min(m2Visited.size, 5)} / 5 supports explorés`;
  if (m2Visited.size >= 5) chkCount.classList.add("ok");
  if (m2Visited.has("k7")) {
    chkK7.classList.add("ok");
    chkK7.textContent = "✅ Cassette K7 ⭐ inspectée";
  }
  if (m2Visited.has("hdd")) {
    chkHdd.classList.add("ok");
    chkHdd.textContent = "✅ Disque Dur HDD ⭐ inspecté";
  }

  if (m2Visited.size >= 5 && m2Visited.has("k7") && m2Visited.has("hdd") && !lockSolved[2]) {
    document.getElementById("lock-box-2").classList.add("unlocked");
  }
}

window.inspectSupport = (id) => {
  m2ActiveId = id;
  m2Visited.add(id);
  renderMission2();
};

/* --- Mission 3 : Évolution & Tour des Supports --- */
function checkM3Unlock() {
  const famCount = ["hdd", "usb", "sd"].filter((k) => m3Explored[k]).length;
  const cFam = document.getElementById("m3-chk-families");
  cFam.textContent = `${famCount === 3 ? "✅" : "☐"} ${famCount} / 3 supports explorés (HDD, USB, SD)`;
  if (famCount === 3) cFam.classList.add("ok");

  const cTow = document.getElementById("m3-chk-tower");
  if (m3TowerDone) {
    cTow.classList.add("ok");
    cTow.textContent = "✅ Comparaison faite dans la Tour des Supports";
  }

  if (famCount === 3 && m3TowerDone && !lockSolved[3]) {
    document.getElementById("lock-box-3").classList.add("unlocked");
  }
}

function renderMission3() {
  const fam = m3Data[m3Family];
  const steps = fam.steps;
  if (m3Step >= steps.length) m3Step = steps.length - 1;
  const cur = steps[m3Step];

  const slider = document.getElementById("m3-slider");
  slider.max = steps.length - 1;
  slider.value = m3Step;
  document.getElementById("m3-slider-label").textContent = `${cur.y} — ${cur.cap}`;

  const padX = 48;
  const baseY = 182;
  const topY = 30;
  const w = 500 - padX * 2;
  const pts = steps.map((st, i) => ({
    x: padX + (i / (steps.length - 1)) * w,
    y: baseY - (st.pct / 100) * (baseY - topY),
    st,
    i
  }));

  const polyPoints = pts.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPoints = `${padX},${baseY} ${polyPoints} ${pts[pts.length - 1].x},${baseY}`;

  let svg = `
    <line x1="30" y1="${baseY}" x2="475" y2="${baseY}" stroke="#94a3b8" stroke-width="2"/>
    <polygon points="${areaPoints}" fill="${fam.color}" opacity="0.14"/>
    <polyline points="${polyPoints}" fill="none" stroke="${fam.color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  `;

  pts.forEach((p) => {
    const isSel = p.i === m3Step;
    svg += `
      <g style="cursor:pointer;" onclick="setM3Step(${p.i})">
        <circle cx="${p.x}" cy="${p.y}" r="${isSel ? 10 : 7}" fill="${isSel ? fam.color : "#ffffff"}" stroke="${fam.color}" stroke-width="3"/>
        <text x="${p.x}" y="${p.y - 14}" text-anchor="middle" fill="#0f172a" font-size="${isSel ? 12.5 : 11}" font-weight="800" font-family="sans-serif">${p.st.cap}</text>
        <text x="${p.x}" y="${baseY + 20}" text-anchor="middle" fill="${isSel ? fam.color : "#475569"}" font-size="11.5" font-weight="800" font-family="sans-serif">${p.st.y}</text>
      </g>
    `;
  });
  document.getElementById("m3-chart-svg").innerHTML = svg;

  const card = document.getElementById("m3-detail-card");
  card.style.borderColor = fam.color;
  card.innerHTML = `
    <div>
      <span style="display:inline-block; background:${fam.color}; color:#fff; padding:3px 12px; border-radius:999px; font-size:0.84rem; font-weight:800;">${UI.escapeHtml(fam.title)} • ${UI.escapeHtml(cur.y)}</span>
      <div style="font-size:1.75rem; font-weight:900; margin-top:6px;">${UI.escapeHtml(cur.cap)}</div>
    </div>
    <div class="evo-mult-badge">${UI.escapeHtml(cur.mult)}</div>
    <div class="evo-reperes">
      <div class="evo-repere-pill">${UI.escapeHtml(cur.rep1)}</div>
      <div class="evo-repere-pill">${UI.escapeHtml(cur.rep2)}</div>
    </div>
  `;

  checkM3Unlock();
}

window.setM3Step = (idx) => {
  m3Step = idx;
  m3Explored[m3Family] = true;
  renderMission3();
};

const towerOlds = {
  k7: { name: "Cassettes K7", capMB: 0.5, thickM: 0.012, color: "#d97706" },
  floppy: { name: "Disquettes", capMB: 1.44, thickM: 0.0033, color: "#2563eb" },
  cd: { name: "CD-ROM", capMB: 700, thickM: 0.0012, color: "#7c3aed" }
};

function updateTower(record) {
  if (record) {
    m3TowerDone = true;
    checkM3Unlock();
  }
  const old = towerOlds[tOldKey];
  const count = Math.ceil(tModMB / old.capMB);
  const hM = count * old.thickM;

  document.getElementById("m3-tower-count").textContent = `${count.toLocaleString("fr-FR")} ${old.name}`;
  document.getElementById("m3-tower-height").textContent =
    hM >= 1000
      ? `Hauteur : ${(hM / 1000).toFixed(1).replace(".", ",")} km`
      : `Hauteur : ${hM.toFixed(1).replace(".", ",")} m`;

  let refName = "un élève de 5e (1,6 m)";
  let refH = 1.6;
  if (hM >= 100000) {
    refName = "la Station Spatiale ISS (400 km)";
    refH = 400000;
  } else if (hM >= 2000) {
    refName = "le Mont Blanc (4 808 m)";
    refH = 4808;
  } else if (hM >= 50) {
    refName = "la Tour Eiffel (330 m)";
    refH = 330;
  }

  const ratio = hM / refH;
  document.getElementById("m3-tower-text").innerHTML = `Pour égaler <strong>${UI.escapeHtml(tModLabel)}</strong>, cette pile atteint environ <strong>${
    ratio >= 1
      ? `${ratio.toFixed(1).replace(".", ",")} fois la hauteur de`
      : `${Math.round(ratio * 100)} % de`
  } ${refName}</strong> !`;

  const maxVal = Math.max(hM, refH);
  const pPx = Math.max(14, (hM / maxVal) * 130);
  const rPx = Math.max(18, (refH / maxVal) * 130);
  const gy = 165;

  document.getElementById("m3-tower-svg").innerHTML = `
    <rect x="60" y="${gy - pPx}" width="50" height="${pPx}" rx="3" fill="${old.color}" stroke="#1e293b" stroke-width="2"/>
    <text x="85" y="${gy - pPx - 6}" text-anchor="middle" fill="#1e3a8a" font-size="11" font-weight="800" font-family="sans-serif">${
      hM >= 1000 ? `${(hM / 1000).toFixed(1)} km` : `${hM.toFixed(0)} m`
    }</text>
    <text x="85" y="${gy + 16}" text-anchor="middle" fill="#1e293b" font-size="11" font-weight="700" font-family="sans-serif">Ta pile</text>
    <polygon points="210,${gy - rPx} 182,${gy} 238,${gy}" fill="#64748b"/>
    <text x="210" y="${gy + 16}" text-anchor="middle" fill="#1e293b" font-size="10.5" font-weight="700" font-family="sans-serif">${refName.split("(")[0]}</text>
  `;
}

/* --- Mission 4 : Duel HDD vs SSD --- */
function checkM4Unlock() {
  if (m4SpeedDone) {
    const el = document.getElementById("m4-chk-speed");
    el.classList.add("ok");
    el.textContent = "✅ Test de vitesse lancé";
    document.getElementById("btn-test-speed").classList.add("done");
  }
  if (m4ShockDone) {
    const el = document.getElementById("m4-chk-shock");
    el.classList.add("ok");
    el.textContent = "✅ Test de choc lancé";
    document.getElementById("btn-test-shock").classList.add("done");
  }
  if (m4SpeedDone && m4ShockDone && !lockSolved[4]) {
    document.getElementById("lock-box-4").classList.add("unlocked");
  }
}

window.runSpeedTest = () => {
  const hddFill = document.getElementById("hdd-speed-fill");
  const ssdFill = document.getElementById("ssd-speed-fill");
  hddFill.style.transition = "none";
  ssdFill.style.transition = "none";
  hddFill.style.width = "0%";
  ssdFill.style.width = "0%";

  document.getElementById("hdd-speed-label").textContent = "Démarrage PC / Copie : en cours (lent)...";
  document.getElementById("ssd-speed-label").textContent = "Démarrage PC / Copie : ultra-rapide !";

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      ssdFill.style.transition = "width 0.7s ease-out";
      hddFill.style.transition = "width 3.2s linear";
      ssdFill.style.width = "100%";
      hddFill.style.width = "100%";
    });
  });

  document.getElementById("duel-log").innerHTML =
    "⚡ <strong>Résultat du Test de vitesse :</strong> Le <strong>SSD</strong> termine en quelques secondes (puces électroniques), alors que le <strong>HDD</strong> met beaucoup plus de temps à déplacer son bras mécanique !";

  m4SpeedDone = true;
  checkM4Unlock();
};

window.runShockTest = () => {
  const cardHdd = document.getElementById("card-hdd");
  const cardSsd = document.getElementById("card-ssd");
  cardHdd.classList.remove("shock-alert");
  cardSsd.classList.remove("shock-safe");
  void cardHdd.offsetWidth;
  cardHdd.classList.add("shock-alert");
  cardSsd.classList.add("shock-safe");

  document.getElementById("duel-log").innerHTML =
    "💥 <strong>Résultat du Test de choc :</strong> En cas de chute, le bras mécanique du <strong>HDD</strong> risque de rayer le plateau (perte de données !). Le <strong>SSD</strong> n'a aucune pièce mobile : il résiste sans problème !";

  m4ShockDone = true;
  checkM4Unlock();
};

/* --- Mission 5 : Atelier Conseiller technique --- */
function checkM5Unlock() {
  const count = m5SolvedCases.size;
  const chk = document.getElementById("m5-chk-cases");
  chk.textContent = `${count === 5 ? "✅" : "☐"} ${count} / 5 besoins résolus`;
  if (count === 5) {
    chk.classList.add("ok");
    if (!lockSolved[5]) document.getElementById("lock-box-5").classList.add("unlocked");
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

/* --- Étape 6 : Quiz Final (10 questions mélangées) --- */
function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function initQuizSession() {
  if (codeGenerated) return;
  qIdx = 0;
  qScore = 0;
  qLock = false;
  fixedResults = new Array(TOTAL_QUESTIONS).fill(0);

  activeQuizQuestions = shuffleArray(questionBank).map((item) => ({
    id: item.id,
    topic: item.topic,
    q: item.q,
    why: item.why,
    shuffledOpts: shuffleArray(item.opts.map((text, idx) => ({ text, isCorrect: idx === item.ans })))
  }));

  document.getElementById("quiz-bilan").classList.remove("show");
  document.getElementById("quiz-active-area").style.display = "block";
  renderFinalQ();
}

function renderFinalQ() {
  qLock = false;
  const item = activeQuizQuestions[qIdx];
  document.getElementById("q-prog-label").textContent = `Question ${qIdx + 1} / ${TOTAL_QUESTIONS}`;
  document.getElementById("q-score-live").textContent = `Score : ${qScore} / ${TOTAL_QUESTIONS}`;
  document.getElementById("q-prog-fill").style.width = `${((qIdx + 1) / TOTAL_QUESTIONS) * 100}%`;
  document.getElementById("q-text").textContent = `${qIdx + 1}. ${item.q}`;
  document.getElementById("q-feedback").className = "quiz-feedback";
  document.getElementById("q-next-btn").style.display = "none";

  document.getElementById("q-options").innerHTML = item.shuffledOpts
    .map(
      (o, i) => `
    <button type="button" class="quiz-opt-btn" onclick="answerFinalQ(${i})">
      <strong>${String.fromCharCode(65 + i)}.</strong> <span>${UI.escapeHtml(o.text)}</span>
    </button>
  `
    )
    .join("");
}

window.answerFinalQ = (chosenIdx) => {
  if (qLock) return;
  qLock = true;
  const item = activeQuizQuestions[qIdx];
  const ok = item.shuffledOpts[chosenIdx].isCorrect;

  if (ok) qScore++;
  fixedResults[item.id] = ok ? 1 : 0;

  document.getElementById("q-score-live").textContent = `Score : ${qScore} / ${TOTAL_QUESTIONS}`;
  document.querySelectorAll("#q-options .quiz-opt-btn").forEach((b, i) => {
    b.disabled = true;
    if (item.shuffledOpts[i].isCorrect) b.classList.add("correct");
    else if (i === chosenIdx && !ok) b.classList.add("wrong");
  });

  const fb = document.getElementById("q-feedback");
  fb.className = `quiz-feedback show ${ok ? "ok" : "ko"}`;
  fb.innerHTML = `<strong>${ok ? "✅ Bonne réponse !" : "❌ Pas tout à fait !"}</strong><br><strong>Pourquoi ?</strong> ${UI.escapeHtml(item.why)}`;

  const nxt = document.getElementById("q-next-btn");
  nxt.textContent = qIdx === TOTAL_QUESTIONS - 1 ? "Voir mon Bilan Final 🏆" : "Question suivante →";
  nxt.style.display = "inline-block";
};

function getLevelCode(score, nbQ) {
  const pct = nbQ > 0 ? (score / nbQ) * 100 : 0;
  if (pct >= 85) return "TBM";
  if (pct >= 60) return "MS";
  if (pct >= 35) return "MF";
  return "MI";
}

function showFinalBilan() {
  completedSteps.add(TOTAL_STEPS);
  renderStepper();
  document.getElementById("quiz-active-area").style.display = "none";
  document.getElementById("quiz-bilan").classList.add("show");

  const pct = Math.round((qScore / TOTAL_QUESTIONS) * 100);
  const niveauCode = getLevelCode(qScore, TOTAL_QUESTIONS);
  document.getElementById("bilan-score").textContent = `${qScore} / ${TOTAL_QUESTIONS} (${pct} %)`;

  const lvl = document.getElementById("bilan-level");
  lvl.className = "bilan-level";
  if (niveauCode === "TBM") {
    lvl.classList.add("lvl-tbm");
    lvl.textContent = "🌟 TBM — Très Bonne Maîtrise";
  } else if (niveauCode === "MS") {
    lvl.classList.add("lvl-ms");
    lvl.textContent = "👍 MS — Maîtrise Satisfaisante";
  } else if (niveauCode === "MF") {
    lvl.classList.add("lvl-mf");
    lvl.textContent = "⚠️ MF — Maîtrise Fragile";
  } else {
    lvl.classList.add("lvl-mi");
    lvl.textContent = "📌 MI — Maîtrise Insuffisante";
  }

  if (typeof StorageManager !== "undefined") {
    StorageManager.saveProgress(ACTIVITY_ID, {
      completed: true,
      score: qScore,
      total: TOTAL_QUESTIONS,
      percent: pct
    });
  }

  const oks = questionBank.filter((q) => fixedResults[q.id] === 1);
  const kos = questionBank.filter((q) => fixedResults[q.id] === 0);
  document.getElementById("bilan-ok-list").innerHTML = oks.length
    ? oks.map((r) => `<li>✅ ${UI.escapeHtml(r.topic)}</li>`).join("")
    : "<li>Aucun point validé pour le moment.</li>";
  document.getElementById("bilan-ko-list").innerHTML = kos.length
    ? kos.map((r) => `<li>📌 ${UI.escapeHtml(r.topic)}</li>`).join("")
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

/* --- Code Bilan Universel (41 caractères) --- */
function sanitizeStudentId(raw) {
  return String(raw || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 4);
}

function bitsToHex4(bitsStr) {
  return parseInt(bitsStr.padEnd(16, "0").slice(0, 16), 2).toString(16).toUpperCase().padStart(4, "0");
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

function getCurrentJJHHMM() {
  const now = new Date();
  return (
    String(now.getDate()).padStart(2, "0") +
    String(now.getHours()).padStart(2, "0") +
    String(now.getMinutes()).padStart(2, "0")
  );
}

function generateSalt4() {
  let s = "";
  if (window.crypto?.getRandomValues) {
    const buf = new Uint32Array(4);
    window.crypto.getRandomValues(buf);
    for (let i = 0; i < 4; i++) s += SAFE_ALPHA[buf[i] % 25];
  } else {
    for (let i = 0; i < 4; i++) s += SAFE_ALPHA[Math.floor(Math.random() * 25)];
  }
  return s;
}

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

function buildBilanCode(missionId, idEleve, score, nbQ, dureeMin, bitsStr, forcedSet, forcedSalt4) {
  const cleanId = sanitizeStudentId(idEleve || "XXXX").padEnd(4, "X");
  const score2 = String(score).padStart(2, "0");
  const nbQ2 = String(nbQ).padStart(2, "0");
  const duree2 = String(Math.min(99, Math.max(1, dureeMin))).padStart(2, "0");
  const rep4 = bitsToHex4(bitsStr);
  const forced2 = forcedSetToHex2(forcedSet);
  const jjhhmm = getCurrentJJHHMM();
  const sel4 = forcedSalt4 || generateSalt4();
  const core = `${missionId}-${cleanId}-${score2}-${nbQ2}-${duree2}-${rep4}-${forced2}-${jjhhmm}-${sel4}`;
  return `${core}-${_sig4(core)}`;
}

function generateAndDisplayBilanCode() {
  codeGenerated = true;
  const idForCode = sanitizeStudentId(currentStudentId || "PROF").padEnd(4, "X");
  const duree = Math.max(1, Math.min(99, Math.round((Date.now() - startTime) / 60000)));
  const bitsStr = fixedResults.join("");
  const code = buildBilanCode(MISSION_ID, idForCode, qScore, TOTAL_QUESTIONS, duree, bitsStr, forcedLocks);
  lastGeneratedCode = code;

  const pct = Math.round((qScore / TOTAL_QUESTIONS) * 100);
  const niveauCode = getLevelCode(qScore, TOTAL_QUESTIONS);
  const forcedList = Array.from(forcedLocks).sort((a, b) => a - b);
  const forcedCsv = forcedList.length ? `C${forcedList.join(", C")}` : "Aucun";
  const missedList = [];
  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
    if (fixedResults[i] === 0) missedList.push(`Q${i + 1}`);
  }

  sendSheetLog({
    type: "code",
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: window.location.href,
    userAgent: navigator.userAgent || "",
    idEleve: idForCode,
    codeBilan: code,
    score: qScore,
    nbQ: TOTAL_QUESTIONS,
    taux: pct,
    niveau: niveauCode,
    dureeMin: duree,
    cadenasForces: forcedCsv,
    questionsRatees: missedList.length ? missedList.join(", ") : "Aucune"
  });

  document.getElementById("bilan-locked-id").textContent = idForCode;
  document.getElementById("code-choice-area").style.display = "none";
  document.getElementById("generated-code-text").textContent = code;
  document.getElementById("code-output-area").classList.add("show");
  document.getElementById("quiz-locked-notice").style.display = "block";
  document.getElementById("btn-restart-mission").style.display = "inline-block";
  document.getElementById("btn-copy-code").textContent = "📋 Copier mon Code Bilan";
}

/* --- Mode Prof & Décodeur de Classe --- */
function initProfMode() {
  const profModal = document.getElementById("prof-modal");
  const profInput = document.getElementById("prof-input");
  const profErr = document.getElementById("prof-error");
  const profPanel = document.getElementById("prof-panel");
  const badgeClasse = document.getElementById("badge-classe");
  const btnOpenProf = document.getElementById("btn-open-prof");

  let profGateUnlocked = false;
  let profGateTimer = null;

  badgeClasse.addEventListener("click", () => {
    if (profMode) {
      profPanel.classList.add("open");
      return;
    }
    profGateUnlocked = true;
    badgeClasse.classList.add("prof-armed");
    btnOpenProf.disabled = false;
    btnOpenProf.style.display = "inline-block";
    clearTimeout(profGateTimer);
    profGateTimer = setTimeout(() => {
      profGateUnlocked = false;
      badgeClasse.classList.remove("prof-armed");
      btnOpenProf.disabled = true;
    }, 5000);
  });

  const openProfModal = () => {
    if (!profGateUnlocked) return;
    profInput.value = "";
    profErr.classList.remove("show");
    profModal.classList.add("open");
    setTimeout(() => profInput.focus(), 50);
  };

  const closeProfModal = () => profModal.classList.remove("open");

  const unlockAllMissions = () => {
    if (!missionStarted) {
      missionStarted = true;
      currentStudentId = currentStudentId || "PROF";
      startTime = Date.now();
      document.getElementById("header-student-id").textContent = currentStudentId;
      document.getElementById("header-student-pill").style.display = "inline-flex";
      document.getElementById("header-progress-pill").style.display = "inline-flex";
      document.getElementById("stepper-bar").style.display = "grid";
      goToMission(1);
    }
    unlockedUpTo = TOTAL_STEPS;
    [1, 2, 3, 4, 5].forEach((n) => {
      document.getElementById(`lock-box-${n}`).classList.add("unlocked");
      document.getElementById(`btn-next-${n}`).classList.add("show");
    });
    renderStepper();
  };

  const validateProf = () => {
    if (profInput.value === "profdetech") {
      profMode = true;
      btnOpenProf.style.display = "none";
      document.getElementById("prof-badge").classList.add("show");
      closeProfModal();
      profPanel.classList.add("open");
      renderStepper();
    } else {
      profErr.classList.add("show");
      profInput.select();
    }
  };

  btnOpenProf.addEventListener("click", openProfModal);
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
    const testBits = "1".repeat(TOTAL_QUESTIONS);
    const testCode = buildBilanCode(MISSION_ID, "TEST", TOTAL_QUESTIONS, TOTAL_QUESTIONS, 12, testBits, new Set());
    sendSheetLog({
      _forceTest: true,
      type: "connexion",
      missionId: MISSION_ID,
      titre: MISSION_TITLE,
      page: window.location.href,
      userAgent: navigator.userAgent || "",
      idEleve: "TEST",
      evenement: "TEST"
    });
    sendSheetLog({
      _forceTest: true,
      type: "code",
      missionId: MISSION_ID,
      titre: MISSION_TITLE,
      page: window.location.href,
      userAgent: navigator.userAgent || "",
      idEleve: "TEST",
      codeBilan: testCode,
      score: TOTAL_QUESTIONS,
      nbQ: TOTAL_QUESTIONS,
      taux: 100,
      niveau: "TBM",
      dureeMin: 12,
      cadenasForces: "Aucun",
      questionsRatees: "Aucune"
    });
    alert(`✅ 2 requêtes de test envoyées vers Google Sheets !\n\n• Code test : ${testCode}`);
  });

  document.getElementById("btn-prof-quit").addEventListener("click", () => {
    profMode = false;
    badgeClasse.classList.remove("prof-armed");
    profPanel.classList.remove("open");
    document.getElementById("prof-badge").classList.remove("show");
    btnOpenProf.style.display = "inline-block";
    renderStepper();
  });

  document.getElementById("btn-decode-samples").addEventListener("click", () => {
    const c1 = buildBilanCode(MISSION_ID, "5A01", 9, TOTAL_QUESTIONS, 16, "1111111101", new Set());
    const c2 = buildBilanCode(MISSION_ID, "5A07", 7, TOTAL_QUESTIONS, 18, "1101101110", new Set([2, 4]));
    const c3 = buildBilanCode(MISSION_ID, "5A12", 8, TOTAL_QUESTIONS, 1, "1110110111", new Set());
    const c4Raw = buildBilanCode(MISSION_ID, "5A19", 6, TOTAL_QUESTIONS, 13, "1011010110", new Set());
    const c4Falsified = c4Raw.slice(0, -1) + (c4Raw.slice(-1) === "A" ? "C" : "A");

    document.getElementById("prof-decoder-input").value = [
      `Martin Léa : ${c1}`,
      `Bernard Hugo : ${c2}`,
      `Petit Chloé : ${c3}`,
      `Durand Noah : ${c4Falsified}`
    ].join("\n");
    analyzeClassCodes();
  });

  document.getElementById("btn-decode-codes").addEventListener("click", analyzeClassCodes);
  document.getElementById("btn-clear-decode").addEventListener("click", () => {
    document.getElementById("prof-decoder-input").value = "";
    document.getElementById("prof-decoder-results").innerHTML = "";
    document.getElementById("btn-export-csv").style.display = "none";
    lastDecodedRows = [];
  });
  document.getElementById("btn-export-csv").addEventListener("click", exportCsv);
}

function analyzeClassCodes() {
  const lines = document
    .getElementById("prof-decoder-input")
    .value.split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const resultsDiv = document.getElementById("prof-decoder-results");
  const exportBtn = document.getElementById("btn-export-csv");

  if (!lines.length) {
    resultsDiv.innerHTML =
      '<p style="margin-top:12px; color:#b45309; font-weight:700;">⚠️ Colle au moins un Code Bilan ci-dessus.</p>';
    exportBtn.style.display = "none";
    lastDecodedRows = [];
    return;
  }

  const saltCounts = {};
  const parsed = lines.map((line, idx) => {
    const match = line.match(CODE_REGEX);
    if (!match) return { validFormat: false, eleve: line.slice(0, 32), rawCode: line };

    const eleve =
      line.slice(0, match.index).trim().replace(/[:;\-\|\/]+$/g, "").trim() || `Ligne ${idx + 1}`;
    const fullCode = match[1].toUpperCase();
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
    const core = `${missionId}-${idEleve}-${match[4]}-${match[5]}-${match[6]}-${rep4}-${forcedHex2}-${jjhhmm}-${sel4}`;
    const bitsSum = bits.split("").reduce((acc, b) => acc + parseInt(b, 10), 0);
    const sigOk = cle4 === _sig4(core) && bitsSum === score && nbQ >= 1 && nbQ <= 16;

    saltCounts[sel4] = (saltCounts[sel4] || 0) + 1;

    const missed = [];
    for (let q = 0; q < nbQ; q++) {
      if (bits[q] === "0") missed.push(`Q${q + 1}`);
    }

    return {
      validFormat: true,
      fullCode,
      eleve,
      missionId,
      idEleve,
      score,
      nbQ,
      taux: nbQ > 0 ? Math.round((score / nbQ) * 100) : 0,
      niveau: getLevelCode(score, nbQ),
      duree,
      forcedList,
      forcedFmt: forcedList.length ? `C${forcedList.join(", C")}` : "Aucun",
      dateHeure: `J${jjhhmm.slice(0, 2)} • ${jjhhmm.slice(2, 4)}h${jjhhmm.slice(4, 6)}`,
      missedStr: missed.length ? missed.join(", ") : "Aucune",
      bits,
      sel4,
      sigOk
    };
  });

  parsed.forEach((r) => {
    if (!r.validFormat) {
      r.statusText = "❌ Format invalide";
      r.statusCls = "st-err";
    } else if (!r.sigOk) {
      r.statusText = "❌ Code falsifié";
      r.statusCls = "st-err";
    } else if (saltCounts[r.sel4] > 1) {
      r.statusText = "🚨 COPIE DÉTECTÉE";
      r.statusCls = "st-err";
    } else if (r.duree <= 1) {
      r.statusText = "⏱️ Trop rapide (<= 1 min)";
      r.statusCls = "st-warn";
    } else if (r.forcedList.length > 0) {
      r.statusText = `⚠️ Cadenas forcés (${r.forcedFmt})`;
      r.statusCls = "st-warn";
    } else {
      r.statusText = "✅ Valide";
      r.statusCls = "st-ok";
    }
  });

  lastDecodedRows = parsed;
  exportBtn.style.display = "inline-block";

  let html = `
    <div class="decoder-table-wrap">
      <table class="decoder-table">
        <thead>
          <tr>
            <th>Élève</th><th>Statut</th><th>Mission</th><th>ID</th><th>Score</th>
            <th>Niveau</th><th>Durée</th><th>Forcés</th><th>Jour/Heure</th><th>Ratées</th>
          </tr>
        </thead>
        <tbody>
  `;

  parsed.forEach((r) => {
    if (!r.validFormat) {
      html += `<tr><td>${UI.escapeHtml(r.eleve)}</td><td colspan="9"><span class="status-pill st-err">${UI.escapeHtml(r.statusText)}</span></td></tr>`;
    } else {
      html += `
        <tr>
          <td><strong>${UI.escapeHtml(r.eleve)}</strong></td>
          <td><span class="status-pill ${r.statusCls}">${UI.escapeHtml(r.statusText)}</span></td>
          <td><code>${UI.escapeHtml(r.missionId)}</code></td>
          <td><code>${UI.escapeHtml(r.idEleve)}</code></td>
          <td><strong>${r.score}/${r.nbQ}</strong> (${r.taux}%)</td>
          <td><strong>${UI.escapeHtml(r.niveau)}</strong></td>
          <td>${r.duree} min</td>
          <td style="color:${r.forcedList.length ? "#b45309" : "#166534"}; font-weight:700;">${UI.escapeHtml(r.forcedFmt)}</td>
          <td>${UI.escapeHtml(r.dateHeure)}</td>
          <td>${UI.escapeHtml(r.missedStr)}</td>
        </tr>
      `;
    }
  });
  html += `</tbody></table></div>`;

  const validCopies = parsed.filter((r) => r.validFormat && r.sigOk && r.nbQ === TOTAL_QUESTIONS);
  if (validCopies.length > 0) {
    html += `<div class="class-errors-box">
      <h4 style="margin-bottom:10px; color:#1e3a8a;">📈 Taux de réussite par notion (${validCopies.length} copie(s) valide(s))</h4>`;
    questionBank.forEach((q, idx) => {
      const okCount = validCopies.reduce((acc, r) => acc + (r.bits[idx] === "1" ? 1 : 0), 0);
      const pct = Math.round((okCount / validCopies.length) * 100);
      const barColor = pct >= 75 ? "#16a34a" : pct >= 45 ? "#f59e0b" : "#dc2626";
      html += `
        <div class="err-bar-row">
          <span title="${UI.escapeHtml(q.q)}">Q${idx + 1} • ${UI.escapeHtml(q.topic)}</span>
          <div class="err-bar-track"><div class="err-bar-fill" style="width:${pct}%; background:${barColor};"></div></div>
          <span style="text-align:right;">${pct} %</span>
        </div>
      `;
    });
    html += `</div>`;
  }

  resultsDiv.innerHTML = html;
}

function exportCsv() {
  if (!lastDecodedRows.length) return;
  const headers = [
    "Eleve",
    "Statut",
    "Mission",
    "ID_Eleve",
    "Score",
    "Nb_Questions",
    "Pourcentage",
    "Niveau",
    "Duree_min",
    "Cadenas_Forces",
    "Jour_Heure",
    "Questions_Ratees",
    "Code_Bilan"
  ];
  const lines = [headers.join(";")];
  lastDecodedRows.forEach((r) => {
    const row = r.validFormat
      ? [
          r.eleve,
          r.statusText,
          r.missionId,
          r.idEleve,
          r.score,
          r.nbQ,
          `${r.taux}%`,
          r.niveau,
          r.duree,
          r.forcedFmt,
          r.dateHeure,
          r.missedStr,
          r.fullCode
        ]
      : [r.eleve, r.statusText, "", "", "", "", "", "", "", "", "", "", r.rawCode];
    lines.push(row.map((v) => `"${String(v || "").replace(/"/g, '""')}"`).join(";"));
  });

  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `resultats_classe_mission_${MISSION_ID}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* --- Initialisation --- */
async function initMission() {
  const res = await fetch("./data.json");
  config = await res.json();

  document.querySelectorAll("[data-confirm-portal]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (!window.confirm("Veux-tu vraiment quitter la mission pour retourner au portail ?")) {
        event.preventDefault();
      }
    });
  });

  ACTIVITY_ID = config.id;
  MISSION_ID = config.missionId;
  MISSION_TITLE = config.titre;
  stepLabels = config.etapes;
  TOTAL_STEPS = stepLabels.length;
  lockChallenges = config.cadenas;
  unitsData = config.units;
  labSupports = config.labSupports;
  labFiles = config.labFiles;
  activeLabSup = labSupports[0];
  m2Supports = config.supportsHistoriques;
  m3Data = config.evolution;
  m5Choices = config.conseillerChoices;
  m5Cases = config.conseillerCases;
  questionBank = config.quiz;
  TOTAL_QUESTIONS = questionBank.length;

  document.title = `Technologie 5ème — ${config.titre}`;
  document.getElementById("badge-classe").textContent = config.badgeClasse;
  document.getElementById("hero-title").textContent = config.titre;
  document.getElementById("hero-subtitle").textContent = config.sousTitre;
  document.getElementById("bilan-title").textContent = config.bilanTitre;
  document.getElementById("objectives-modal-badge").textContent = config.badgeModal;
  document.getElementById("objectives-modal-list").innerHTML = config.objectifs
    .map((o) => `<li><span>✅</span><span>${UI.escapeHtml(o)}</span></li>`)
    .join("");

  const startIdInput = document.getElementById("start-student-id");
  const startIdCounter = document.getElementById("start-id-counter");
  const startIdError = document.getElementById("start-id-error");
  const btnStartMission = document.getElementById("btn-start-mission");

  const validateStart = () => {
    const clean = String(startIdInput.value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase();
    if (startIdInput.value !== clean) startIdInput.value = clean;
    const hasInvalid = /[^A-Z0-9]/.test(clean);
    const ok = !hasInvalid && clean.length === 4;

    startIdCounter.textContent = ok ? "4 / 4 caractères ✅" : `${clean.length} / 4 caractères`;
    startIdCounter.style.color = ok ? "var(--green)" : "var(--text-muted)";
    startIdError.style.display = hasInvalid ? "block" : "none";
    btnStartMission.disabled = !ok;
    return ok;
  };

  const launchMission = () => {
    if (!validateStart()) {
      startIdError.style.display = "block";
      startIdInput.focus();
      return;
    }
    currentStudentId = startIdInput.value.trim();
    missionStarted = true;
    startTime = Date.now();

    sendSheetLog({
      type: "connexion",
      missionId: MISSION_ID,
      titre: MISSION_TITLE,
      page: window.location.href,
      userAgent: navigator.userAgent || "",
      idEleve: currentStudentId,
      evenement: "DEMARRAGE"
    });

    document.getElementById("header-student-id").textContent = currentStudentId;
    document.getElementById("header-student-pill").style.display = "inline-flex";
    document.getElementById("header-progress-pill").style.display = "inline-flex";
    document.getElementById("stepper-bar").style.display = "grid";
    if (!profMode) document.getElementById("btn-open-prof").style.display = "inline-block";
    goToMission(1);
    openObjectivesModal();
  };

  startIdInput.addEventListener("input", validateStart);
  startIdInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") launchMission();
  });
  btnStartMission.addEventListener("click", launchMission);

  document.getElementById("btn-close-objectives").addEventListener("click", () => {
    document.getElementById("objectives-modal").classList.remove("open");
  });
  document.getElementById("objectives-modal").addEventListener("click", (e) => {
    if (e.target === document.getElementById("objectives-modal")) {
      document.getElementById("objectives-modal").classList.remove("open");
    }
  });

  document.getElementById("m3-slider").addEventListener("input", (e) => {
    m3Step = parseInt(e.target.value, 10);
    m3Explored[m3Family] = true;
    renderMission3();
  });

  document.querySelectorAll(".evo-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      m3Family = btn.dataset.evo;
      m3Step = 0;
      document
        .querySelectorAll(".evo-tab-btn")
        .forEach((b) => b.classList.remove("active-hdd", "active-usb", "active-sd"));
      btn.classList.add(m3Data[m3Family].activeCls);
      renderMission3();
    });
  });

  document.querySelectorAll("#m3-tower-mod .choice-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#m3-tower-mod .choice-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      tModMB = parseFloat(b.dataset.modMb);
      tModLabel = b.dataset.modLabel;
      updateTower(true);
    });
  });

  document.querySelectorAll("#m3-tower-old .choice-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#m3-tower-old .choice-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      tOldKey = b.dataset.old;
      updateTower(true);
    });
  });

  document.getElementById("q-next-btn").addEventListener("click", () => {
    qIdx++;
    if (qIdx < TOTAL_QUESTIONS) renderFinalQ();
    else showFinalBilan();
  });

  document.getElementById("btn-choice-restart-quiz").addEventListener("click", () => {
    if (!codeGenerated) initQuizSession();
  });
  document.getElementById("btn-finish-generate-code").addEventListener("click", () => {
    if (!codeGenerated) {
      document.getElementById("code-bilan-intro").textContent =
        "Ton Code Bilan a été généré avec l'identifiant saisi au début de la mission :";
      generateAndDisplayBilanCode();
    }
  });
  document.getElementById("btn-restart-mission").addEventListener("click", () => window.location.reload());

  document.getElementById("btn-copy-code").addEventListener("click", () => {
    if (!lastGeneratedCode) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(lastGeneratedCode).catch(() => {});
    } else {
      const ta = document.createElement("textarea");
      ta.value = lastGeneratedCode;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch (e) {}
      document.body.removeChild(ta);
    }
    const btn = document.getElementById("btn-copy-code");
    btn.textContent = "✅ Code copié !";
    setTimeout(() => {
      btn.textContent = "📋 Copier mon Code Bilan";
    }, 2200);
  });

  renderStepper();
  [1, 2, 3, 4, 5].forEach(renderLockChallenge);
  renderMission1Units();
  renderLab();
  renderMission2();
  renderMission3();
  updateTower(false);
  renderMission5();
  initQuizSession();
  initProfMode();
}

window.addEventListener("DOMContentLoaded", initMission);
