const StorageManager = {
  prefix: "antigravity_activites_",

  saveProgress(activityId, data) {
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
    try {
      const raw = localStorage.getItem(this.prefix + activityId);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  },

  clearProgress(activityId) {
    localStorage.removeItem(this.prefix + activityId);
  }
};
