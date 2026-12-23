const StudentId = {
  sanitize(raw) {
    return String(raw)
      .toUpperCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 4);
  },

  render() {
    const gate = document.getElementById("start-gate");
    const progressInfo = gate.querySelector(".start-progress-info");
    const example = gate.dataset.example;
    gate.innerHTML = `
      <div class="card start-gate-card">
        <div class="start-gate-icon">🔐</div>
        <span class="mission-badge">Identification obligatoire avant démarrage</span>
        <h2 class="mission-title" id="login-heading" style="margin-top:6px;">Saisis ton identifiant élève</h2>
        <p style="margin-top:8px; color:var(--text-muted); font-size:0.95rem;">
          Entre ton identifiant de <strong>4 caractères exacts</strong> (lettres majuscules <strong>A–Z</strong> ou chiffres <strong>0–9</strong> uniquement, ex. <strong id="start-id-example"></strong>).
        </p>
        <div class="start-id-box">
          <label for="start-student-id" style="display:block; font-weight:800; color:#1e3a8a; margin-bottom:10px;">
            Identifiant élève (4 caractères) :
          </label>
          <input type="text" id="start-student-id" class="start-id-input" maxlength="4" minlength="4" autocomplete="off" spellcheck="false" autofocus aria-describedby="start-id-counter start-id-error" />
          <div id="start-id-counter" class="start-id-meta">0 / 4 caractères</div>
          <div id="start-id-error" role="alert" style="display:none; color:var(--red); font-weight:700; font-size:0.88rem; margin-top:8px;">
            ⚠️ Ton identifiant doit contenir exactement 4 caractères (lettres A–Z ou chiffres 0–9, sans espace).
          </div>
        </div>
        <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:14px;">
          🔒 Vérifie bien tes 4 caractères : ton identifiant sera verrouillé pour toute la mission et intégré automatiquement dans ton Code Bilan final. 
        </p>
        <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:14px;">
         Les cadenas du dernier identifiant sont conservés sur cet appareil. Après rechargement, un quiz en cours doit être recommencé ; un Code Bilan généré reste disponible.
          </p>
        <button type="button" id="btn-start-mission" class="btn-start-mission" disabled>
          🚀 Commencer la mission
        </button>
      </div>
    `;
    gate.querySelector("#start-id-example").textContent = example;
    gate.querySelector("#start-student-id").placeholder = example;
    if (progressInfo) {
      gate.querySelector("#btn-start-mission").before(progressInfo);
    }
  },

  bind(onStart) {
    const input = document.getElementById("start-student-id");
    const counter = document.getElementById("start-id-counter");
    const error = document.getElementById("start-id-error");
    const button = document.getElementById("btn-start-mission");
    const formatMessage = error.textContent;

    input.addEventListener("input", () => {
      input.value = StudentId.sanitize(input.value);
      const reserved = MissionCore.isReservedStudentId(input.value);
      const ok = input.value.length === 4 && !reserved;
      counter.textContent = ok ? "4 / 4 caractères ✅" : `${input.value.length} / 4 caractères`;
      counter.style.color = ok ? "var(--green)" : "var(--text-muted)";
      button.disabled = !ok;
      error.textContent = reserved ? MissionCore.reservedStudentIdMessage : formatMessage;
      error.style.display = reserved ? "block" : "none";
      input.setAttribute("aria-invalid", String(reserved));
    });

    const launch = () => {
      const cleanId = StudentId.sanitize(input.value);
      input.value = cleanId;
      const reserved = MissionCore.isReservedStudentId(cleanId);
      if (cleanId.length !== 4 || reserved) {
        button.disabled = true;
        error.textContent = reserved ? MissionCore.reservedStudentIdMessage : formatMessage;
        error.style.display = "block";
        input.setAttribute("aria-invalid", "true");
        input.focus();
        return;
      }
      button.disabled = false;
      error.style.display = "none";
      input.setAttribute("aria-invalid", "false");
      onStart(cleanId);
    };

    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") launch();
    });
    button.addEventListener("click", launch);
  }
};

const startGate = document.getElementById("start-gate");
if (startGate && startGate.dataset.sharedForm !== "false") StudentId.render();
