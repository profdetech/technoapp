const StorageManager = {
  prefix: "antigravity_activites_",

  saveProgress(activityId, data) {
    if (typeof ProfMode !== "undefined" && ProfMode.isDemo()) return;
    try {
      const payload = {
        ...data,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(this.prefix + activityId, JSON.stringify(payload));
    } catch (e) {
      console.warn("Impossible de sauvegarder dans localStorage :", e);
    }
  },

  getProgress(activityId) {
    if (typeof ProfMode !== "undefined" && ProfMode.isDemo()) return null;
    try {
      const raw = localStorage.getItem(this.prefix + activityId);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  },

  clearProgress(activityId) {
    if (typeof ProfMode !== "undefined" && ProfMode.isDemo()) return;
    localStorage.removeItem(this.prefix + activityId);
  }
};
