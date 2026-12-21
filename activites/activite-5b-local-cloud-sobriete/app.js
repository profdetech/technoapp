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
let lastGeneratedCode = "";
let lastDecodedRows = [];
let restoringProgress = false;

function saveMissionProgress(result = {}) {
  if (!missionStarted || profMode || !currentStudentId || restoringProgress) return;
  StorageManager.saveProgress(config.id, {
    completed: false,
    studentId: currentStudentId,
    completedLocks: Object.keys(lockSolved).filter((n) => lockSolved[n]).map(Number),
    forcedLocks: [...forcedLocks],
    ...result
  });
}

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
  document.getElementById(`force-zone-${n}`).style.display = "none";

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
  saveMissionProgress();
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
    document.getElementById(`force-zone-${n}`).style.display = "none";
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
    saveMissionProgress();
  } else {
    btn.classList.add("wrong");
    fb.className = "lock-feedback show ko";
    fb.textContent = "❌ Pas tout à fait ! " + def.hint;
  }
};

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

  saveMissionProgress({ completed: true, score: qScore, total: totalQuestions, percent: pct });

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

  if (codeGenerated) {
    document.getElementById("code-bilan-intro").textContent = "Ton Code Bilan déjà généré est disponible :";
    displayBilanCode(lastGeneratedCode);
  } else if (qScore === totalQuestions) {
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
  lastGeneratedCode = fullCode;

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

  saveMissionProgress({
    completed: true, score: qScore, total: totalQuestions,
    percent: Math.round((qScore / totalQuestions) * 100),
    bilanCode: fullCode, quizResults: qRes
  });
  displayBilanCode(fullCode);
}

function displayBilanCode(fullCode) {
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
    const expected = config?.profCode || "";
    if (!expected) {
      profErr.textContent = "Le mode enseignant n'est pas configuré pour cette mission.";
      profErr.classList.add("show");
      return;
    }
    if (expected && profInput.value === expected) {
      profMode = true;
      btnOpenProf.style.display = "none";
      document.getElementById("prof-badge").classList.add("show");
      closeProfModal();
      profPanel.classList.add("open");
      renderStepper();
    } else {
      profErr.textContent = "❌ Code incorrect";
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
  document.getElementById("btn-prof-reset-all").addEventListener("click", () => {
    StorageManager.clearProgress(config.id);
    window.location.reload();
  });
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
  if (!res.ok) throw new Error(`Impossible de charger la mission (${res.status}).`);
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
    const saved = StorageManager.getProgress(config.id);
    if (saved?.studentId === currentStudentId && Array.isArray(saved.completedLocks)) {
      restoringProgress = true;
      saved.completedLocks.forEach((n) => {
        if (!lockDefs[n]) return;
        if (Array.isArray(saved.forcedLocks) && saved.forcedLocks.includes(n)) {
          confirmForceLock(n);
        } else {
          const button = document.querySelectorAll(`#lock-opts-${n} .lock-opt-btn`)[lockDefs[n].ans];
          checkLock(n, lockDefs[n].ans, button);
        }
      });
      if (typeof saved.bilanCode === "string" && Array.isArray(saved.quizResults) &&
          saved.quizResults.length === totalQuestions && saved.total === totalQuestions) {
        qScore = saved.score;
        qRes = saved.quizResults;
        lastGeneratedCode = saved.bilanCode;
        codeGenerated = true;
        showBilan();
      }
      restoringProgress = false;
    }
    goToMission(unlockedUpTo);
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
  document.getElementById("btn-restart-mission").addEventListener("click", () => {
    StorageManager.clearProgress(config.id);
    window.location.reload();
  });

  document.getElementById("btn-copy-code").addEventListener("click", async () => {
    const codeText = document.getElementById("generated-code-text").textContent;
    const btn = document.getElementById("btn-copy-code");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Presse-papiers indisponible");
      await navigator.clipboard.writeText(codeText);
      btn.textContent = "✅ Code copié !";
    } catch (error) {
      console.warn("Copie du code impossible :", error);
      btn.textContent = "⚠️ Copie impossible : sélectionne le code manuellement";
    }
    setTimeout(() => {
      btn.textContent = "📋 Copier mon Code Bilan";
    }, 2200);
  });

  renderStepper();
  initLocks();
  renderMission1();
  renderMission2();
  renderMission3();
  renderMission4();
  prepareShuffledQuiz();
  renderQuizQ();
  initProfMode();
}

