/* ==========================================================================
   Moteur générique du modèle « Mission » (ES6+)
   Charge la configuration depuis ./data.json et s'appuie sur StorageManager / UI
   ========================================================================== */

const SAFE_ALPHA = "23456789ACDEFHJKMNPRTVWXY";

let config = null;
let missionLabels = [];
let totalSteps = 0;
let totalQuestions = 0;
let baseQuizData = [];
let lockDefs = {};

let startTime = Date.now();
let currentStudentId = "";
let missionStarted = false;
let currentMission = 1;
let unlockedUpTo = 1;
let profMode = false;
const completedMissions = new Set();
const lockSolved = {};
const forcedLocks = new Set();
let toastTimer = null;

let shuffledQuiz = [];
let fixedResults = [];
let qIdx = 0;
let qScore = 0;
let qLocked = false;
let qRes = [];
let codeGenerated = false;
let lastDecodedRows = [];

/* --- Google Sheets optionnel --- */
function isLogConfigured() {
  const url = config?.logging?.webappUrl || "";
  return typeof url === "string" && url.startsWith("https://script.google.com/");
}

function sendSheetLog(type, payload) {
  if (!isLogConfigured()) return Promise.resolve(false);
  if (config?.logging?.skipProfMode && profMode && !payload._forceTest) {
    return Promise.resolve(false);
  }
  const body = JSON.stringify({
    type,
    missionId: config.missionId,
    titre: config.titre,
    page: window.location.href,
    userAgent: navigator.userAgent,
    ...payload
  });
  return fetch(config.logging.webappUrl, {
    method: "POST",
    mode: "no-cors",
    keepalive: true,
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body
  })
    .then(() => true)
    .catch(() => false);
}

/* --- Stepper & navigation --- */
function renderStepper() {
  const done = completedMissions.size;
  const pct = totalSteps > 0 ? Math.round((done / totalSteps) * 100) : 0;
  document.getElementById("global-prog-text").textContent = `${pct} % (${done} / ${totalSteps} missions)`;
  document.getElementById("global-prog-fill").style.width = `${pct}%`;

  const stepper = document.getElementById("stepper-bar");
  stepper.style.setProperty("--steps-count", totalSteps);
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

      return `<button type="button" class="${cls}" onclick="tryGoMission(${num})"><span>${icon}</span><span>${UI.escapeHtml(lbl)}</span></button>`;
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
  document.getElementById(`mission-${num}`)?.classList.add("active");
  renderStepper();
  window.scrollTo({ top: 0, behavior: "smooth" });
};

/* --- Cadenas --- */
function initLocks() {
  Object.entries(lockDefs).forEach(([n, def]) => {
    lockSolved[n] = false;
    const qEl = document.getElementById(`lock-q-${n}`);
    if (qEl && def.question) qEl.textContent = def.question;
    const optsEl = document.getElementById(`lock-opts-${n}`);
    if (optsEl) {
      optsEl.innerHTML = def.opts
        .map(
          (o, i) =>
            `<button type="button" class="lock-opt-btn" onclick="checkLock(${n}, ${i}, this)">${UI.escapeHtml(o)}</button>`
        )
        .join("");
    }
  });
}

window.askForceLock = (n) => {
  if (lockSolved[n]) return;
  document.getElementById(`force-confirm-${n}`)?.classList.add("show");
};

window.cancelForceLock = (n) => {
  document.getElementById(`force-confirm-${n}`)?.classList.remove("show");
};

