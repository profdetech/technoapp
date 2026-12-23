const ImportedLegacyMission = (() => {
  function showSetupError(error) {
    console.error("Initialisation de la mission importée impossible :", error);
    let message = document.getElementById("legacy-load-error");
    if (!message) {
      message = document.createElement("p");
      message.id = "legacy-load-error";
      message.className = "activity-load-error";
      message.setAttribute("role", "alert");
      document.body.prepend(message);
    }
    message.textContent = "Le démarrage de cette mission a échoué. Recharge la page ou préviens ton professeur.";
  }

  function replaceTeacherControls(settings) {
    settings.teacherPanels.forEach((selector) => {
      document.querySelectorAll(selector).forEach((panel) => {
        panel.hidden = true;
        panel.setAttribute("aria-hidden", "true");
        panel.style.display = "none";
      });
    });
    settings.teacherModals.forEach((selector) => {
      document.querySelectorAll(selector).forEach((modal) => modal.remove());
    });

    const badge = document.querySelector(settings.badge);
    const footer = document.querySelector("footer");
    if (!badge || !footer) throw new Error("Éléments d'accès professeur introuvables.");

    const cleanBadge = badge.cloneNode(true);
    cleanBadge.removeAttribute("onclick");
    badge.replaceWith(cleanBadge);

    const oldTrigger = document.querySelector(settings.trigger);
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.id = "btn-open-prof";
    trigger.className = "btn btn-outline btn-sm prof-unlock-btn";
    trigger.textContent = "Mode professeur";
    trigger.disabled = true;
    if (oldTrigger) oldTrigger.replaceWith(trigger);
    else footer.appendChild(trigger);

    const modal = document.createElement("div");
    modal.id = "prof-modal";
    modal.className = "modal-backdrop hidden";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "prof-modal-title");
    modal.innerHTML = `
      <div class="modal-card">
        <h2 id="prof-modal-title">🔑 Accès Mode Professeur</h2>
        <p>Saisis le code secret enseignant pour ouvrir la démonstration :</p>
        <input type="password" id="prof-input" class="modal-input" autocomplete="off" placeholder="Code secret...">
        <div id="prof-error" class="modal-error">❌ Code incorrect</div>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" id="btn-prof-cancel">Annuler</button>
          <button type="button" class="btn-primary" id="btn-prof-ok">Valider</button>
        </div>
      </div>`;
    document.body.appendChild(modal);

    return { badge: cleanBadge, trigger, modal };
  }

  async function bind() {
    try {
      const response = await fetch("./data.json");
      if (!response.ok) throw new Error(`Chargement des données impossible (${response.status}).`);
      const config = await response.json();
      const settings = config.legacy;
      if (!config.id || !config.missionId || !settings) {
        throw new Error("Les métadonnées d'intégration sont incomplètes.");
      }

      const gate = document.querySelector(settings.startGate);
      if (!gate) throw new Error("Écran d'identification introuvable.");
      const legacyInput = settings.startInput
        ? document.querySelector(settings.startInput)
        : null;
      gate.dataset.example = config.exampleId;
      const isStartOverlay = gate.classList.contains("legacy-start-gate");
      if (isStartOverlay) {
        document.querySelectorAll("header, main, footer").forEach((element) => {
          element.inert = true;
        });
      }
      StudentId.render();
      StudentId.bind((studentId) => {
        if (legacyInput) legacyInput.value = studentId;
        const start = window[settings.startFunction];
        if (typeof start !== "function") throw new Error("Fonction de démarrage de mission introuvable.");
        start(studentId);
        if (isStartOverlay) {
          document.querySelectorAll("header, main, footer").forEach((element) => {
            element.inert = false;
          });
        }
      });
      document.getElementById("start-student-id").focus();

      const controls = replaceTeacherControls(settings);
      let professorActive = false;
      ProfMode.bindAccess({
        ...controls,
        input: document.getElementById("prof-input"),
        error: document.getElementById("prof-error"),
        submit: document.getElementById("btn-prof-ok"),
        cancel: document.getElementById("btn-prof-cancel"),
        expected: "profdetech",
        isActive: () => professorActive,
        onActivate: () => {
          professorActive = true;
          document.dispatchEvent(
            new CustomEvent("mission-prof-mode-change", { detail: { active: true } })
          );
        },
        onDeactivate: () => {
          professorActive = false;
          document.dispatchEvent(
            new CustomEvent("mission-prof-mode-change", { detail: { active: false } })
          );
        },
        hiddenModal: true,
        hiddenError: true
      });

      ProfMode.bind({
        unlock: () => {
          const unlock = window[settings.unlockFunction];
          if (typeof unlock !== "function") throw new Error("Déblocage professeur indisponible.");
          unlock();
        },
        quiz: () => {
          const quiz = window[settings.quizFunction];
          if (typeof quiz !== "function") throw new Error("Démonstration du quiz indisponible.");
          quiz();
        }
      });
      ImportedMission.bind(config);
    } catch (error) {
      showSetupError(error);
    }
  }

  return { bind };
})();

ImportedLegacyMission.bind();