window.addEventListener("DOMContentLoaded", () => {
  initMission().catch((error) => {
    console.error("Impossible de démarrer la mission :", error);
    document.getElementById("start-id-error").textContent =
      "Impossible de charger la mission. Vérifie que le site est servi par un serveur web, puis recharge la page.";
    document.getElementById("start-id-error").style.display = "block";
  });
});

    let m1Mode = 'local';
    let m1Online = true;
    let m1ShareAttempted = false;

    const m1TestedModes = new Set(['local']);
    let m1TestedOffline = false;
    let m1TestedShare = false;

    function checkM1Unlock() {
      const modesOk = m1TestedModes.has('local') && m1TestedModes.has('cloud');
      const chkModes = document.getElementById('m1-chk-modes');
      if (modesOk) { chkModes.classList.add('ok'); chkModes.textContent = '✅ Local et Cloud testés'; }

      const chkOff = document.getElementById('m1-chk-offline');
      if (m1TestedOffline) { chkOff.classList.add('ok'); chkOff.textContent = '✅ Coupure Internet testée'; }

      const chkSh = document.getElementById('m1-chk-share');
      if (m1TestedShare) { chkSh.classList.add('ok'); chkSh.textContent = '✅ Partage à distance testé'; }

      if (modesOk && m1TestedOffline && m1TestedShare && !lockSolved[1]) {
        document.getElementById('lock-box-1').classList.add('unlocked');
      }
    }

    function renderMission1() {
      document.getElementById('m1-btn-local').className = 'choice-btn' + (m1Mode === 'local' ? ' active' : '');
      document.getElementById('m1-btn-cloud').className = 'choice-btn' + (m1Mode === 'cloud' ? ' active' : '');

      const btnNet = document.getElementById('m1-btn-net');
      btnNet.textContent = m1Online ? '🌐 Internet : ACTIVÉ' : '✈️ Internet : COUPÉ (Hors ligne)';
      btnNet.className = 'choice-btn' + (m1Online ? ' eco-active' : ' danger-active');

      const isLocal = m1Mode === 'local';
      const cloudReachable = !isLocal && m1Online;
      const shareWorks = !isLocal && m1Online;

      const svg = `
        <!-- PC Élève -->
        <rect x="26" y="48" width="140" height="92" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/>
        <text x="96" y="84" text-anchor="middle" font-size="28">💻</text>
        <text x="96" y="108" text-anchor="middle" fill="#0c4a6e" font-size="13" font-weight="800">Ton ordinateur</text>
        <text x="96" y="126" text-anchor="middle" fill="#475569" font-size="11" font-weight="700">Exposé_5e.pptx</text>

        <!-- Support Local -->
        <rect x="240" y="128" width="150" height="62" rx="10" fill="${isLocal ? '#d1fae5' : '#f1f5f9'}" stroke="${isLocal ? '#059669' : '#94a3b8'}" stroke-width="${isLocal ? 3 : 2}"/>
        <text x="315" y="155" text-anchor="middle" font-size="20">🔌 💾</text>
        <text x="315" y="177" text-anchor="middle" fill="${isLocal ? '#065f46' : '#64748b'}" font-size="12" font-weight="800">Clé USB / Disque interne</text>

        <!-- Liaison Locale -->
        <path d="M 166 112 L 240 155" fill="none" stroke="${isLocal ? '#059669' : '#cbd5e1'}" stroke-width="${isLocal ? 4 : 2}" class="${isLocal ? 'flow-line' : ''}"/>

        <!-- Box / Internet -->
        <rect x="260" y="22" width="110" height="66" rx="10" fill="${m1Online ? '#eff6ff' : '#fee2e2'}" stroke="${m1Online ? '#0284c7' : '#dc2626'}" stroke-width="2.5"/>
        <text x="315" y="51" text-anchor="middle" font-size="22">${m1Online ? '🌐' : '❌'}</text>
        <text x="315" y="72" text-anchor="middle" fill="${m1Online ? '#0369a1' : '#991b1b'}" font-size="11.5" font-weight="800">${m1Online ? 'Réseau Internet' : 'HORS LIGNE'}</text>

        <!-- Liaison PC -> Internet -->
        <path d="M 166 75 L 260 55" fill="none" stroke="${cloudReachable ? '#0284c7' : (!isLocal && !m1Online ? '#dc2626' : '#cbd5e1')}" stroke-width="${!isLocal ? 4 : 2}" class="${cloudReachable ? 'flow-line' : ''}"/>

        <!-- Cloud / Datacenter -->
        <rect x="440" y="18" width="140" height="82" rx="12" fill="${cloudReachable ? '#e0f2fe' : '#f1f5f9'}" stroke="${cloudReachable ? '#0284c7' : (!isLocal && !m1Online ? '#dc2626' : '#94a3b8')}" stroke-width="${!isLocal ? 3 : 2}"/>
        <text x="510" y="52" text-anchor="middle" font-size="24">☁️ 🏭</text>
        <text x="510" y="74" text-anchor="middle" fill="#0c4a6e" font-size="12" font-weight="800">Cloud / ENT</text>
        <text x="510" y="90" text-anchor="middle" fill="#475569" font-size="10.5" font-weight="700">(Datacenter distant)</text>

        <!-- Liaison Internet -> Cloud -->
        <path d="M 370 55 L 440 55" fill="none" stroke="${cloudReachable ? '#0284c7' : (!isLocal && !m1Online ? '#dc2626' : '#cbd5e1')}" stroke-width="${!isLocal ? 4 : 2}" class="${cloudReachable ? 'flow-line' : ''}"/>

        <!-- Camarade à distance -->
        <rect x="625" y="55" width="115" height="90" rx="10" fill="${m1ShareAttempted ? (shareWorks ? '#d1fae5' : '#fee2e2') : '#f8fafc'}" stroke="${m1ShareAttempted ? (shareWorks ? '#059669' : '#dc2626') : '#94a3b8'}" stroke-width="2.5"/>
        <text x="682" y="88" text-anchor="middle" font-size="24">🧑‍🎓</text>
        <text x="682" y="111" text-anchor="middle" fill="#1e293b" font-size="11.5" font-weight="800">Camarade chez lui</text>
        <text x="682" y="129" text-anchor="middle" fill="${shareWorks ? '#065f46' : '#991b1b'}" font-size="10.5" font-weight="800">${m1ShareAttempted ? (shareWorks ? '✅ Fichier reçu !' : '❌ Inaccessible') : 'En attente'}</text>

        <!-- Liaison Cloud -> Camarade -->
        <path d="M 580 68 L 625 90" fill="none" stroke="${m1ShareAttempted && shareWorks ? '#059669' : '#cbd5e1'}" stroke-width="${m1ShareAttempted && shareWorks ? 4 : 2}" class="${m1ShareAttempted && shareWorks ? 'flow-line' : ''}"/>
      `;
      document.getElementById('m1-svg').innerHTML = svg;

      const accessHtml = isLocal
        ? `<div class="m1-stat-card" style="border-color:#10b981; background:#f0fdf4; color:#065f46;">✅ <strong>Accès au fichier :</strong> Toujours disponible ! Même sans Internet, le fichier est juste à côté de toi sur ton support local.</div>`
        : (m1Online
          ? `<div class="m1-stat-card" style="border-color:#0284c7; background:#f0f9ff; color:#0c4a6e;">✅ <strong>Accès au fichier :</strong> Disponible depuis n'importe quel appareil connecté (PC, tablette, smartphone) grâce à Internet.</div>`
          : `<div class="m1-stat-card" style="border-color:#dc2626; background:#fef2f2; color:#991b1b;">❌ <strong>Accès bloqué !</strong> Sans connexion Internet, impossible de joindre le serveur Cloud distant !</div>`);

      const shareHtml = m1ShareAttempted
        ? (shareWorks
          ? `<div class="m1-stat-card" style="border-color:#10b981; background:#f0fdf4; color:#065f46;">🤝 <strong>Partage à distance :</strong> Réussi ! Ton camarade peut ouvrir et modifier le même exposé sur l'ENT/Cloud depuis chez lui.</div>`
          : (isLocal
            ? `<div class="m1-stat-card" style="border-color:#f59e0b; background:#fffbeb; color:#92400e;">⚠️ <strong>Partage impossible à distance :</strong> Le fichier est sur ta clé USB ! Tu dois te déplacer ou l'envoyer par Internet.</div>`
            : `<div class="m1-stat-card" style="border-color:#dc2626; background:#fef2f2; color:#991b1b;">❌ <strong>Partage bloqué :</strong> Le mode Cloud a besoin d'Internet pour partager le fichier.</div>`))
        : `<div class="m1-stat-card">👆 Clique sur <strong>« Partager à distance »</strong> pour tester la collaboration avec un camarade.</div>`;

      document.getElementById('m1-live-feedback').innerHTML = accessHtml + shareHtml;
      checkM1Unlock();
    }

    window.setM1Mode = function(mode) {
      m1Mode = mode;
      m1TestedModes.add(mode);
      renderMission1();
    };

    window.toggleM1Net = function() {
      m1Online = !m1Online;
      if (!m1Online) m1TestedOffline = true;
      renderMission1();
    };

    window.triggerM1Share = function() {
      m1ShareAttempted = true;
      m1TestedShare = true;
      renderMission1();
    };

    /* =====================================================================
       MISSION 2 : INSPECTE UN DATACENTER (5 ZONES)
       ===================================================================== */
    const dcZones = [
      {
        id: 'servers', icon: '🖥️', title: 'Baies de serveurs',
        badge: 'Fonctionnement 24h/24', badgeBg: '#e0f2fe', badgeCol: '#0369a1',
        desc: "Des milliers d'ordinateurs très puissants (serveurs) remplis de disques durs et SSD stockent tes photos, vidéos et messages.",
        detail: 'Pour éviter toute perte en cas de panne, chaque fichier Cloud est souvent copié en double ou en triple sur plusieurs disques différents.',
        svg: `<svg width="110" height="90" viewBox="0 0 110 90"><rect x="20" y="8" width="70" height="74" rx="6" fill="#1e293b"/><rect x="28" y="16" width="54" height="14" rx="2" fill="#334155"/><circle cx="36" cy="23" r="3" fill="#34d399"/><circle cx="46" cy="23" r="3" fill="#38bdf8"/><rect x="28" y="38" width="54" height="14" rx="2" fill="#334155"/><circle cx="36" cy="45" r="3" fill="#34d399"/><circle cx="46" cy="45" r="3" fill="#fbbf24"/><rect x="28" y="60" width="54" height="14" rx="2" fill="#334155"/><circle cx="36" cy="67" r="3" fill="#34d399"/><circle cx="46" cy="67" r="3" fill="#38bdf8"/></svg>`
      },
      {
        id: 'power', icon: '⚡', title: 'Alimentation électrique',
        badge: 'Impact énergétique fort', badgeBg: '#fef3c7', badgeCol: '#92400e',
        desc: "Un grand datacenter fonctionne jour et nuit sans jamais s'arrêter, avec des batteries et groupes électrogènes de secours.",
        detail: "Un seul très grand datacenter peut consommer autant d'électricité qu'une ville de 30 000 à 50 000 habitants !",
        svg: `<svg width="110" height="90" viewBox="0 0 110 90"><circle cx="55" cy="45" r="34" fill="#fef3c7" stroke="#f59e0b" stroke-width="3"/><polygon points="58,18 36,50 53,50 48,74 74,40 57,40" fill="#ea580c"/></svg>`
      },
      {
        id: 'cooling', icon: '💧', title: 'Refroidissement & Eau',
        badge: "Consommation d'eau", badgeBg: '#ccfbf1', badgeCol: '#0f766e',
        desc: 'Des milliers de processeurs et disques en marche dégagent énormément de chaleur. Sans refroidissement, les serveurs tomberaient en panne.',
        detail: "Les systèmes de climatisation et de refroidissement utilisent de grandes quantités d'électricité et souvent des milliers de litres d'eau chaque jour.",
        svg: `<svg width="110" height="90" viewBox="0 0 110 90"><path d="M55 12 C55 12 26 45 26 60 A29 29 0 0 0 84 60 C84 45 55 12 55 12 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="3"/><path d="M44 58 A12 12 0 0 0 55 72" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/></svg>`
      },
      {
        id: 'network', icon: '🌐', title: 'Réseau & Câbles',
        badge: 'Transport des données', badgeBg: '#e0e7ff', badgeCol: '#3730a3',
        desc: 'À chaque fois que tu ouvres une vidéo ou une photo dans le Cloud, les données parcourent des centaines ou milliers de kilomètres via des câbles en fibre optique et des antennes.',
        detail: "Regarder une vidéo en 4K consomme beaucoup plus de bande passante et d'énergie réseau qu'en définition standard (SD) ou en fichier déjà téléchargé.",
        svg: `<svg width="110" height="90" viewBox="0 0 110 90"><circle cx="55" cy="45" r="32" fill="#e0e7ff" stroke="#4f46e5" stroke-width="3"/><ellipse cx="55" cy="45" rx="14" ry="32" fill="none" stroke="#4f46e5" stroke-width="2"/><line x1="23" y1="45" x2="87" y2="45" stroke="#4f46e5" stroke-width="2"/><line x1="28" y1="30" x2="82" y2="30" stroke="#4f46e5" stroke-width="1.5"/><line x1="28" y1="60" x2="82" y2="60" stroke="#4f46e5" stroke-width="1.5"/></svg>`
      },
      {
        id: 'privacy', icon: '🔐', title: 'Confidentialité & Sécurité',
        badge: 'Protection des données', badgeBg: '#fee2e2', badgeCol: '#991b1b',
        desc: "Quand tu stockes un fichier dans le Cloud, il est hébergé sur les serveurs d'une entreprise tierce (parfois à l'étranger).",
        detail: 'Il faut toujours utiliser un mot de passe solide, vérifier les paramètres de partage et éviter de déposer des documents très privés ou sensibles sur des services publics non protégés.',
        svg: `<svg width="110" height="90" viewBox="0 0 110 90"><rect x="30" y="40" width="50" height="38" rx="8" fill="#0f172a"/><path d="M39 40 V28 A16 16 0 0 1 71 28 V40" fill="none" stroke="#0284c7" stroke-width="6"/><circle cx="55" cy="58" r="5" fill="#fbbf24"/><rect x="53" y="61" width="4" height="9" fill="#fbbf24"/></svg>`
      }
    ];

    const m2Visited = new Set();
    let m2ActiveId = null;

    function renderMission2() {
      document.getElementById('m2-dc-grid').innerHTML = dcZones.map(z => `
        <button type="button" class="dc-zone-btn ${z.id === m2ActiveId ? 'active' : ''} ${m2Visited.has(z.id) ? 'visited' : ''}" onclick="inspectDcZone('${z.id}')">
          <span class="dc-check">✅</span>
          <span style="font-size:1.8rem;">${z.icon}</span>
          <span>${z.title}</span>
        </button>
      `).join('');

      const detail = document.getElementById('m2-dc-detail');
      if (!m2ActiveId) {
        detail.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:16px; color:#475569; font-weight:700;">👆 Clique sur l'une des 5 zones du Datacenter ci-dessus pour l'inspecter !</div>`;
      } else {
        const cur = dcZones.find(z => z.id === m2ActiveId);
        detail.innerHTML = `
          <div style="text-align:center;">${cur.svg}</div>
          <div>
            <span class="dc-impact-pill" style="background:${cur.badgeBg}; color:${cur.badgeCol};">${cur.badge}</span>
            <h3 style="font-size:1.25rem; margin-bottom:6px;">${cur.icon} ${cur.title}</h3>
            <p style="font-size:0.94rem; color:#1e293b; margin-bottom:8px;">${cur.desc}</p>
            <div style="background:#f8fafc; border-left:4px solid #0284c7; padding:10px 12px; border-radius:8px; font-size:0.9rem; font-weight:600; color:#334155;">
              💡 <strong>À retenir :</strong> ${cur.detail}
            </div>
          </div>
        `;
      }

      const chk = document.getElementById('m2-chk-zones');
      chk.textContent = `${m2Visited.size === 5 ? '✅' : '☐'} ${m2Visited.size} / 5 zones du Datacenter inspectées`;
      if (m2Visited.size === 5) {
        chk.classList.add('ok');
        if (!lockSolved[2]) document.getElementById('lock-box-2').classList.add('unlocked');
      }
    }

    window.inspectDcZone = function(id) {
      m2ActiveId = id;
      m2Visited.add(id);
      renderMission2();
    };

    /* =====================================================================
       MISSION 3 : SIMULATEUR « NETTOIE TON SAC NUMÉRIQUE »
       ===================================================================== */
    const bagItems = [
      {
        id: 1, icon: '📸', name: '450 photos floues et en double de vacances',
        sizeGB: 1.8, heavy: true,
        best: 'delete', freedGB: 1.8,
        okMsg: "Bravo ! Supprimer les photos floues et doublons libère 1,8 Go immédiatement sans rien perdre d'important.",
        koHint: 'Ce sont des photos floues ou déjà présentes en double : inutile de les garder sur le Cloud ou de les archiver !'
      },
      {
        id: 2, icon: '📧', name: '85 vieux mails publicitaires avec pièces jointes PDF',
        sizeGB: 0.4, heavy: false,
        best: 'delete', freedGB: 0.4,
        okMsg: "Bien vu ! Les vieux mails publicitaires avec pièces jointes s'accumulent sur les serveurs : un grand ménage s'impose !",
        koHint: 'Ces vieux mails publicitaires ne servent plus à rien : le meilleur geste est de les supprimer.'
      },
      {
        id: 3, icon: '🎥', name: '3 vidéos brutes filmées en 4K (souvenirs déjà regardés)',
        sizeGB: 9.5, heavy: true,
        best: 'archive', freedGB: 9.5,
        okMsg: 'Excellent réflexe ! Copier ces énormes vidéos 4K sur un disque local (ou les compresser) libère 9,5 Go dans le Cloud tout en conservant tes souvenirs !',
        koHint: 'Ce sont tes souvenirs (ne les détruis pas forcément !), mais 9,5 Go en 4K pèsent beaucoup trop lourd dans le Cloud : archive-les en local !'
      },
      {
        id: 4, icon: '📝', name: 'Exposé de Technologie en cours de rédaction à 3 (ENT)',
        sizeGB: 0.02, heavy: false,
        best: 'keep', freedGB: 0,
        okMsg: 'Parfait ! Ce fichier pèse à peine 20 Mo et sert actuellement à travailler à plusieurs : sa place est bien sur le Cloud / ENT.',
        koHint: 'Attention ! Tu travailles actuellement dessus avec ton groupe et il est tout léger (0,02 Go) : garde-le sur le Cloud !'
      },
      {
        id: 5, icon: '🗑️', name: 'Corbeille du Cloud jamais vidée (anciens fichiers jetés)',
        sizeGB: 2.4, heavy: true,
        best: 'delete', freedGB: 2.4,
        okMsg: "Super ! Tant que la corbeille n'est pas vidée, les fichiers continuent d'occuper de la place et de l'énergie sur les serveurs.",
        koHint: 'Ces fichiers sont déjà dans la corbeille : il faut les supprimer définitivement !'
      },
      {
        id: 6, icon: '🎬', name: 'Série déjà regardée stockée en double sur le Drive',
        sizeGB: 3.6, heavy: true,
        best: 'delete', freedGB: 3.6,
        okMsg: "Bravo ! 3,6 Go libérés d'un coup ! Inutile de stocker en double des vidéos déjà visionnées.",
        koHint: 'Cette série est déjà regardée et stockée en double : supprime-la pour alléger le Cloud !'
      },
      {
        id: 7, icon: '📄', name: 'Attestation scolaire importante à présenter demain',
        sizeGB: 0.005, heavy: false,
        best: 'keep', freedGB: 0,
        okMsg: "Exact ! Un document PDF utile pèse à peine 5 Mo (0,005 Go) : la sobriété numérique consiste à supprimer le superflu, pas l'essentiel !",
        koHint: 'Tu en as besoin demain et ce document ne pèse quasiment rien (0,005 Go) : garde-le !'
      }
    ];

    const bagInitialTotalGB = bagItems.reduce((acc, it) => acc + it.sizeGB, 0);
    const bagSolved = new Set();
    const bagLastPick = {};

    function renderMission3() {
      const freedGB = bagItems.reduce((acc, it) => acc + (bagSolved.has(it.id) ? it.freedGB : 0), 0);
      const currentGB = Math.max(0, bagInitialTotalGB - freedGB);
      const pct = Math.min(100, Math.round((currentGB / 20) * 100));

      const energyWh = Math.round(freedGB * 18);
      const charges = Math.round(energyWh / 12);

      document.getElementById('bag-used-val').textContent = currentGB.toFixed(2).replace('.', ',') + ' Go';
      document.getElementById('bag-freed-val').textContent = freedGB.toFixed(2).replace('.', ',') + ' Go';
      document.getElementById('bag-energy-val').textContent = energyWh + ' Wh / an';
      document.getElementById('bag-equiv-val').textContent = charges + (charges > 1 ? ' recharges' : ' recharge');

      document.getElementById('bag-pct-label').textContent =
        pct <= 15 ? `${pct} % occupé — 🌱 Sac numérique ultra-sobre !`
        : pct <= 55 ? `${pct} % occupé — 👍 Nettoyage en bonne voie`
        : `${pct} % occupé — ⚠️ Sac numérique surchargé !`;

      const fill = document.getElementById('bag-gauge-fill');
      fill.style.width = `${Math.max(4, pct)}%`;
      fill.className = 'gauge-fill' + (pct <= 15 ? ' clean' : pct <= 55 ? ' medium' : '');

      const actions = [
        { id: 'delete', label: '🗑️ Supprimer du Cloud' },
        { id: 'archive', label: '💾 Archiver en local (hors Cloud)' },
        { id: 'keep', label: '✅ Garder sur le Cloud' }
      ];

      document.getElementById('m3-bag-list').innerHTML = bagItems.map(it => {
        const isDone = bagSolved.has(it.id);
        const pick = bagLastPick[it.id];
        const cls = isDone ? 'bag-item-card done' : (pick ? 'bag-item-card err' : 'bag-item-card');

        const btns = actions.map(a => {
          let style = '';
          if (isDone && a.id === it.best) style = 'background:#d1fae5; border-color:#059669; color:#065f46;';
          else if (!isDone && pick === a.id) style = 'background:#fee2e2; border-color:#dc2626; color:#991b1b;';
          return `<button type="button" class="choice-btn" style="${style}" ${isDone ? 'disabled' : ''} onclick="pickBagAction(${it.id}, '${a.id}')">${a.label}</button>`;
        }).join('');

        let fb = '';
        if (isDone) fb = `<div style="margin-top:8px; padding:8px 12px; border-radius:8px; background:#d1fae5; color:#065f46; font-size:0.87rem; font-weight:700;">✅ ${it.okMsg}</div>`;
        else if (pick) fb = `<div style="margin-top:8px; padding:8px 12px; border-radius:8px; background:#fef3c7; color:#92400e; font-size:0.87rem; font-weight:700;">❌ Pas le meilleur réflexe ! ${it.koHint}</div>`;

        return `
          <div class="${cls}">
            <div class="bag-item-top">
              <strong style="font-size:0.97rem;">${it.icon} ${it.name}</strong>
              <span class="weight-badge ${it.heavy ? 'heavy' : ''}">${it.sizeGB < 0.1 ? Math.round(it.sizeGB * 1000) + ' Mo' : it.sizeGB.toFixed(2).replace('.', ',') + ' Go'}</span>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">${btns}</div>
            ${fb}
          </div>
        `;
      }).join('');

      const chk = document.getElementById('m3-chk-bag');
      chk.textContent = `${bagSolved.size === bagItems.length ? '✅' : '☐'} ${bagSolved.size} / ${bagItems.length} éléments triés correctement`;
      if (bagSolved.size === bagItems.length) {
        chk.classList.add('ok');
        if (!lockSolved[3]) document.getElementById('lock-box-3').classList.add('unlocked');
      }
    }

    window.pickBagAction = function(itemId, actionId) {
      if (bagSolved.has(itemId)) return;
      const item = bagItems.find(x => x.id === itemId);
      bagLastPick[itemId] = actionId;
      if (actionId === item.best) bagSolved.add(itemId);
      renderMission3();
    };

    /* =====================================================================
       MISSION 4 : OÙ STOCKER SELON LA CONTRAINTE ? (4 SCÉNARIOS)
       ===================================================================== */
    const m4Options = [
      { id: 'local', label: '🏠 Stockage Local (Clé USB / SSD / Tablette)' },
      { id: 'cloud', label: '☁️ Stockage Cloud / ENT' },
      { id: 'local_priv', label: '🔐 Stockage Local privé & sécurisé' }
    ];

    const m4Cases = [
      {
        id: 1, icon: '🚆', title: 'Contrainte 1 : Trajet de 4 heures en train sans réseau (hors connexion)',
        desc: '« Je veux réviser mes fiches de cours et regarder un documentaire pendant un long voyage en train où le Wi-Fi ne fonctionne pas. »',
        answer: 'local',
        okMsg: 'Exact ! Sans connexion Internet, les fichiers doivent impérativement être enregistrés en local sur ton appareil.',
        koHint: 'Pas de Wi-Fi ni de réseau dans le train : le Cloud ne sera pas accessible !'
      },
      {
        id: 2, icon: '🤝', title: 'Contrainte 2 : Travail de groupe à distance',
        desc: '« Quatre élèves préparent un diaporama commun chacun depuis leur maison et doivent voir les modifications des autres en temps réel. »',
        answer: 'cloud',
        okMsg: "Bravo ! Le Cloud (ou l'ENT du collège) permet d'accéder au même document depuis plusieurs ordinateurs et de travailler ensemble.",
        koHint: 'Les élèves ne sont pas au même endroit et doivent modifier le même fichier à distance !'
      },
      {
        id: 3, icon: '🪪', title: 'Contrainte 3 : Données sensibles et privées',
        desc: "« Tes parents veulent conserver la copie numérique de documents confidentiels (passeports, dossier médical) qu'ils n'ont pas besoin de partager en ligne. »",
        answer: 'local_priv',
        okMsg: "Très bien ! Pour des données très sensibles sans besoin de partage, un stockage local privé (disque protégé par mot de passe à la maison) limite l'exposition sur Internet.",
        koHint: "Attention à la confidentialité : ces documents sont très privés et n'ont pas besoin d'être sur des serveurs distants !"
      },
      {
        id: 4, icon: '🏫', title: 'Contrainte 4 : Retrouver ses devoirs au collège ET à la maison',
        desc: "« Je commence mon texte en salle informatique au collège et je veux le continuer ce soir sur l'ordinateur familial sans risquer d'oublier une clé USB. »",
        answer: 'cloud',
        okMsg: "Bien vu ! En enregistrant dans ton espace ENT / Cloud scolaire, tu retrouves ton devoir depuis n'importe quel poste connecté.",
        koHint: "L'élève ne veut pas transporter de support physique ni risquer de l'oublier !"
      }
    ];

    const m4Solved = new Set();
    const m4LastPick = {};

    function renderMission4() {
      document.getElementById('m4-cases-list').innerHTML = m4Cases.map(c => {
        const isDone = m4Solved.has(c.id);
        const pick = m4LastPick[c.id];
        const cls = isDone ? 'case-card done' : (pick ? 'case-card err' : 'case-card');

        const btns = m4Options.map(o => {
          let style = '';
          if (isDone && o.id === c.answer) style = 'background:#d1fae5; border-color:#059669; color:#065f46;';
          else if (!isDone && pick === o.id) style = 'background:#fee2e2; border-color:#dc2626; color:#991b1b;';
          return `<button type="button" class="choice-btn" style="${style}" ${isDone ? 'disabled' : ''} onclick="pickM4Case(${c.id}, '${o.id}')">${o.label}</button>`;
        }).join('');

        let fb = '';
        if (isDone) fb = `<div style="margin-top:8px; padding:8px 12px; border-radius:8px; background:#d1fae5; color:#065f46; font-size:0.87rem; font-weight:700;">✅ ${c.okMsg}</div>`;
        else if (pick) fb = `<div style="margin-top:8px; padding:8px 12px; border-radius:8px; background:#fef3c7; color:#92400e; font-size:0.87rem; font-weight:700;">❌ Pas tout à fait ! ${c.koHint}</div>`;

        return `
          <div class="${cls}">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
              <strong style="font-size:0.99rem;">${c.icon} ${c.title}</strong>
              <span style="font-size:0.82rem; font-weight:800; color:${isDone ? '#059669' : '#64748b'};">${isDone ? '✅ Validé' : 'À arbitrer'}</span>
            </div>
            <p style="font-size:0.92rem; color:#334155; margin-bottom:10px;">${c.desc}</p>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">${btns}</div>
            ${fb}
          </div>
        `;
      }).join('');

      const chk = document.getElementById('m4-chk-cases');
      chk.textContent = `${m4Solved.size === 4 ? '✅' : '☐'} ${m4Solved.size} / 4 situations arbitrées`;
      if (m4Solved.size === 4) {
        chk.classList.add('ok');
        if (!lockSolved[4]) document.getElementById('lock-box-4').classList.add('unlocked');
      }
    }

    window.pickM4Case = function(caseId, optId) {
      if (m4Solved.has(caseId)) return;
      const item = m4Cases.find(x => x.id === caseId);
      m4LastPick[caseId] = optId;
      if (optId === item.answer) m4Solved.add(caseId);
      renderMission4();
    };


window.openObjectivesModal = () => document.getElementById('objectives-modal').classList.add('open');