window.confirmForceLock = (n) => {
  if (lockSolved[n]) return;
  lockSolved[n] = true;
  forcedLocks.add(n);

  const box = document.getElementById(`lock-box-${n}`);
  box?.classList.remove("unlocked");
  box?.classList.add("solved");

  document.querySelectorAll(`#lock-opts-${n} .lock-opt-btn`).forEach((b) => (b.disabled = true));
  const fb = document.getElementById(`lock-fb-${n}`);
  if (fb) {
    fb.className = "lock-feedback show ko";
    fb.textContent = `⚠️ Cadenas ${n} forcé : tu peux passer à la mission suivante (signalé dans ton Code Bilan).`;
  }
  const chk = document.getElementById(`m${n}-chk-lock`);
  if (chk) {
    chk.classList.add("ok");
    chk.textContent = `⚠️ Cadenas ${n} forcé`;
  }
  document.getElementById(`btn-next-${n}`)?.classList.add("show");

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
    document.getElementById(`lock-box-${n}`)?.classList.remove("unlocked");
    document.getElementById(`lock-box-${n}`)?.classList.add("solved");
    fb.className = "lock-feedback show ok";
    fb.textContent = "🔓 " + def.ok;

    const chk = document.getElementById(`m${n}-chk-lock`);
    if (chk) {
      chk.classList.add("ok");
      chk.textContent = `✅ Défi Cadenas ${n} réussi`;
    }

    document.getElementById(`btn-next-${n}`)?.classList.add("show");
    completedMissions.add(n);
    if (unlockedUpTo < n + 1) unlockedUpTo = n + 1;
    renderStepper();
  } else {
    btn.classList.add("wrong");
    fb.className = "lock-feedback show ko";
    fb.textContent = "❌ Pas tout à fait ! " + def.hint;
  }
};

/* --- Actions de démonstration du template (à remplacer par tes simulateurs) --- */
function bindTemplateDemos() {
  document.getElementById("btn-m1-demo")?.addEventListener("click", () => {
    const chk = document.getElementById("m1-chk-action");
    chk.classList.add("ok");
    chk.textContent = "✅ Action réalisée";
    if (!lockSolved[1]) document.getElementById("lock-box-1")?.classList.add("unlocked");
  });

  document.getElementById("btn-m2-demo")?.addEventListener("click", () => {
    const chk = document.getElementById("m2-chk-action");
    chk.classList.add("ok");
    chk.textContent = "✅ Atelier validé";
    if (!lockSolved[2]) document.getElementById("lock-box-2")?.classList.add("unlocked");
  });
}

/* --- Quiz Final --- */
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
  fixedResults = new Array(totalQuestions).fill(0);
  qIdx = 0;
  qScore = 0;
  qLocked = false;
  qRes = [];
}

