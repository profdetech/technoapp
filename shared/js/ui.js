const UI = {
  setProgress(selector, percent) {
    const el = document.querySelector(selector);
    if (el) {
      const clamped = Math.max(0, Math.min(100, percent));
      el.style.width = `${clamped}%`;
    }
  },

  escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }
};
