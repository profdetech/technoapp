const MissionEngine = (() => {
/* ==========================================================================
   Moteur générique du modèle « Mission » (ES6+)
   Charge la configuration depuis ./data.json et s'appuie sur StorageManager / UI
   ========================================================================== */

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
let activityOptions = {};

let shuffledQuiz = [];
let fixedResults = [];
let qIdx = 0;
let qScore = 0;
let qLocked = false;
let qRes = [];
let codeGenerated = false;
let lastGeneratedCode = "";
let restoringProgress = false;

function validateConfig(data) {
  const fail = (message) => { throw new Error(`Configuration de mission invalide : ${message}`); };
  if (!data || typeof data !== "object") fail("objet attendu");
  if (typeof data.id !== "string" || !data.id || !/^[A-Z0-9]{2}$/.test(data.missionId || "")) {
    fail("identifiants de mission invalides");
  }
  for (const field of ["titre", "sousTitre", "badgeClasse"]) {
    if (typeof data[field] !== "string" || !data[field]) fail(`${field} manquant`);
  }
  if (!Array.isArray(data.objectifs) || data.objectifs.some((item) => typeof item !== "string")) {
    fail("objectifs invalides");
  }
  if (!Array.isArray(data.etapes) || data.etapes.length < 1 || data.etapes.length > 9 ||
      data.etapes.some((item) => typeof item !== "string" || !item)) fail("étapes invalides");
  if (!data.cadenas || typeof data.cadenas !== "object" || Array.isArray(data.cadenas)) fail("cadenas invalides");
  const lockCount = data.etapes.length - 1;
  const locks = Object.keys(data.cadenas);
  if (locks.length !== lockCount || locks.some((key, index) => key !== String(index + 1))) {
    fail("les cadenas doivent être numérotés de 1 à 8 avant le quiz");
  }
  for (const [number, lock] of Object.entries(data.cadenas)) {
    if (!lock || !["qcm", "validation"].includes(lock.type || "qcm") ||
        typeof lock.attente !== "string" || typeof lock.suivant !== "string" ||
        typeof lock.ok !== "string") fail(`cadenas ${number} incomplet`);
    if ((lock.type || "qcm") === "qcm" &&
        (typeof lock.question !== "string" || typeof lock.hint !== "string" ||
         !Array.isArray(lock.opts) || lock.opts.length < 2 ||
         lock.opts.some((option) => typeof option !== "string") ||
         !Number.isInteger(lock.ans) || lock.ans < 0 || lock.ans >= lock.opts.length)) {
      fail(`QCM du cadenas ${number} invalide`);
    }
  }
  if (!Array.isArray(data.quiz) || data.quiz.length < 1 || data.quiz.length > 16) fail("quiz : 1 à 16 questions attendues");
  const ids = new Set();
  for (const item of data.quiz) {
    if (!item || !Number.isInteger(item.id) || item.id < 0 || item.id >= data.quiz.length ||
        ids.has(item.id) || typeof item.topic !== "string" || typeof item.q !== "string" ||
        typeof item.why !== "string" || !Array.isArray(item.opts) || item.opts.length < 2 ||
        item.opts.some((option) => typeof option !== "string") || !Number.isInteger(item.ans) ||
        item.ans < 0 || item.ans >= item.opts.length) fail("question de quiz invalide");
    ids.add(item.id);
  }
}

function validateDocument(data) {
  const ids = [
    "start-gate", "start-student-id", "start-id-counter", "start-id-error", "btn-start-mission",
    "badge-classe", "hero-title", "hero-subtitle",
    "bilan-title", "objectives-modal-badge", "objectives-modal-list", "objectives-modal",
    "btn-close-objectives", "header-student-id", "header-student-pill", "header-progress-pill",
    "global-prog-text", "global-prog-fill", "stepper-bar", "lock-toast", "q-next-btn",
    "q-prog-label", "q-score-live", "q-prog-fill", "q-text", "q-feedback", "q-options",
    "quiz-active-area", "quiz-bilan", "bilan-score", "bilan-level", "bilan-ok-list",
    "bilan-ko-list", "bilan-locked-id", "code-bilan-intro", "code-choice-area",
    "code-output-area", "quiz-locked-notice", "btn-restart-mission", "btn-copy-code",
    "btn-choice-restart-quiz", "btn-finish-generate-code", "generated-code-text",
    "prof-modal", "prof-input", "prof-error", "btn-open-prof", "btn-prof-ok", "btn-prof-cancel",
    ...data.etapes.map((_, index) => `mission-${index + 1}`),
    ...Object.keys(data.cadenas).map((number) => `lock-box-${number}`)
  ];
  const missing = ids.filter((id) => !document.getElementById(id));
  if (missing.length) throw new Error(`Éléments de mission manquants : ${missing.join(", ")}`);
}

function saveMissionProgress(result = {}) {
  if (!missionStarted || profMode || !currentStudentId || restoringProgress) return;
  const saved = StorageManager.getProgress(config.id);
  const previous = saved?.legacyResult || (!saved?.studentId && saved?.completed ? saved : null);
  const legacyResult = previous && Number.isFinite(previous.score) && Number.isFinite(previous.total) &&
    Number.isFinite(previous.percent) && !result.completed
    ? { score: previous.score, total: previous.total, percent: previous.percent }
    : null;
  StorageManager.saveProgress(config.id, {
    completed: false,
    studentId: currentStudentId,
    completedLocks: Object.keys(lockSolved).filter((n) => lockSolved[n]).map(Number),
    forcedLocks: [...forcedLocks],
    ...(legacyResult ? { ...legacyResult, completed: true, legacyResult } : {}),
    ...result
  });
}

/* --- Google Sheets optionnel --- */
function sendSheetLog(type, payload) {
  return MissionCore.sendSheetLog({
    url: config?.logging?.webappUrl || "",
    type,
    missionId: config.missionId,
    title: config?.logging?.titre || config.titre,
    payload: config?.logging?.page === "fichier"
      ? { page: window.location.pathname.split("/").pop() || "index.html", ...payload }
      : payload,
    skipProfMode: config?.logging?.skipProfMode,
    profMode,
    stripForceTest: config?.logging?.format === "historique"
  });
}

/* --- Stepper & navigation --- */
function renderStepper() {
  MissionCore.renderStepper({
    labels: missionLabels,
    completed: completedMissions,
    totalSteps,
    currentStep: currentMission,
    unlockedUpTo,
    profMode,
    missionStarted,
    progressText: document.getElementById("global-prog-text"),
    progressFill: document.getElementById("global-prog-fill"),
    stepper: document.getElementById("stepper-bar")
  });
}

window.tryGoMission = (num) => {
  if (!missionStarted && !profMode) return;
  if (!profMode && num > unlockedUpTo) {
    toastTimer = MissionCore.showLockToast(document.getElementById("lock-toast"), "", toastTimer);
    return;
  }
  goToMission(num);
};

window.goToMission = (num) => {
  if (num > unlockedUpTo) unlockedUpTo = num;
  currentMission = num;
  MissionCore.activateMission(num, renderStepper);
};

/* --- Cadenas --- */
function initLocks() {
  Object.entries(lockDefs).forEach(([n, def]) => {
    lockSolved[n] = false;
    const box = document.getElementById(`lock-box-${n}`);
    const escape = UI.escapeHtml;
    box.classList.add("lock-challenge-box");
    box.innerHTML = `
      <div class="lock-challenge-header"><span>🔐 Défi Cadenas ${n}</span></div>
      <p class="lock-waiting-msg">${escape(def.attente)}</p>
      <div class="lock-q-area">
        ${def.type === "validation" ? "" : `<div class="lock-question">${escape(def.question)}</div>`}
        <div class="lock-options" id="lock-opts-${n}"></div>
        <div class="lock-feedback" id="lock-fb-${n}"></div>
        <button type="button" class="btn-next-mission" id="btn-next-${n}" onclick="goToMission(${Number(n) + 1})">${escape(def.suivant)}</button>
      </div>
      <div class="force-lock-wrap" id="force-zone-${n}">
        <button type="button" class="btn-force-lock" onclick="askForceLock(${n})">🆘 Je suis bloqué : forcer le Cadenas ${n}</button>
        <div class="force-confirm-bar" id="force-confirm-${n}">
          <span>⚠️ Attention : le forçage du Cadenas ${n} sera signalé dans ton Code Bilan envoyé au professeur.</span>
          <div class="force-confirm-actions">
            <button type="button" class="btn-primary" onclick="confirmForceLock(${n})">Confirmer le forçage</button>
            <button type="button" class="btn-secondary" onclick="cancelForceLock(${n})">Annuler</button>
          </div>
        </div>
      </div>`;
    if (def.type !== "validation") MissionCore.renderLockOptions(document.getElementById(`lock-opts-${n}`), def.opts, n);
  });
}

function unlockLock(n) {
  if (!Object.hasOwn(lockDefs, n)) throw new Error(`Cadenas ${n} inexistant.`);
  if (!lockSolved[n]) document.getElementById(`lock-box-${n}`).classList.add("unlocked");
}

function isLockSolved(n) {
  if (!Object.hasOwn(lockDefs, n)) throw new Error(`Cadenas ${n} inexistant.`);
  return Boolean(lockSolved[n]);
}

function completeLock(n) {
  if (!Object.hasOwn(lockDefs, n) || lockDefs[n].type !== "validation") {
    throw new Error(`Le cadenas ${n} ne permet pas une validation directe.`);
  }
  if (lockSolved[n]) return;
  unlockLock(n);
  finishLock(n);
}

function finishLock(n) {
  lockSolved[n] = true;
  document.querySelectorAll(`#lock-opts-${n} .lock-opt-btn`).forEach((button) => { button.disabled = true; });
  const box = document.getElementById(`lock-box-${n}`);
  box.classList.remove("unlocked");
  box.classList.add("solved");
  document.getElementById(`force-zone-${n}`).style.display = "none";
  const feedback = document.getElementById(`lock-fb-${n}`);
  feedback.className = "lock-feedback show ok";
  feedback.textContent = "🔓 " + lockDefs[n].ok;
  const check = document.getElementById(`m${n}-chk-lock`);
  if (check) {
    check.classList.add("ok");
    check.textContent = `✅ Défi Cadenas ${n} réussi`;
  }
  document.getElementById(`btn-next-${n}`).classList.add("show");
  completedMissions.add(n);
  if (unlockedUpTo < n + 1) unlockedUpTo = n + 1;
  activityOptions.onLockCompleted?.(n, false);
  renderStepper();
  saveMissionProgress();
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
  box?.classList.add("solved", "forced-state");
  document.getElementById(`force-zone-${n}`).style.display = "none";

  document.querySelectorAll(`#lock-opts-${n} .lock-opt-btn`).forEach((b) => (b.disabled = true));
  const fb = document.getElementById(`lock-fb-${n}`);
  if (fb) {
    fb.className = "lock-feedback show ko";
    fb.textContent = `⚠️ Cadenas ${n} forcé : tu peux passer à la mission suivante (signalé dans ton Code Bilan).`;
  }
  const chk = document.getElementById(`m${n}-chk-lock`);
  if (chk) {
    chk.classList.add("ok", "forced");
    chk.textContent = `⚠️ Cadenas ${n} forcé`;
  }
  document.getElementById(`btn-next-${n}`)?.classList.add("show");

  completedMissions.add(n);
  if (unlockedUpTo < n + 1) unlockedUpTo = n + 1;
  activityOptions.onLockCompleted?.(n, true);
  renderStepper();
  saveMissionProgress();
};

window.checkLock = (n, idx, btn) => {
  if (lockSolved[n]) return;
  const def = lockDefs[n];
  const fb = document.getElementById(`lock-fb-${n}`);
  if (idx === def.ans) {
    btn.classList.add("correct");
    finishLock(n);
  } else {
    btn.classList.add("wrong");
    fb.className = "lock-feedback show ko";
    fb.textContent = "❌ Pas tout à fait ! " + def.hint;
  }
};

/* --- Quiz Final --- */
function prepareShuffledQuiz() {
  shuffledQuiz = MissionCore.shuffleQuiz(baseQuizData);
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
function generateSalt4() {
  return MissionCore.generateSalt4();
}

function getCurrentJJHHMM() {
  return MissionCore.getCurrentJJHHMM();
}

const sanitizeStudentId = StudentId.sanitize;

function forcedSetToHex2(setObj) {
  return MissionCore.forcedSetToHex2(setObj);
}

function hex2ToForcedList(hex2) {
  return MissionCore.hex2ToForcedList(hex2);
}

function getLevelCode(score, nbQ) {
  return MissionCore.getLevelCode(score, nbQ);
}

function buildBilanCode(missionId, idEleve, score, nbQ, dureeMin, bitsStr, forcedHex2, jjhhmm, sel4) {
  return MissionCore.buildBilanCode({
    missionId, idEleve, score, nbQ, dureeMin, bitsStr, forcedHex2, jjhhmm, sel4
  });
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
  const legacyLog = config?.logging?.format === "historique";
  const forcedNames = `C${forcedList.join(", C")}`;
  const forcedFmt = forcedList.length
    ? (legacyLog ? forcedNames : `${forcedList.length} (${forcedNames})`)
    : "Aucun";
  const missedList = [];
  for (let q = 0; q < totalQuestions; q++) {
    if (fixedResults[q] === 0) missedList.push(`Q${q + 1}`);
  }

  sendSheetLog("code", {
    idEleve: cleanId,
    codeBilan: fullCode,
    score: qScore,
    nbQ: totalQuestions,
    taux: legacyLog ? Math.round((qScore / totalQuestions) * 100) : `${Math.round((qScore / totalQuestions) * 100)}%`,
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

/* --- Mode Prof --- */
function initProfMode() {
  const profModal = document.getElementById("prof-modal");
  const profInput = document.getElementById("prof-input");
  const profErr = document.getElementById("prof-error");
  const badgeClasse = document.getElementById("badge-classe");
  const btnOpenProf = document.getElementById("btn-open-prof");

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

  ProfMode.bind({

    unlock: () => {
      profMode = true;
      unlockAllMissions();
      Object.keys(lockDefs).forEach((number) => window.confirmForceLock(Number(number)));
    },
    quiz: () => {
      codeGenerated = false;
      lastGeneratedCode = "";
      goToMission(totalSteps);
      prepareShuffledQuiz();
      qRes = baseQuizData.map((item) => ({ id: item.id, topic: item.topic, ok: false }));
      showBilan();
    },
    resume: (duration) => { if (missionStarted) startTime += duration; }
  });

  ProfMode.bindAccess({
    badge: badgeClasse, trigger: btnOpenProf, input: profInput, error: profErr, modal: profModal,
    submit: document.getElementById("btn-prof-ok"), cancel: document.getElementById("btn-prof-cancel"),
    expected: () => activityOptions.profCode ?? config.profCode, isActive: () => profMode, badgeArmedClass: "prof-armed", showTrigger: true,
    armTimeoutMs: null,
    onActivate: () => { profMode = true; },
    onDeactivate: () => { profMode = false; }
  });
}

/* --- Démarrage --- */
async function initMission() {
  const res = await fetch("./data.json");
  if (!res.ok) throw new Error(`Impossible de charger la mission (${res.status}).`);
  config = await res.json();
  validateConfig(config);
  validateDocument(config);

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

  const bindStudent = () => StudentId.bind((cleanId) => {
    currentStudentId = cleanId;
    missionStarted = true;
    startTime = Date.now();

    // Après connexion élève : activation de la confirmation de sortie vers le portail
    // (placé avant sendSheetLog pour s'exécuter même en cas d'erreur CORB)
    document.querySelectorAll(".portal-back-link").forEach(link => link.setAttribute("data-confirm-portal", ""));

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
        } else if (lockDefs[n].type === "validation") {
          completeLock(n);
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
  });

  document.getElementById("btn-close-objectives").addEventListener("click", () => {
    document.getElementById("objectives-modal").classList.remove("open");
  });
  document.getElementById("btn-open-objectives")?.addEventListener("click", () => {
    document.getElementById("objectives-modal").classList.add("open");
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
  document.getElementById("btn-finish-generate-code").addEventListener("click", async () => {
    if (codeGenerated) return;
    if (activityOptions.confirmGenerateCode && !await activityOptions.confirmGenerateCode()) return;
    if (codeGenerated) return;
    document.getElementById("code-bilan-intro").textContent =
      "Ton Code Bilan a été généré avec l'identifiant saisi au début de la mission :";
    generateAndDisplayBilanCode();
  });
  document.getElementById("btn-restart-mission").addEventListener("click", async () => {
    if (activityOptions.confirmRestartMission && !await activityOptions.confirmRestartMission()) return;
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
  activityOptions.initActivity(config);
  prepareShuffledQuiz();
  renderQuizQ();
  initProfMode();
  bindStudent();
}

function start(options) {
  activityOptions = options;
  window.addEventListener("DOMContentLoaded", () => {
    initMission().catch((error) => {
      console.error("Impossible de démarrer la mission :", error);
      let errorElement = document.getElementById("start-id-error");
      if (!errorElement) {
        errorElement = document.createElement("p");
        errorElement.setAttribute("role", "alert");
        (document.getElementById("start-gate") || document.body).appendChild(errorElement);
      }
      errorElement.textContent = "Impossible de charger la mission. Vérifie sa configuration et le serveur web, puis recharge la page.";
      errorElement.style.display = "block";
      const input = document.getElementById("start-student-id");
      const button = document.getElementById("btn-start-mission");
      if (input) input.disabled = true;
      if (button) button.disabled = true;
    });
  });
}

return { start, unlockLock, isLockSolved, completeLock, validateConfig };
})();
