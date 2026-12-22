const UI = {
  setProgress(selector, percent) {
    const el = document.querySelector(selector);
    if (el) {
      const clamped = Math.max(0, Math.min(100, percent));
      el.style.width = `${clamped}%`;
    }
  },

  confirm({ title, message, confirmLabel = "Confirmer", cancelLabel = "Annuler" }) {
    return new Promise((resolve) => {
      const previousFocus = document.activeElement;
      const dialog = document.createElement("dialog");
      dialog.className = "modal-card portal-confirm-dialog";
      dialog.setAttribute("aria-labelledby", "mission-confirm-title");
      dialog.innerHTML = `
        <h2 id="mission-confirm-title"></h2>
        <p></p>
        <div class="modal-actions">
          <button type="button" class="btn-secondary"></button>
          <button type="button" class="btn-primary"></button>
        </div>
      `;
      dialog.querySelector("h2").textContent = title;
      dialog.querySelector("p").textContent = message;
      const [cancel, confirm] = dialog.querySelectorAll("button");
      cancel.textContent = cancelLabel;
      confirm.textContent = confirmLabel;
      cancel.addEventListener("click", () => dialog.close("cancel"));
      confirm.addEventListener("click", () => dialog.close("confirm"));
      dialog.addEventListener("close", () => {
        const accepted = dialog.returnValue === "confirm";
        dialog.remove();
        previousFocus?.focus();
        resolve(accepted);
      }, { once: true });
      document.body.appendChild(dialog);
      dialog.showModal();
      cancel.focus();
    });
  },

  escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }
};