function renderQuizQ() {
  qLocked = false;
  const item = shuffledQuiz[qIdx];
  document.getElementById("q-prog-label").textContent = `Question ${qIdx + 1} / ${totalQuestions}`;
  document.getElementById("q-score-live").textContent = `Score : ${qScore} / ${totalQuestions}`;
  document.getElementById("q-prog-fill").style.width = `${((qIdx + 1) / totalQuestions) * 100}%`;
  document.getElementById("q-text").textContent = `${qIdx + 1}. ${item.q}`;
  document.getElementById("q-feedback").className = "quiz-feedback";
  document.getElementById("q-next-btn").style.display = "none";

  document.getElementById("q-options").innerHTML = item.opts
    .map(
      (o, i) => `
      <button type="button" class="quiz-opt-btn" onclick="answerQuiz(${i})">
        <strong>${String.fromCharCode(65 + i)}.</strong> <span>${UI.escapeHtml(o)}</span>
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

  document.getElementById("q-score-live").textContent = `Score : ${qScore} / ${totalQuestions}`;
  document.querySelectorAll("#q-options .quiz-opt-btn").forEach((b, i) => {
    b.disabled = true;
    if (i === item.ans) b.classList.add("correct");
    else if (i === chosen && !ok) b.classList.add("wrong");
  });

  const fb = document.getElementById("q-feedback");
  fb.className = `quiz-feedback show ${ok ? "ok" : "ko"}`;
  fb.innerHTML = `<strong>${ok ? "✅ Bonne réponse !" : "❌ Pas tout à fait !"}</strong><br><strong>Pourquoi ?</strong> ${UI.escapeHtml(item.why)}`;

  const nxt = document.getElementById("q-next-btn");
  nxt.textContent = qIdx === totalQuestions - 1 ? "Voir mon Bilan Final 🏆" : "Question suivante →";
  nxt.style.display = "inline-block";
};

function showBilan() {
  completedMissions.add(totalSteps);
  renderStepper();
  document.getElementById("quiz-active-area").style.display = "none";
  document.getElementById("quiz-bilan").classList.add("show");

  const pct = totalQuestions > 0 ? Math.round((qScore / totalQuestions) * 100) : 0;
  document.getElementById("bilan-score").textContent = `${qScore} / ${totalQuestions} (${pct} %)`;

  const lvl = document.getElementById("bilan-level");
  lvl.className = "bilan-level";
  const ratio = totalQuestions > 0 ? qScore / totalQuestions : 0;
  if (ratio >= 0.85) {
    lvl.classList.add("lvl-tbm");
    lvl.textContent = "🌟 Maîtrise très satisfaisante";
  } else if (ratio >= 0.6) {
    lvl.classList.add("lvl-ms");
    lvl.textContent = "👍 Maîtrise satisfaisante";
  } else if (ratio >= 0.35) {
    lvl.classList.add("lvl-mf");
    lvl.textContent = "⚠️ Maîtrise fragile";
  } else {
    lvl.classList.add("lvl-mi");
    lvl.textContent = "📌 Maîtrise insuffisante";
  }

  if (typeof StorageManager !== "undefined" && config?.id) {
    StorageManager.saveProgress(config.id, {
      completed: true,
      score: qScore,
      total: totalQuestions,
      percent: pct
    });
  }

  const sortedRes = qRes.slice().sort((a, b) => a.id - b.id);
  const oks = sortedRes.filter((r) => r.ok);
  const kos = sortedRes.filter((r) => !r.ok);
  document.getElementById("bilan-ok-list").innerHTML = oks.length
    ? oks.map((r) => `<li>✅ ${UI.escapeHtml(r.topic)}</li>`).join("")
    : "<li>Aucun point validé.</li>";
  document.getElementById("bilan-ko-list").innerHTML = kos.length
    ? kos.map((r) => `<li>📌 ${UI.escapeHtml(r.topic)}</li>`).join("")
    : "<li>🎉 Bravo, aucune notion à revoir !</li>";

  const cleanId = sanitizeStudentId(currentStudentId || "PROF").padEnd(4, "X");
  document.getElementById("bilan-locked-id").textContent = cleanId;

  if (qScore === totalQuestions) {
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

/* --- Code Bilan Universel (41 caractères) --- */
function _sig4(payload) {
  let h1 = 0x5f3759df ^ 0x1a2b3c4d;
  let h2 = 0x9e3779b9;
  const s = `${payload}|${config.missionId}-UNIV#97*`;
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
  if (window.crypto?.getRandomValues) {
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
  return (
    String(now.getDate()).padStart(2, "0") +
    String(now.getHours()).padStart(2, "0") +
    String(now.getMinutes()).padStart(2, "0")
  );
}

function sanitizeStudentId(raw) {
  return String(raw)
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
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

function getLevelCode(score, nbQ) {
  const ratio = nbQ > 0 ? score / nbQ : 0;
  if (ratio >= 0.85) return "TBM";
  if (ratio >= 0.6) return "MS";
  if (ratio >= 0.35) return "MF";
  return "MI";
}

function buildBilanCode(missionId, idEleve, score, nbQ, dureeMin, bitsStr, forcedHex2, jjhhmm, sel4) {
  const score2 = String(score).padStart(2, "0");
  const nbQ2 = String(nbQ).padStart(2, "0");
  const duree2 = String(Math.min(99, Math.max(1, dureeMin))).padStart(2, "0");
  const rep4 = bitsToHex4(bitsStr);
  const core = `${missionId}-${idEleve}-${score2}-${nbQ2}-${duree2}-${rep4}-${forcedHex2}-${jjhhmm}-${sel4}`;
  return `${core}-${_sig4(core)}`;
}

function generateAndDisplayBilanCode() {
  codeGenerated = true;
  const cleanId = sanitizeStudentId(currentStudentId || "PROF").padEnd(4, "X");
  document.getElementById("bilan-locked-id").textContent = cleanId;

  const bitsStr = fixedResults.join("");
  const dureeMin = Math.min(99, Math.max(1, Math.round((Date.now() - startTime) / 60000)));
  const forcedHex2 = forcedSetToHex2(forcedLocks);
  const fullCode = buildBilanCode(
    config.missionId,
    cleanId,
    qScore,
    totalQuestions,
    dureeMin,
    bitsStr,
    forcedHex2,
    getCurrentJJHHMM(),
    generateSalt4()
  );

  const forcedList = hex2ToForcedList(forcedHex2);
  const forcedFmt = forcedList.length ? `${forcedList.length} (C${forcedList.join(", C")})` : "Aucun";
  const missedList = [];
  for (let q = 0; q < totalQuestions; q++) {
    if (fixedResults[q] === 0) missedList.push(`Q${q + 1}`);
  }

  sendSheetLog("code", {
    idEleve: cleanId,
    codeBilan: fullCode,
    score: qScore,
    nbQ: totalQuestions,
    taux: `${Math.round((qScore / totalQuestions) * 100)}%`,
    niveau: getLevelCode(qScore, totalQuestions),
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

/* --- Mode Prof & Décodeur --- */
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
      if (!currentStudentId) currentStudentId = "PROF";
      document.getElementById("header-student-id").textContent = currentStudentId;
      document.getElementById("header-student-pill").style.display = "inline-flex";
      document.getElementById("header-progress-pill").style.display = "inline-flex";
      document.getElementById("stepper-bar").style.display = "grid";
      goToMission(1);
    }
    unlockedUpTo = totalSteps;
    Object.keys(lockDefs).forEach((n) => {
      document.getElementById(`lock-box-${n}`)?.classList.add("unlocked");
      document.getElementById(`btn-next-${n}`)?.classList.add("show");
    });
    renderStepper();
  };

  const validateProf = () => {
    // Remplace ce test par ton propre mécanisme de validation enseignant
    const expected = config?.profCode || "";
    if (expected && profInput.value === expected) {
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
  document.getElementById("btn-prof-quit").addEventListener("click", () => {
    profMode = false;
    profPanel.classList.remove("open");
    document.getElementById("prof-badge").classList.remove("show");
    btnOpenProf.style.display = "inline-block";
    renderStepper();
  });

  document.getElementById("btn-decode-codes").addEventListener("click", analyzeClassCodes);
  document.getElementById("btn-export-csv").addEventListener("click", exportCsv);
}

function analyzeClassCodes() {
  const rawLines = document
    .getElementById("prof-decoder-input")
    .value.split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const resultsDiv = document.getElementById("prof-decoder-results");
  const exportBtn = document.getElementById("btn-export-csv");

  if (!rawLines.length) {
    resultsDiv.innerHTML =
      '<p style="margin-top:12px; color:#b45309; font-weight:700;">⚠️ Colle au moins un Code Bilan dans la zone ci-dessus.</p>';
    exportBtn.style.display = "none";
    return;
  }

  const codeRegex = /(([345][A-Z])-([A-Z0-9]{4})-(\d{2})-(\d{2})-(\d{2})-([0-9A-F]{4})-([0-9A-F]{2})-(\d{6})-([A-Z0-9]{4})-([A-Z0-9]{4}))/i;
  const saltCounts = {};

  const parsed = rawLines.map((line, idx) => {
    const match = line.match(codeRegex);
    if (!match) return { lineNum: idx + 1, prefix: line, validFormat: false };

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
    const bitsSum = bits.split("").reduce((a, b) => a + parseInt(b, 10), 0);
    const sigOk = cle4 === _sig4(core) && bitsSum === score && nbQ >= 1 && nbQ <= 16;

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

  const qCorrectCounts = new Array(totalQuestions).fill(0);
  let validCountForStats = 0;

  lastDecodedRows = parsed.map((r) => {
    if (!r.validFormat) return { ...r, statusText: "❌ Format invalide", statusCls: "st-err" };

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

    if (r.sigOk && r.nbQ === totalQuestions) {
      validCountForStats++;
      for (let q = 0; q < totalQuestions; q++) {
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

function exportCsv() {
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
  a.download = `bilan_classe_${config.missionId}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* --- Démarrage --- */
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

  missionLabels = config.etapes || [];
  totalSteps = missionLabels.length;
  baseQuizData = config.quiz || [];
  totalQuestions = baseQuizData.length;
  lockDefs = config.cadenas || {};

  document.title = config.titre;
  document.getElementById("badge-classe").textContent = config.badgeClasse;
  document.getElementById("hero-title").textContent = config.titre;
  document.getElementById("hero-subtitle").textContent = config.sousTitre;
  document.getElementById("bilan-title").textContent = config.bilanTitre || `🎓 Bilan Final — ${config.titre}`;
  document.getElementById("objectives-modal-badge").textContent = config.badgeModal || config.badgeClasse;
  document.getElementById("objectives-modal-list").innerHTML = (config.objectifs || [])
    .map((obj) => `<li><span>✅</span><span>${UI.escapeHtml(obj)}</span></li>`)
    .join("");

  const startIdInput = document.getElementById("start-student-id");
  const startIdCounter = document.getElementById("start-id-counter");
  const startIdError = document.getElementById("start-id-error");
  const btnStartMission = document.getElementById("btn-start-mission");

  const launchMissionWithId = () => {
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

    sendSheetLog("connexion", { idEleve: currentStudentId, evenement: "DEMARRAGE" });

    document.getElementById("header-student-id").textContent = currentStudentId;
    document.getElementById("header-student-pill").style.display = "inline-flex";
    document.getElementById("header-progress-pill").style.display = "inline-flex";
    document.getElementById("stepper-bar").style.display = "grid";
    if (!profMode) document.getElementById("btn-open-prof").style.display = "inline-block";
    goToMission(1);
    document.getElementById("objectives-modal")?.classList.add("open");
  };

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

  document.getElementById("btn-close-objectives").addEventListener("click", () => {
    document.getElementById("objectives-modal").classList.remove("open");
  });
  document.getElementById("objectives-modal").addEventListener("click", (e) => {
    if (e.target === document.getElementById("objectives-modal")) {
      document.getElementById("objectives-modal").classList.remove("open");
    }
  });

  document.getElementById("q-next-btn").addEventListener("click", () => {
    qIdx++;
    if (qIdx < totalQuestions) renderQuizQ();
    else showBilan();
  });

  document.getElementById("btn-choice-restart-quiz").addEventListener("click", restartQuiz);
  document.getElementById("btn-finish-generate-code").addEventListener("click", () => {
    if (codeGenerated) return;
    document.getElementById("code-bilan-intro").textContent =
      "Ton Code Bilan a été généré avec l'identifiant saisi au début de la mission :";
    generateAndDisplayBilanCode();
  });
  document.getElementById("btn-restart-mission").addEventListener("click", () => window.location.reload());

  document.getElementById("btn-copy-code").addEventListener("click", () => {
    const codeText = document.getElementById("generated-code-text").textContent;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(codeText).catch(() => {});
    } else {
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
    }
    const btn = document.getElementById("btn-copy-code");
    btn.textContent = "✅ Code copié !";
    setTimeout(() => {
      btn.textContent = "📋 Copier mon Code Bilan";
    }, 2200);
  });

  renderStepper();
  initLocks();
  bindTemplateDemos();
  prepareShuffledQuiz();
  renderQuizQ();
  initProfMode();
}

window.addEventListener("DOMContentLoaded", initMission);
