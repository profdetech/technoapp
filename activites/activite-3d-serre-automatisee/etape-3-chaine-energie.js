// missions/serre-automatisee-3e/etape-3-chaine-energie.js
// Compétence SFC 1.1.3a — Schéma bloc de la chaîne d'énergie (« Aérer la serre »)
// Cadenas : validation directe.

(() => {
const DATA = {
  id: "step_3_energy_chain",
  number: 3,
  title: "Reconstituer la chaîne d’énergie",
  competency: "SFC 1.1.3a",
  padlockType: "direct_validation",
  memo: [
    "Les 4 fonctions génériques ordonnées : ALIMENTER → DISTRIBUER → CONVERTIR → TRANSMETTRE, suivies de l’effecteur (la lucarne).",
    "Un relais distribue l’énergie électrique (ne la convertit pas) sur ordre de la chaîne d’information. Pour ouvrir et fermer la lucarne, un double relais (pont en H) inverse la polarité du moteur 12 V.",
    "Le réducteur à engrenages associé à la vis sans fin réduit la vitesse, augmente le couple et transforme la rotation en translation pour manœuvrer la lucarne."
  ],
  instructions: "Reconstitue la chaîne d’énergie qui permet d’aérer la serre (ouvrir ou fermer la lucarne). Place les 4 fonctions génériques, associe le bon constituant à chaque bloc en écartant l’intrus, puis choisis la nature de l’énergie en sortie de chaque bloc.",
  blocksExpected: [
    {
      rank: 1,
      fn: "ALIMENTER",
      component: "Panneau solaire 30 W + batterie 12 V",
      energy: "Énergie électrique"
    },
    {
      rank: 2,
      fn: "DISTRIBUER",
      component: "Double relais de puissance",
      energy: "Énergie électrique (commandée)"
    },
    {
      rank: 3,
      fn: "CONVERTIR",
      component: "Moteur électrique à courant continu",
      energy: "Énergie mécanique de rotation"
    },
    {
      rank: 4,
      fn: "TRANSMETTRE",
      component: "Réducteur à engrenages + vis sans fin",
      energy: "Énergie mécanique adaptée (translation)"
    }
  ],
  distractorComponent: "Sonde de température",
  energyOptions: [
    "Énergie électrique",
    "Énergie électrique (commandée)",
    "Énergie mécanique de rotation",
    "Énergie mécanique adaptée (translation)"
  ],
  postValidationNote: "Astuce technique : le double relais (monté en pont en H) permet d’inverser le sens du courant électrique dans le moteur pour ouvrir mais aussi refermer la lucarne.",
  feedback: {
    success: "Chaîne d’énergie reconstituée ! L’énergie solaire stockée est distribuée par le relais, convertie en rotation par le moteur, puis transmise et transformée en translation par le réducteur et la vis sans fin.",
    hintRelay: "Le relais agit comme un interrupteur commandé : il ne transforme pas l’énergie électrique en mouvement, il la distribue.",
    hintDistractor: "Un constituant de la liste sert uniquement à mesurer une grandeur physique : il appartient à la chaîne d’information."
  }
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

let uidSeq = 0;

function createDefaultState() {
  return {
    fnOptionsOrder: shuffle(DATA.blocksExpected.map((b) => b.fn)),
    compOptionsOrder: shuffle([...DATA.blocksExpected.map((b) => b.component), DATA.distractorComponent]),
    selections: [
      { fn: "", component: "", energy: "" },
      { fn: "", component: "", energy: "" },
      { fn: "", component: "", energy: "" },
      { fn: "", component: "", energy: "" }
    ],
    unlocked: false
  };
}

function mount(container, hooks = {}) {
  const uid = `serre_s3_${++uidSeq}`;
  let state = hooks.state ? { ...createDefaultState(), ...hooks.state } : createDefaultState();
  let messages = [];
  let destroyed = false;

  const notify = () => {
    if (typeof hooks.onStateChange === "function") {
      hooks.onStateChange(structuredClone(state));
    }
  };

  function validate() {
    const msgs = [];
    const usesDistractor = state.selections.some((s) => s.component === DATA.distractorComponent);
    const relayInConvert = state.selections[2].component === "Double relais de puissance";

    let missing = false;
    let fnOk = true;
    let compOk = true;
    let energyOk = true;

    DATA.blocksExpected.forEach((exp, idx) => {
      const sel = state.selections[idx];
      if (!sel.fn || !sel.component || !sel.energy) missing = true;
      if (sel.fn !== exp.fn) fnOk = false;
      if (sel.component !== exp.component) compOk = false;
      if (sel.energy !== exp.energy) energyOk = false;
    });

    if (missing) {
      msgs.push({ type: "error", text: "✗ Complète la fonction générique, le constituant et la nature d’énergie pour chacun des 4 blocs." });
    }
    if (usesDistractor) {
      msgs.push({ type: "error", text: `✗ ${DATA.feedback.hintDistractor}` });
    }
    if (relayInConvert) {
      msgs.push({ type: "error", text: `✗ ${DATA.feedback.hintRelay}` });
    }
    if (!missing && !fnOk) {
      msgs.push({ type: "error", text: "✗ Vérifie l’ordre des 4 fonctions génériques (Alimenter → Distribuer → Convertir → Transmettre)." });
    }
    if (!missing && !compOk && !usesDistractor && !relayInConvert) {
      msgs.push({ type: "error", text: "✗ Un ou plusieurs constituants ne correspondent pas au bon bloc." });
    }
    if (!missing && !energyOk) {
      msgs.push({ type: "error", text: "✗ Vérifie la nature de l’énergie en sortie de chaque bloc (électrique, commandée, mécanique de rotation, translation)." });
    }

    if (!missing && fnOk && compOk && energyOk) {
      state.unlocked = true;
      msgs.push({ type: "success", text: `✓ ${DATA.feedback.success} Cadenas 3 ouvert : l’étape 4 est débloquée !` });
      notify();
      if (typeof hooks.onUnlock === "function") {
        hooks.onUnlock({ stepId: DATA.id, number: DATA.number });
      }
    } else {
      notify();
    }
    messages = msgs;
    render();
  }

  function shortLabel(text, max = 22) {
    if (!text) return "—";
    return text.length > max ? `${text.slice(0, max - 1)}…` : text;
  }

  function buildSvg() {
    const animate = state.unlocked;
    const blocksSvg = state.selections.map((sel, i) => {
      const x = 18 + i * 195;
      const stroke = animate ? "#15803d" : "#1e293b";
      const fill = animate ? "#f0fdf4" : "#f8fafc";
      const arrowX1 = x + 150;
      const arrowX2 = x + 193;
      const energyShort = shortLabel(sel.energy || "Énergie ?", 20);
      return `
        <g>
          <rect x="${x}" y="82" width="150" height="84" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="2.5" />
          <text x="${x + 75}" y="109" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">${esc(sel.fn || `BLOC ${i + 1}`)}</text>
          <line x1="${x + 14}" y1="120" x2="${x + 136}" y2="120" stroke="#cbd5e1" stroke-width="1.5" />
          <text x="${x + 75}" y="142" text-anchor="middle" font-size="10.5" fill="#334155">${esc(shortLabel(sel.component || "Constituant ?", 23))}</text>
          <line x1="${arrowX1}" y1="124" x2="${arrowX2}" y2="124" stroke="${animate ? "#15803d" : "#475569"}" stroke-width="3"
                ${animate ? 'stroke-dasharray="7 5"' : ""}>
            ${animate ? '<animate attributeName="stroke-dashoffset" from="24" to="0" dur="1s" repeatCount="indefinite" />' : ""}
          </line>
          <polygon points="${arrowX2 - 7},118 ${arrowX2 + 1},124 ${arrowX2 - 7},130" fill="${animate ? "#15803d" : "#475569"}" />
          <text x="${(arrowX1 + arrowX2) / 2}" y="185" text-anchor="middle" font-size="9.2" fill="#334155">${esc(energyShort)}</text>
        </g>`;
    }).join("");

    // Effecteur (lucarne animée uniquement après validation)
    const ventGroup = animate
      ? `<g>
           <line x1="806" y1="124" x2="862" y2="124" stroke="#0f172a" stroke-width="4" stroke-linecap="round">
             <animateTransform attributeName="transform" type="rotate" values="0 806 124;-32 806 124;-32 806 124;0 806 124" dur="3.6s" repeatCount="indefinite" />
           </line>
         </g>`
      : `<line x1="806" y1="124" x2="862" y2="124" stroke="#0f172a" stroke-width="4" stroke-linecap="round" />`;

    return `
      <svg viewBox="0 0 900 210" role="img" aria-label="Schéma bloc de la chaîne d’énergie d’aération de la serre"
           style="width:100%;max-width:900px;height:auto;display:block;margin:0 auto;background:#ffffff;border:1px solid #cbd5e1;border-radius:10px;">
        <!-- Flèche Ordre venant de la chaîne d'information sur le bloc 2 -->
        <text x="288" y="24" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1d4ed8">Ordre (chaîne d’information)</text>
        <line x1="288" y1="30" x2="288" y2="78" stroke="#1d4ed8" stroke-width="2.5" stroke-dasharray="5 3" />
        <polygon points="282,72 288,81 294,72" fill="#1d4ed8" />

        ${blocksSvg}

        <!-- Cadre Effecteur -->
        <rect x="792" y="82" width="96" height="84" rx="10" fill="${animate ? "#dbeafe" : "#f1f5f9"}" stroke="#0f172a" stroke-width="2" />
        <text x="840" y="103" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">Lucarne</text>
        <line x1="806" y1="124" x2="874" y2="124" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3 3" />
        ${ventGroup}
        <text x="840" y="154" text-anchor="middle" font-size="10" fill="#334155">${animate ? "Ouverture active" : "En attente"}</text>
      </svg>`;
  }

  function render() {
    if (destroyed) return;

    const cardsHtml = state.selections.map((sel, idx) => `
      <fieldset class="serre-fieldset">
        <legend>Bloc ${idx + 1}</legend>
        <label class="serre-field">
          <span>Fonction générique</span>
          <select id="${uid}_fn_${idx}" data-idx="${idx}" data-kind="fn">
            <option value="">— Choisir —</option>
            ${state.fnOptionsOrder.map((opt) => `<option value="${esc(opt)}" ${sel.fn === opt ? "selected" : ""}>${esc(opt)}</option>`).join("")}
          </select>
        </label>
        <label class="serre-field">
          <span>Constituant réel de la serre</span>
          <select id="${uid}_comp_${idx}" data-idx="${idx}" data-kind="component">
            <option value="">— Choisir —</option>
            ${state.compOptionsOrder.map((opt) => `<option value="${esc(opt)}" ${sel.component === opt ? "selected" : ""}>${esc(opt)}</option>`).join("")}
          </select>
        </label>
        <label class="serre-field">
          <span>Nature de l’énergie en sortie</span>
          <select id="${uid}_en_${idx}" data-idx="${idx}" data-kind="energy">
            <option value="">— Choisir —</option>
            ${DATA.energyOptions.map((opt) => `<option value="${esc(opt)}" ${sel.energy === opt ? "selected" : ""}>${esc(opt)}</option>`).join("")}
          </select>
        </label>
      </fieldset>`).join("");

    container.innerHTML = `
      <section class="serre-step" data-step-id="${esc(DATA.id)}">
        <header class="serre-step-header">
          <p class="serre-badge">Étape ${DATA.number} / 6 · ${esc(DATA.competency)} · ~12 min</p>
          <h2>${esc(DATA.title)}</h2>
          <p>${esc(DATA.instructions)}</p>
          <details class="serre-memo">
            <summary>Mémo : fonctions génériques de la chaîne d’énergie</summary>
            <ul>${DATA.memo.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
          </details>
        </header>

        <section class="serre-zone">
          ${buildSvg()}
        </section>

        <section class="serre-zone serre-grid-2">
          ${cardsHtml}
        </section>

        <section class="serre-zone">
          <button type="button" class="serre-btn-primary" data-action="validate">Tester la chaîne d’énergie</button>
          <div aria-live="polite">
            ${messages.map((m) => `<p class="serre-msg serre-msg-${m.type}" role="status">${esc(m.text)}</p>`).join("")}
          </div>
          ${state.unlocked ? `<aside class="serre-note"><strong>Note technique :</strong> ${esc(DATA.postValidationNote)}</aside>` : ""}
        </section>
      </section>
    `;

    container.querySelectorAll("select[data-idx]").forEach((selEl) => {
      selEl.addEventListener("change", () => {
        const idx = Number(selEl.dataset.idx);
        const kind = selEl.dataset.kind;
        state.selections[idx][kind] = selEl.value;
        notify();
        render();
      });
    });

    container.querySelector('[data-action="validate"]')?.addEventListener("click", validate);
  }

  render();

  return {
    getState: () => structuredClone(state),
    reset: () => {
      state = createDefaultState();
      messages = [];
      notify();
      render();
    },
    destroy: () => {
      destroyed = true;
      container.innerHTML = "";
    }
  };
}

window.Etape3Serre = {
  id: DATA.id,
  number: DATA.number,
  title: DATA.title,
  competency: DATA.competency,
  padlockType: DATA.padlockType,
  mount
};
})();