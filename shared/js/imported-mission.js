const ImportedMission = (() => {
  let saveTimer = null;
  let lastSnapshot = "";

  function getStudentId() {
    const input = document.getElementById("student-id-input") ||
      document.getElementById("start-student-id");
    return input?.value.trim().toUpperCase() || "";
  }

  function getCurrentStep(config) {
    const active = document.querySelector(
      "#stepper-bar .current, #stepper-bar .active, #stepper-bar [aria-current='step'], #stepper .current, #stepper .active, #stepper [aria-current='step']"
    );
    if (!active) return 1;
    const inlineStep = active.getAttribute("onclick")?.match(/\((\d+)\)/)?.[1];
    const textStep = active.textContent.match(/(?:étape|mission)\s*(\d+)/i)?.[1];
    const idStep = active.id.match(/(?:step|mission)[-_]?(\d+)/i)?.[1];
    const rawStep = active.dataset.step ?? inlineStep ?? textStep ?? idStep;
    const step = Number(rawStep) + (config.stepOffset || 0);
    return Number.isInteger(step) && step > 0
      ? Math.min(step, config.etapes.length)
      : 1;
  }

  function getCompletedLocks(config) {
    const readLocks = window[config.completedLocksFunction];
    if (typeof readLocks === "function") return readLocks();

    return Array.from({ length: config.lockCount }, (_, index) => index + 1)
      .filter((number) => {
        const box = document.getElementById(`lock-box-${number}`);
        const next = document.getElementById(`btn-next-${number}`);
        return Boolean(
          box?.classList.contains("solved") ||
          box?.classList.contains("unlocked") ||
          box?.classList.contains("unlocked-state") ||
          next && !next.classList.contains("hidden") && next.style.display !== "none"
        );
      });
  }

  function getDecodedBilan(config) {
    const code = document.querySelector(config.codeSelector)?.textContent.trim();
    if (!code || code === "----") return null;

    const pattern = new RegExp(
      `((${config.missionId})-([A-Z0-9]{4})-(\\d{2})-(\\d{2})-(\\d{2})-([0-9A-F]{4})-([0-9A-F]{2})-(\\d{6})-([A-Z0-9]{4})-([A-Z0-9]{4}))`,
      "i"
    );
    return MissionCore.decodeBilanCode(code, pattern);
  }

  function save(config) {
    if (typeof ProfMode !== "undefined" && (ProfMode.isDemo() || ProfMode.isDemoOpen())) return;
    const studentId = getStudentId();
    if (studentId.length !== 4) return;
    const startGate = document.getElementById("start-gate");
    if (startGate && !(
      startGate.hidden ||
      startGate.classList.contains("hidden") ||
      startGate.style.display === "none"
    )) return;

    const decoded = getDecodedBilan(config);
    const snapshot = {
      studentId,
      completedLocks: getCompletedLocks(config),
      step: getCurrentStep(config),
      completed: Boolean(decoded?.sigOk && decoded.idEleve === studentId),
      ...(decoded?.sigOk && decoded.idEleve === studentId
        ? { score: decoded.score, total: decoded.nbQ, bilanCode: decoded.full }
        : {})
    };
    const serialized = JSON.stringify(snapshot);
    if (serialized === lastSnapshot) return;
    lastSnapshot = serialized;
    StorageManager.saveProgress(config.id, snapshot);
  }

  function scheduleSave(config) {
    if (typeof ProfMode !== "undefined" && (ProfMode.isDemo() || ProfMode.isDemoOpen())) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => save(config), 120);
  }

  function bind(config) {
    document.addEventListener("click", () => scheduleSave(config), true);
    document.addEventListener("input", () => scheduleSave(config), true);
    document.addEventListener("prof-demo-closed", () => scheduleSave(config));
    new MutationObserver((mutations) => {
      const affectsMission = mutations.some((mutation) => {
        if (mutation.target.closest?.("[data-prof-demo-overlay]")) return false;
        if (mutation.type !== "childList" || mutation.target !== document.body) return true;
        return [...mutation.addedNodes, ...mutation.removedNodes]
          .some((node) => !node.matches?.("[data-prof-demo-overlay]"));
      });
      if (affectsMission) scheduleSave(config);
    }).observe(document.body, {
      attributes: true,
      childList: true,
      characterData: true,
      subtree: true
    });
    scheduleSave(config);
  }

  return { bind };
})();
