// missions/serre-automatisee-3e/etape-2-comparaison-modeles.js
// Compétence OST 3.1.3c — Évaluation multicritère et indice de réparabilité
// Cadenas : validation directe.

(() => {
const DATA = {
  id: "step_2_model_comparison",
  number: 2,
  title: "Comparer 3 modèles de serres",
  competency: "OST 3.1.3c",
  padlockType: "direct_validation",
  memo: [
    "Une exigence obligatoire est éliminatoire : si elle n’est pas respectée, le modèle est écarté même s’il est très performant ailleurs.",
    "L’indice de réparabilité est une note sur 10 obtenue à partir de 5 critères notés sur 20 (documentation, démontabilité/accès, disponibilité des pièces, prix des pièces, critère spécifique) : somme sur 100 divisée par 10."
  ],
  requirements: [
    { id: "req_prix", label: "Prix TTC installé ≤ 950 €" },
    { id: "req_surface", label: "Surface utile ≥ 4,0 m²" },
    { id: "req_regulation", label: "Régulation automatique complète (aération et arrosage automatisés)" },
    { id: "req_alimentation", label: "Alimentation autonome (solaire + batterie, sans prise 230 V)" },
    { id: "req_reparabilite", label: "Indice de réparabilité ≥ 7,0 / 10" }
  ],
  models: [
    {
      id: "ecos",
      name: "EcoSerre Compact S4",
      svgType: "compact",
      display: {
        req_prix: "890 €",
        req_surface: "4,2 m²",
        req_regulation: "Aération + arrosage",
        req_alimentation: "Solaire 30 W + batterie 12 V",
        req_reparabilite: "À calculer (ci-dessous)",
        precision: "± 1,5 °C",
        reservoir: "60 L (~8 jours)"
      },
      repair: {
        doc: 16, dem: 18, dispo: 16, prix: 16, spec: 16, total: 82, index: 8.2, note: ""
      },
      expected: {
        req_prix: true, req_surface: true, req_regulation: true, req_alimentation: true, req_reparabilite: true
      }
    },
    {
      id: "smart",
      name: "SmartGrow Pro X6",
      svgType: "large",
      display: {
        req_prix: "1 190 €",
        req_surface: "6,0 m²",
        req_regulation: "Aération + arrosage + appli Wi-Fi",
        req_alimentation: "Solaire 50 W + batterie 12 V",
        req_reparabilite: "5,8 / 10",
        precision: "± 0,5 °C",
        reservoir: "100 L (~14 jours)"
      },
      repair: {
        doc: 12, dem: 8, dispo: 12, prix: 12, spec: 14, total: 58, index: 5.8, note: "Carte électronique collée/scellée"
      },
      expected: {
        req_prix: false, req_surface: true, req_regulation: true, req_alimentation: true, req_reparabilite: false
      }
    },
    {
      id: "jardin",
      name: "JardinKit Essentiel 35",
      svgType: "manual",
      display: {
        req_prix: "640 €",
        req_surface: "4,5 m²",
        req_regulation: "Arrosage seul, lucarne manuelle",
        req_alimentation: "Solaire 20 W + batterie 12 V",
        req_reparabilite: "7,6 / 10",
        precision: "Aucune (manuel)",
        reservoir: "45 L (~6 jours)"
      },
      repair: {
        doc: 15, dem: 17, dispo: 15, prix: 15, spec: 14, total: 76, index: 7.6, note: ""
      },
      expected: {
        req_prix: true, req_surface: true, req_regulation: false, req_alimentation: true, req_reparabilite: true
      }
    }
  ],
  rejectionOptions: [
    { id: "rej_budget", label: "Prix supérieur au budget maximal de 950 €" },
    { id: "rej_reparabilite", label: "Indice de réparabilité inférieur à 7,0 / 10" },
    { id: "rej_aeration", label: "Aération non automatisée (lucarne manuelle)" },
    { id: "rej_surface", label: "Surface trop petite" },
    { id: "rej_solaire", label: "Pas d’alimentation solaire" }
  ],
  expectedDecision: {
    selectedModelId: "ecos",
    rejection: {
      smart: ["rej_budget", "rej_reparabilite"],
      jardin: ["rej_aeration"]
    }
  },
  feedback: {
    success: "Choix validé ! Malgré une précision moindre et un réservoir plus petit que la SmartGrow Pro X6, l’EcoSerre Compact S4 est la seule à respecter les 5 exigences du collège, tout en étant très réparable (8,2/10).",
    hintCalculation: "Pour calculer l’indice de réparabilité sur 10, additionne les 5 notes sur 20 (16 + 18 + 16 + 16 + 16) puis divise le total par 10.",
    hintEliminatory: "Attention : un modèle qui dépasse 950 € ou dont l’aération est manuelle est automatiquement non conforme, même si ses autres caractéristiques sont bonnes."
  }
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sameSet = (a, b) => a.length === b.length && b.every((x) => a.includes(x));

function parseDecimalStrict(raw) {
  const cleaned = String(raw || "").trim().replace(/\s+/g, "").replace(",", ".");
  if (!/^\d+(?:\.\d+)?$/.test(cleaned)) return NaN;
  return Number(cleaned);
}

function modelMiniSvg(type, name) {
  const w = type === "large" ? 96 : type === "manual" ? 78 : 74;
  const ventLine = type === "manual"
    ? `<line x1="58" y1="30" x2="72" y2="20" stroke="#92400e" stroke-width="2" stroke-dasharray="3 2" />`
    : `<line x1="54" y1="30" x2="69" y2="18" stroke="#15803d" stroke-width="3" />
       <circle cx="69" cy="18" r="3" fill="#15803d" />`;
  const x0 = Math.round((120 - w) / 2);
  return `
    <svg viewBox="0 0 120 72" width="120" height="72" role="img" aria-label="Schéma ${esc(name)}">
      <rect x="${x0}" y="30" width="${w}" height="34" fill="#ecfdf5" stroke="#0f172a" stroke-width="2" />
      <polygon points="${x0 - 4},30 60,12 ${x0 + w + 4},30" fill="#dbeafe" stroke="#0f172a" stroke-width="2" />
      ${ventLine}
      <rect x="${x0 + 6}" y="42" width="22" height="12" fill="#1d4ed8" stroke="#0f172a" stroke-width="1.2" />
      <text x="60" y="70" text-anchor="middle" font-size="8.5" fill="#334155">${type === "manual" ? "Lucarne manuelle" : "Lucarne motorisée"}</text>
    </svg>`;
}

function repairBarSvg(index, label) {
  const pct = Math.max(0, Math.min(100, index * 10));
  const color = index >= 7 ? "#15803d" : "#b91c1c";
  return `
    <svg viewBox="0 0 160 22" width="160" height="22" role="img" aria-label="Indice de réparabilité ${esc(label)}">
      <rect x="1" y="3" width="110" height="16" rx="4" fill="#e2e8f0" stroke="#64748b" stroke-width="1" />
      <rect x="1" y="3" width="${(1.1 * pct).toFixed(1)}" height="16" rx="4" fill="${color}" />
      <text x="118" y="15" font-size="11.5" font-weight="700" fill="#0f172a">${esc(label)}</text>
    </svg>`;
}

let uidSeq = 0;

function createDefaultState() {
  return {
    conformity: {
      ecos: { req_prix: null, req_surface: null, req_regulation: null, req_alimentation: null, req_reparabilite: null },
      smart: { req_prix: null, req_surface: null, req_regulation: null, req_alimentation: null, req_reparabilite: null },
      jardin: { req_prix: null, req_surface: null, req_regulation: null, req_alimentation: null, req_reparabilite: null }
    },
    repairInput: "",
    selectedModelId: "",
    rejection: { smart: [], jardin: [] },
    unlocked: false
  };
}

function mount(container, hooks = {}) {
  const uid = `serre_s2_${++uidSeq}`;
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
    let tableAllAnswered = true;
    let tableAllRight = true;

    for (const model of DATA.models) {
      for (const req of DATA.requirements) {
        const val = state.conformity[model.id][req.id];
        if (val === null) tableAllAnswered = false;
        else if (val !== model.expected[req.id]) tableAllRight = false;
      }
    }

    const parsed = parseDecimalStrict(state.repairInput);
    const calcOk = !Number.isNaN(parsed) && parsed === 8.2;

    const modelOk = state.selectedModelId === DATA.expectedDecision.selectedModelId;
    const rejSmartOk = sameSet(state.rejection.smart, DATA.expectedDecision.rejection.smart);
    const rejJardinOk = sameSet(state.rejection.jardin, DATA.expectedDecision.rejection.jardin);

    if (!calcOk) {
      msgs.push({ type: "error", text: `✗ Calcul d’indice incorrect ou vide. ${DATA.feedback.hintCalculation}` });
    }
    if (!tableAllAnswered) {
      msgs.push({ type: "error", text: "✗ Complète les 15 évaluations (Conforme / Non conforme) du tableau comparatif." });
    } else if (!tableAllRight) {
      msgs.push({ type: "error", text: `✗ Certaines cases du tableau sont inexactes. ${DATA.feedback.hintEliminatory}` });
    }
    if (!modelOk) {
      msgs.push({ type: "error", text: `✗ Le modèle retenu ne respecte pas les 5 exigences. ${DATA.feedback.hintEliminatory}` });
    }
    if (!rejSmartOk) {
      msgs.push({ type: "error", text: "✗ Vérifie les motifs exacts de rejet pour SmartGrow Pro X6 (il y en a 2)." });
    }
    if (!rejJardinOk) {
      msgs.push({ type: "error", text: "✗ Vérifie le motif exact de rejet pour JardinKit Essentiel 35 (il y en a 1)." });
    }

    if (tableAllAnswered && tableAllRight && calcOk && modelOk && rejSmartOk && rejJardinOk) {
      state.unlocked = true;
      msgs.push({ type: "success", text: `✓ ${DATA.feedback.success} Cadenas 2 ouvert : l’étape 3 est débloquée !` });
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

  function render() {
    if (destroyed) return;

    const theadCols = DATA.models.map((m) => `
      <th scope="col">
        ${modelMiniSvg(m.svgType, m.name)}
        <div>${esc(m.name)}</div>
      </th>`).join("");

    const reqRows = DATA.requirements.map((req) => `
      <tr>
        <th scope="row">${esc(req.label)}</th>
        ${DATA.models.map((m) => {
          const val = state.conformity[m.id][req.id];
          return `
            <td>
              <div class="serre-cell-value">${esc(m.display[req.id])}</div>
              <div class="serre-toggle-group" role="group" aria-label="${esc(m.name)} — ${esc(req.label)}">
                <button type="button" class="serre-pill ${val === true ? "is-ok" : ""}" aria-pressed="${val === true}"
                        data-conf-model="${m.id}" data-conf-req="${req.id}" data-conf-val="true">✓ Conforme</button>
                <button type="button" class="serre-pill ${val === false ? "is-ko" : ""}" aria-pressed="${val === false}"
                        data-conf-model="${m.id}" data-conf-req="${req.id}" data-conf-val="false">✗ Non conf.</button>
              </div>
            </td>`;
        }).join("")}
      </tr>`).join("");

    const ecos = DATA.models[0];
    const smart = DATA.models[1];
    const jardin = DATA.models[2];

    const renderRejectionGroup = (modelId, title) => `
      <fieldset class="serre-fieldset">
        <legend>Motif(s) de rejet de ${esc(title)}</legend>
        ${DATA.rejectionOptions.map((opt) => `
          <label class="serre-check">
            <input type="checkbox" data-rej-model="${modelId}" value="${opt.id}" ${state.rejection[modelId].includes(opt.id) ? "checked" : ""} />
            <span>${esc(opt.label)}</span>
          </label>`).join("")}
      </fieldset>`;

    container.innerHTML = `
      <section class="serre-step" data-step-id="${esc(DATA.id)}">
        <header class="serre-step-header">
          <p class="serre-badge">Étape ${DATA.number} / 6 · ${esc(DATA.competency)} · ~12 min</p>
          <h2>${esc(DATA.title)}</h2>
          <details class="serre-memo">
            <summary>Mémo : exigences obligatoires et indice de réparabilité</summary>
            <ul>${DATA.memo.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
          </details>
        </header>

        <section class="serre-zone">
          <h3>Bloc A — Exigences obligatoires du collège</h3>
          <ul>${DATA.requirements.map((r) => `<li>${esc(r.label)}</li>`).join("")}</ul>
        </section>

        <section class="serre-zone">
          <h3>Bloc C — Atelier calcul d’indice de réparabilité</h3>
          <p>Détail des 5 critères notés sur 20 pour chaque modèle :</p>
          <div class="serre-table-wrap">
            <table class="serre-table">
              <thead>
                <tr>
                  <th scope="col">Modèle</th>
                  <th scope="col">Documentation</th>
                  <th scope="col">Démontabilité</th>
                  <th scope="col">Disponibilité pièces</th>
                  <th scope="col">Prix pièces</th>
                  <th scope="col">Critère spécifique</th>
                  <th scope="col">Indice / 10</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">${esc(ecos.name)}</th>
                  <td>${ecos.repair.doc}/20</td>
                  <td>${ecos.repair.dem}/20</td>
                  <td>${ecos.repair.dispo}/20</td>
                  <td>${ecos.repair.prix}/20</td>
                  <td>${ecos.repair.spec}/20</td>
                  <td>
                    <label for="${uid}_repair_input" class="serre-sr-only">Indice de réparabilité d’EcoSerre Compact S4 sur 10</label>
                    <input id="${uid}_repair_input" type="text" inputmode="decimal" placeholder="ex. 7,5" value="${esc(state.repairInput)}" style="width:6em" /> / 10
                  </td>
                </tr>
                <tr>
                  <th scope="row">${esc(smart.name)}</th>
                  <td>${smart.repair.doc}/20</td>
                  <td>${smart.repair.dem}/20 <small>(${esc(smart.repair.note)})</small></td>
                  <td>${smart.repair.dispo}/20</td>
                  <td>${smart.repair.prix}/20</td>
                  <td>${smart.repair.spec}/20</td>
                  <td>${repairBarSvg(smart.repair.index, "5,8 / 10")}</td>
                </tr>
                <tr>
                  <th scope="row">${esc(jardin.name)}</th>
                  <td>${jardin.repair.doc}/20</td>
                  <td>${jardin.repair.dem}/20</td>
                  <td>${jardin.repair.dispo}/20</td>
                  <td>${jardin.repair.prix}/20</td>
                  <td>${jardin.repair.spec}/20</td>
                  <td>${repairBarSvg(jardin.repair.index, "7,6 / 10")}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="serre-zone">
          <h3>Bloc B — Tableau comparatif (15 évaluations)</h3>
          <div class="serre-table-wrap">
            <table class="serre-table">
              <thead><tr><th scope="col">Exigence / critère</th>${theadCols}</tr></thead>
              <tbody>
                ${reqRows}
                <tr class="serre-row-info">
                  <th scope="row">Précision régulation T° <em>(informatif)</em></th>
                  ${DATA.models.map((m) => `<td>${esc(m.display.precision)}</td>`).join("")}
                </tr>
                <tr class="serre-row-info">
                  <th scope="row">Réservoir d’eau <em>(informatif)</em></th>
                  ${DATA.models.map((m) => `<td>${esc(m.display.reservoir)}</td>`).join("")}
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="serre-zone">
          <h3>Bloc D — Arbitrage final du bureau d’études</h3>
          <fieldset class="serre-fieldset">
            <legend>Quel modèle recommandes-tu de commander ?</legend>
            ${DATA.models.map((m) => `
              <label class="serre-radio">
                <input type="radio" name="${uid}_choice" value="${m.id}" ${state.selectedModelId === m.id ? "checked" : ""} />
                <span>${esc(m.name)}</span>
              </label>`).join("")}
          </fieldset>

          ${renderRejectionGroup("smart", smart.name)}
          ${renderRejectionGroup("jardin", jardin.name)}

          <button type="button" class="serre-btn-primary" data-action="validate">Valider mon choix</button>
          <div aria-live="polite">
            ${messages.map((m) => `<p class="serre-msg serre-msg-${m.type}" role="status">${esc(m.text)}</p>`).join("")}
          </div>
        </section>
      </section>
    `;

    bindEvents();
  }

  function bindEvents() {
    container.querySelector(`#${uid}_repair_input`)?.addEventListener("input", (e) => {
      state.repairInput = e.target.value;
      notify();
    });

    container.querySelectorAll("[data-conf-model]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const { confModel, confReq, confVal } = btn.dataset;
        state.conformity[confModel][confReq] = confVal === "true";
        notify();
        render();
      });
    });

    container.querySelectorAll(`input[name="${uid}_choice"]`).forEach((radio) => {
      radio.addEventListener("change", () => {
        state.selectedModelId = radio.value;
        notify();
      });
    });

    container.querySelectorAll("[data-rej-model]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const m = cb.dataset.rejModel;
        const val = cb.value;
        if (cb.checked) {
          if (!state.rejection[m].includes(val)) state.rejection[m].push(val);
        } else {
          state.rejection[m] = state.rejection[m].filter((x) => x !== val);
        }
        notify();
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

window.Etape2Serre = {
  id: DATA.id,
  number: DATA.number,
  title: DATA.title,
  competency: DATA.competency,
  padlockType: DATA.padlockType,
  mount
};
})();