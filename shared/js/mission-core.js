const MissionCore = (() => {
  const SAFE_ALPHA = "23456789ACDEFHJKMNPRTVWXY";
  const reservedStudentIdMessage = "Cet identifiant est réservé au mode professeur.";

  function isReservedStudentId(id) {
    return id.toUpperCase() === "PROF";
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function shuffle(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function shuffleQuiz(questions) {
    return shuffle(questions).map((question) => {
      const options = shuffle(
        question.opts.map((text, index) => ({ text, isCorrect: index === question.ans }))
      );
      return {
        ...question,
        opts: options.map((option) => option.text),
        ans: options.findIndex((option) => option.isCorrect)
      };
    });
  }

  function validateProf({
    input,
    error,
    expected,
    onValid,
    notConfiguredMessage = "Le mode enseignant n'est pas configuré pour cette mission."
  }) {
    if (!expected) {
      error.textContent = notConfiguredMessage;
      error.classList.add("show");
      return false;
    }
    if (input.value !== expected) {
      error.textContent = "❌ Code incorrect";
      error.classList.add("show");
      input.select();
      return false;
    }
    error.classList.remove("show");
    onValid();
    return true;
  }

  function renderStepper({
    labels,
    completed,
    totalSteps,
    currentStep,
    unlockedUpTo,
    profMode,
    missionStarted = true,
    progressText,
    progressFill,
    stepper
  }) {
    const done = completed.size;
    const pct = totalSteps > 0 ? Math.round((done / totalSteps) * 100) : 0;
    progressText.textContent = `${pct} % (${done} / ${totalSteps} missions)`;
    progressFill.style.width = `${pct}%`;
    stepper.style.setProperty("--steps-count", labels.length);
    stepper.innerHTML = labels.map((label, index) => {
      const num = index + 1;
      const isDone = completed.has(num);
      const isCurrent = currentStep === num && missionStarted;
      const isLocked = !profMode && (!missionStarted || num > unlockedUpTo);
      const cls = [
        "step-pill",
        isDone ? "done" : "",
        !isDone && isLocked ? "locked" : "",
        isCurrent ? "current" : ""
      ].filter(Boolean).join(" ");
      const icon = isDone ? "✅" : isLocked ? "🔒" : "🔓";
      return `<button type="button" class="${cls}" onclick="tryGoMission(${num})" aria-label="Étape ${num} : ${escapeHtml(label)}"><span>${icon}</span><span>${escapeHtml(label)}</span></button>`;
    }).join("");
  }

  function activateMission(num, render) {
    document.querySelectorAll(".mission-panel").forEach((panel) => panel.classList.remove("active"));
    document.getElementById(`mission-${num}`).classList.add("active");
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderLockOptions(container, options, lockNumber) {
    container.innerHTML = options.map((option, index) =>
      `<button type="button" class="lock-opt-btn" onclick="checkLock(${lockNumber}, ${index}, this)">${escapeHtml(option)}</button>`
    ).join("");
  }

  function showLockToast(element, message, timer, duration = 2600) {
    if (message) element.textContent = message;
    element.classList.add("show");
    clearTimeout(timer);
    return setTimeout(() => element.classList.remove("show"), duration);
  }

  function isLogConfigured(url) {
    return typeof url === "string" && url.startsWith("https://script.google.com/");
  }

  function sendSheetLog({ url, type, missionId, title, payload = {}, skipProfMode, profMode, stripForceTest = false }) {
    if (typeof ProfMode !== "undefined" && (ProfMode.isDemo() || ProfMode.isLocalDebugSession())) return Promise.resolve(false);
    if (!isLogConfigured(url) || (skipProfMode && profMode && !payload._forceTest)) {
      return Promise.resolve(false);
    }
    const logPayload = { ...payload };
    if (stripForceTest) delete logPayload._forceTest;
    const body = JSON.stringify({
      type,
      missionId,
      titre: title,
      page: window.location.href,
      userAgent: navigator.userAgent || "",
      ...logPayload
    });
    return fetch(url, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body
    }).then(() => true).catch((error) => {
      console.warn("Envoi du journal de mission impossible :", error);
      return false;
    });
  }

  function bitsToHex4(bits) {
    return parseInt(bits.padEnd(16, "0").slice(0, 16), 2)
      .toString(16).toUpperCase().padStart(4, "0");
  }

  function hex4ToBits(hex, count) {
    return parseInt(hex, 16).toString(2).padStart(16, "0").slice(0, count);
  }

  function forcedSetToHex2(locks) {
    let mask = 0;
    locks.forEach((num) => {
      if (num >= 1 && num <= 8) mask |= 1 << (num - 1);
    });
    return mask.toString(16).toUpperCase().padStart(2, "0");
  }

  function hex2ToForcedList(hex) {
    const mask = parseInt(hex, 16);
    const locks = [];
    for (let i = 0; i < 8; i++) {
      if ((mask & (1 << i)) !== 0) locks.push(i + 1);
    }
    return locks;
  }

  function getCurrentJJHHMM() {
    const now = new Date();
    return String(now.getDate()).padStart(2, "0") +
      String(now.getHours()).padStart(2, "0") +
      String(now.getMinutes()).padStart(2, "0");
  }

  function generateSalt4() {
    let salt = "";
    if (window.crypto?.getRandomValues) {
      const values = new Uint32Array(4);
      window.crypto.getRandomValues(values);
      for (let i = 0; i < values.length; i++) salt += SAFE_ALPHA[values[i] % 25];
    } else {
      for (let i = 0; i < 4; i++) salt += SAFE_ALPHA[Math.floor(Math.random() * 25)];
    }
    return salt;
  }

  function signature(payload) {
    let h1 = 0x5f3759df ^ 0x1a2b3c4d;
    let h2 = 0x9e3779b9;
    const text = `${payload}|4A-UNIV#97*`;
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ char, 0x01000193);
      h2 = Math.imul(h2 ^ (char + i * 17), 0x85ebca6b);
      h1 = (h1 << 7) | (h1 >>> 25);
      h2 = (h2 << 11) | (h2 >>> 21);
    }
    let value = ((h1 ^ h2) >>> 0) % 390625;
    let output = "";
    for (let i = 0; i < 4; i++) {
      output = SAFE_ALPHA[value % 25] + output;
      value = Math.floor(value / 25);
    }
    return output;
  }

  function verifySignature(payload, candidate) {
    const normalizedCandidate = String(candidate).toUpperCase();
    return normalizedCandidate === signature(payload);
  }

  function buildBilanCode({ missionId, idEleve, score, nbQ, dureeMin, bitsStr, forcedHex2, jjhhmm, sel4 }) {
    const score2 = String(score).padStart(2, "0");
    const nbQ2 = String(nbQ).padStart(2, "0");
    const duree2 = String(Math.min(99, Math.max(1, dureeMin))).padStart(2, "0");
    const core = `${missionId}-${idEleve}-${score2}-${nbQ2}-${duree2}-${bitsToHex4(bitsStr)}-${forcedHex2}-${jjhhmm}-${sel4}`;
    return `${core}-${signature(core)}`;
  }

  function decodeBilanCode(line, regex) {
    const match = line.match(regex);
    if (!match) return null;
    const [, full, missionId, idEleve, scoreRaw, nbQRaw, dureeRaw, rep4, forcedHex2, jjhhmm, sel4, cle4] = match;
    const score = parseInt(scoreRaw, 10);
    const nbQ = parseInt(nbQRaw, 10);
    const duree = parseInt(dureeRaw, 10);
    const bits = hex4ToBits(rep4.toUpperCase(), nbQ);
    const forcedList = hex2ToForcedList(forcedHex2.toUpperCase());
    const core = `${missionId.toUpperCase()}-${idEleve.toUpperCase()}-${scoreRaw}-${nbQRaw}-${dureeRaw}-${rep4.toUpperCase()}-${forcedHex2.toUpperCase()}-${jjhhmm}-${sel4.toUpperCase()}`;
    const bitsSum = bits.split("").reduce((sum, bit) => sum + Number(bit), 0);
    const missed = Array.from({ length: nbQ }, (_, index) => index + 1)
      .filter((question) => bits[question - 1] === "0")
      .map((question) => `Q${question}`);
    return {
      index: match.index,
      full: full.toUpperCase(),
      missionId: missionId.toUpperCase(),
      idEleve: idEleve.toUpperCase(),
      score,
      nbQ,
      duree,
      rep4: rep4.toUpperCase(),
      forcedHex2: forcedHex2.toUpperCase(),
      jjhhmm,
      sel4: sel4.toUpperCase(),
      bits,
      forcedList,
      missed,
      taux: nbQ > 0 ? Math.round((score / nbQ) * 100) : 0,
      niveau: getLevelCode(score, nbQ),
      sigOk: verifySignature(core, cle4) &&
        bitsSum === score && nbQ >= 1 && nbQ <= 16
    };
  }

  function getLevelCode(score, nbQ) {
    const ratio = nbQ > 0 ? score / nbQ : 0;
    if (ratio >= 0.85) return "TBM";
    if (ratio >= 0.6) return "MS";
    if (ratio >= 0.35) return "MF";
    return "MI";
  }

  function downloadCsv(filename, headers, rows) {
    const lines = [
      headers.join(";"),
      ...rows.map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(";"))
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return {
    activateMission,
    bitsToHex4,
    buildBilanCode,
    decodeBilanCode,
    downloadCsv,
    forcedSetToHex2,
    generateSalt4,
    getCurrentJJHHMM,
    getLevelCode,
    hex2ToForcedList,
    hex4ToBits,
    isLogConfigured,
    isReservedStudentId,
    reservedStudentIdMessage,
    renderStepper,
    renderLockOptions,
    sendSheetLog,
    showLockToast,
    shuffle,
    shuffleQuiz,
    signature,
    verifySignature,
    validateProf
  };
})();
