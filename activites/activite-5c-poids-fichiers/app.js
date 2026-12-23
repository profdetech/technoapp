function migrerAncienBilan(config) {
  const saved = StorageManager.getProgress(config.id);
  if (!saved?.completed || saved.quizResults || typeof saved.bilanCode !== "string") return;
  const pattern = /^((5C)-([A-Z0-9]{4})-(\d{2})-(\d{2})-(\d{2})-([0-9A-F]{4})-([0-9A-F]{2})-(\d{6})-([A-Z0-9]{4})-([A-Z0-9]{4}))$/i;
  const decoded = MissionCore.decodeBilanCode(saved.bilanCode, pattern);
  if (!decoded?.sigOk || decoded.idEleve !== saved.studentId ||
      decoded.nbQ !== config.quiz.length || decoded.score !== saved.score ||
      decoded.nbQ !== saved.total || decoded.forcedList.some((n) => !config.cadenas[n])) {
    console.warn("L'ancien bilan 5C ne peut pas être repris : données incohérentes.");
    return;
  }

  const percent = Math.round(decoded.score / decoded.nbQ * 100);
  StorageManager.saveProgress(config.id, {
    ...saved,
    completedLocks: Object.keys(config.cadenas).map(Number),
    forcedLocks: decoded.forcedList,
    percent,
    quizResults: config.quiz.map((question) => ({
      id: question.id, topic: question.topic, ok: decoded.bits[question.id] === "1"
    })),
    legacyResult: { score: decoded.score, total: decoded.nbQ, percent }
  });
}

MissionEngine.start({
  profCode: "profdetech",
  confirmGenerateCode: () => UI.confirm({
    title: "Générer ton Code Bilan ?",
    message: "Générer ton Code Bilan maintenant verrouillera définitivement le quiz.",
    confirmLabel: "Générer le code"
  }),
  confirmRestartMission: () => window.confirm("Recommencer toute la mission depuis le début ?"),
  initActivity: (config) => {
    migrerAncienBilan(config);
    Etape1Poids.init();
    Etape2Definition.init();
    Etape3Compression.init();
  },
  onLockCompleted: (number, forced) => {
    const box = document.getElementById(`cadenasBox${number}`);
    box.classList.remove("unlocked-ready");
    box.classList.add("solved");
    document.getElementById(`cadenasTag${number}`).textContent = forced
      ? `🔓 Cadenas ${number} • Forcé (secours)`
      : `🔓 Cadenas ${number} • Déverrouillé ✓`;
    document.getElementById(`cadenasNotice${number}`).style.display = "none";
    if (ProfMode.isDemo()) {
      document.getElementById(["checkOrderBtn", "checkLabBtn", "checkCompMissionBtn"][number - 1]).disabled = false;
    }
  }
});
