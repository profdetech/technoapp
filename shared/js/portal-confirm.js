const portalLinks = document.querySelectorAll("[data-confirm-portal]");

if (portalLinks.length) {
  const dialog = document.createElement("dialog");
  dialog.className = "modal-card portal-confirm-dialog";
  dialog.setAttribute("aria-labelledby", "portal-confirm-title");
  dialog.innerHTML = `
    <h2 id="portal-confirm-title">Quitter la mission ?</h2>
    <p>Veux-tu vraiment retourner au portail ?</p>
    <div class="modal-actions">
      <button type="button" class="btn-secondary">Rester dans la mission</button>
      <a class="btn-primary portal-confirm-link">Retourner au portail</a>
    </div>
  `;
  document.body.appendChild(dialog);

  const cancelButton = dialog.querySelector("button");
  cancelButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
    }
  });
  const confirmLink = dialog.querySelector(".portal-confirm-link");
  portalLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      confirmLink.href = link.href;
      dialog.showModal();
      cancelButton.focus();
    });
  });
}
