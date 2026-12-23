// missions/serre-automatisee-3e/etape-4-chaine-information.js
// Compétence SFC 1.3.3a — Chaîne d'information + simulateur thermique à hystérésis
// Cadenas : QCM de 3 questions (3/3 requis) débloqué après Zone A + 3 scénarios simulés.

(() => {
const DATA = {
  id: "step_4_info_chain",
  number: 4,
  title: "Caractériser la chaîne d’information",
  competency: "SFC 1.3.3a",
  padlockType: "qcm_after_activity",
  memo: [
    "ACQUÉRIR prélève des grandeurs physiques et les transforme en informations/signaux exploitables.",
    "TRAITER compare les mesures aux consignes via un programme et décide des ordres.",
    "COMMUNIQUER transmet les ordres vers la chaîne d’énergie (relais) et les messages vers l’utilisateur (écran, voyant).",
    "L’hystérésis (zone neutre entre 22 °C et 26 °C) évite les démarrages et arrêts répétés du moteur autour d’une seule valeur seuil."
  ],
  zoneABlocks: [
    {
      rank: 1,
      fn: "ACQUÉRIR",
      components: "Sonde de température, capteur d’humidité du sol, fins de course",
      inputFlow: "Grandeurs physiques (T°, humidité, position)",
      outputFlow: "Signaux / informations électriques"
    },
    {
      rank: 2,
      fn: "TRAITER",
      components: "Microcontrôleur (programme de régulation)",
      inputFlow: "Informations capteurs + consignes",
      outputFlow: "Ordres logiques + messages de synthèse"
    },
    {
      rank: 3,
      fn: "COMMUNIQUER",
      components: "Afficheur LCD, voyant LED d’alerte, liaison vers relais",
      inputFlow: "Ordres logiques + messages de synthèse",
      outputFlow: "Ordres (vers chaîne d’énergie) + messages (vers utilisateur)"
    }
  ],
  scenarios: [
    { id: "sc_open", label: "Déclencher l’ouverture (T > 26 °C et FDC haute = 0)" },
    { id: "sc_stop_high", label: "Atteindre l’arrêt de sécurité en butée haute (T > 26 °C et FDC haute = 1)" },
    { id: "sc_heat_alert", label: "Déclencher l’alerte chaleur (T ≥ 34 °C et FDC haute = 1)" }
  ],
  feedback: {
    success: "Parfait ! Tu as modélisé la chaîne d’information et vérifié la sécurité par butée haute ainsi que l’alerte chaleur. Le QCM cadenas est débloqué.",
    hintNeutralZone: "Entre 22 °C et 26 °C, c’est la zone neutre (hystérésis) : le moteur reste à l’arrêt pour éviter les ouvertures/fermetures répétées. Monte la température au-dessus de 26 °C pour déclencher l’aération."
  },
  padlockQcm: [
    {
      id: "s4_q1",
      prompt: "Quel bloc de la chaîne d’information capte la température et la transforme en signal électrique ?",
      options: [
        { id: "A", label: "ACQUÉRIR" },
        { id: "B", label: "TRAITER" },
        { id: "C", label: "COMMUNIQUER" }
      ],
      correctOptionId: "A",
      errorFeedback: "Acquérir regroupe les capteurs et sondes en entrée du système."
    },
    {
      id: "s4_q2",
      prompt: "Quel est le rôle exact du microcontrôleur (bloc TRAITER) ?",
      options: [
        { id: "A", label: "Alimenter le moteur électrique en 12 V." },
        { id: "B", label: "Soulever mécaniquement la lucarne de toit." },
        { id: "C", label: "Comparer les mesures aux seuils (22 °C / 26 °C) et décider de l’ordre à envoyer." }
      ],
      correctOptionId: "C",
      errorFeedback: "Traiter exécute le programme de décision sans fournir d’énergie de puissance."
    },
    {
      id: "s4_q3",
      prompt: "À quoi sert le capteur de fin de course haute ?",
      options: [
        { id: "A", label: "À augmenter la vitesse du moteur." },
        { id: "B", label: "À détecter l’ouverture maximale pour couper le moteur et éviter la casse." },
        { id: "C", label: "À mesurer l’humidité du sol." }
      ],
      correctOptionId: "B",
      errorFeedback: "Le fin de course renseigne le bloc Traiter sur la position réelle de la lucarne."
    }
  ]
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

// Évaluation stricte par ordre de priorité (T >= 34 && fdcHigh avant T > 26 && fdcHigh)
function evaluateThermostat(T, fdcHigh, fdcLow) {
  if (T >= 34 && fdcHigh === 1) {
    return { relayOrder: "Arrêt moteur (butée haute)", lcdText: "ALERTE CHALEUR — Lucarne ouverte", redLedOn: true };
  }
  if (T > 26 && fdcHigh === 0) {
    return { relayOrder: "Ouvrir lucarne (moteur +)", lcdText: "Ventilation : OUVERTURE", redLedOn: false };
  }
  if (T > 26 && T < 34 && fdcHigh === 1) {
    return { relayOrder: "Arrêt moteur (butée haute)", lcdText: "Lucarne OUVERTE", redLedOn: false };
  }
  if (T < 22 && fdcLow === 0) {
    return { relayOrder: "Fermer lucarne (moteur -)", lcdText: "Ventilation : FERMETURE", redLedOn: false };
  }
  if (T < 22 && fdcLow === 1) {
    return { relayOrder: "Arrêt moteur (butée basse)", lcdText: "Lucarne FERMÉE", redLedOn: false };
  }
  return { relayOrder: "Maintien de l’état (zone neutre)", lcdText: "Température OK", redLedOn: false };
}

let uidSeq = 0;

function createDefaultState() {
  return {
    fnOptions: shuffle(DATA.zoneABlocks.map((b) => b.fn)),
    compOptions: shuffle(DATA.zoneABlocks.map((b) => b.components)),
    inOptions: shuffle(DATA.zoneABlocks.map((b) => b.inputFlow)),
    outOptions: shuffle(DATA.zoneABlocks.map((b) => b.outputFlow)),
    zoneASelections: [
      { fn: "", components: "", inputFlow: "", outputFlow: "" },
      { fn: "", components: "", inputFlow: "", outputFlow: "" },
      { fn: "", components: "", inputFlow: "", outputFlow: "" }
    ],
    zoneADone: false,
    sim: { T: 22, fdcHigh: 0, fdcLow: 1 },
    scenariosReached: { sc_open: false, sc_stop_high: false, sc_heat_alert: false },
    activityDone: false,
    qcmAnswers: { s4_q1: "", s4_q2: "", s4_q3: "" },
    unlocked: false
  };
}

function mount(container, hooks = {}) {
  const uid = `serre_s4_${++uidSeq}`;
  let state = hooks.state ? { ...createDefaultState(), ...hooks.state } : createDefaultState();
  let zoneAMsg = null;
  let qcmResult = null;
  let destroyed = false;

  const notify = () => {
    if (typeof hooks.onStateChange === "function") {
      hooks.onStateChange(structuredClone(state));
    }
  };

  function checkScenarios() {
    const { T, fdcHigh } = state.sim;
    if (T > 26 && fdcHigh === 0) state.scenariosReached.sc_open = true;
    if (T > 26 && fdcHigh === 1) state.scenariosReached.sc_stop_high = true;
    if (T >= 34 && fdcHigh === 1) state.scenariosReached.sc_heat_alert = true;

    const allSimDone = state.zoneADone
      && state.scenariosReached.sc_open
      && state.scenariosReached.sc_stop_high
      && state.scenariosReached.sc_heat_alert;

    if (allSimDone && !state.activityDone) {
      state.activityDone = true;
      if (typeof hooks.onActivityComplete === "function") {
        hooks.onActivityComplete({ stepId: DATA.id, number: DATA.number });
      }
    }
  }

  function validateZoneA() {
    const missing = state.zoneASelections.some((s) => !s.fn || !s.components || !s.inputFlow || !s.outputFlow);
    const exact = DATA.zoneABlocks.every((exp, i) => {
      const sel = state.zoneASelections[i];
      return sel.fn === exp.fn
        && sel.components === exp.components
        && sel.inputFlow === exp.inputFlow
        && sel.outputFlow === exp.outputFlow;
    });

    if (missing) {
      zoneAMsg = { type: "error", text: "✗ Complète la fonction, les constituants et les flux d’entrée/sortie pour les 3 blocs." };
    } else if (!exact) {
      zoneAMsg = { type: "error", text: "✗ Un ou plusieurs éléments ne correspondent pas au bon bloc (ordre : ACQUÉRIR → TRAITER → COMMUNIQUER)." };
    } else {
      state.zoneADone = true;
      zoneAMsg = { type: "success", text: "✓ Zone A validée ! Le simulateur thermique (Zone B) est maintenant débloqué." };
      checkScenarios();
    }
    notify();
    render();
  }

  function validateQcm() {
    let score = 0;
    const details = DATA.padlockQcm.map((q) => {
      const ok = state.qcmAnswers[q.id] === q.correctOptionId;
      if (ok) score++;
      return { id: q.id, ok, feedback: ok ? "Bonne réponse." : q.errorFeedback };
    });
    qcmResult = { score, total: DATA.padlockQcm.length, details };
    if (score === DATA.padlockQcm.length) {
      state.unlocked = true;
      notify();
      if (typeof hooks.onUnlock === "function") {
        hooks.onUnlock({ stepId: DATA.id, number: DATA.number, score });
      }
    } else {
      notify();
    }
    render();
  }

  function buildFrontierSvg() {
    const s = state.zoneASelections;
    const short = (t, max = 20) => (!t ? "—" : t.length > max ? `${t.slice(0, max - 1)}…` : t);
    return `
      <svg viewBox="0 0 760 220" role="img" aria-label="Schéma bloc de la chaîne d’information reliée à la chaîne d’énergie"
           style="width:100%;max-width:780px;height:auto;display:block;margin:0 auto;background:#ffffff;border:1px solid #cbd5e1;border-radius:10px;">
        <text x="16" y="22" font-size="11" font-weight="700" fill="#1d4ed8">CHAÎNE D’INFORMATION</text>
        ${s.map((blk, i) => {
          const x = 35 + i * 245;
          return `
            <rect x="${x}" y="34" width="195" height="68" rx="8" fill="${state.zoneADone ? "#eff6ff" : "#f8fafc"}" stroke="${state.zoneADone ? "#1d4ed8" : "#334155"}" stroke-width="2" />
            <text x="${x + 97}" y="58" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">${esc(blk.fn || `BLOC ${i + 1}`)}</text>
            <text x="${x + 97}" y="80" text-anchor="middle" font-size="9.5" fill="#475569">${esc(short(blk.components, 28))}</text>
            ${i < 2 ? `<line x1="${x + 195}" y1="68" x2="${x + 242}" y2="68" stroke="#334155" stroke-width="2.5" />
                       <polygon points="${x + 236},62 ${x + 244},68 ${x + 236},74" fill="#334155" />` : ""}`;
        }).join("")}
        <!-- Frontière Info / Énergie -->
        <line x1="16" y1="126" x2="744" y2="126" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="6 4" />
        <line x1="622" y1="102" x2="622" y2="152" stroke="#1d4ed8" stroke-width="2.5" />
        <polygon points="616,146 622,154 628,146" fill="#1d4ed8" />
        <text x="632" y="140" font-size="10.5" font-weight="700" fill="#1d4ed8">Ordre</text>
        <text x="16" y="148" font-size="11" font-weight="700" fill="#15803d">CHAÎNE D’ÉNERGIE (rappel)</text>
        <rect x="525" y="156" width="195" height="46" rx="8" fill="#f0fdf4" stroke="#15803d" stroke-width="2" />
        <text x="622" y="177" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">DISTRIBUER</text>
        <text x="622" y="193" text-anchor="middle" font-size="9.5" fill="#334155">Double relais de puissance</text>
      </svg>`;
  }

  function buildGreenhouseSvg(out) {
    const { T, fdcHigh, fdcLow } = state.sim;
    const angle = fdcHigh === 1 ? -34 : fdcLow === 1 ? 0 : -17;
    return `
      <svg viewBox="0 0 360 190" role="img" aria-label="Vue en coupe de la serre : température ${T} °C, LED ${out.redLedOn ? "allumée" : "éteinte"}"
           style="width:100%;max-width:380px;height:auto;display:block;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;">
        <rect x="50" y="90" width="220" height="82" fill="#ecfdf5" stroke="#0f172a" stroke-width="2" />
        <line x1="40" y1="90" x2="155" y2="38" stroke="#0f172a" stroke-width="3" />
        <line x1="155" y1="38" x2="280" y2="90" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="4 3" />
        <!-- Lucarne mobile -->
        <line x1="155" y1="38" x2="275" y2="88" stroke="#0f172a" stroke-width="4" stroke-linecap="round"
              transform="rotate(${angle} 155 38)" />
        <!-- Pastilles fin de course -->
        <circle cx="242" cy="30" r="9" fill="${fdcHigh ? "#15803d" : "#e2e8f0"}" stroke="#0f172a" stroke-width="1.5" />
        <text x="256" y="34" font-size="10.5" font-weight="600" fill="#0f172a">FDC haute = ${fdcHigh}</text>
        <circle cx="272" cy="88" r="9" fill="${fdcLow ? "#15803d" : "#e2e8f0"}" stroke="#0f172a" stroke-width="1.5" />
        <text x="285" y="92" font-size="10.5" font-weight="600" fill="#0f172a">FDC basse = ${fdcLow}</text>
        <!-- LED alerte -->
        <circle cx="88" cy="128" r="14" fill="${out.redLedOn ? "#dc2626" : "#e2e8f0"}" stroke="#0f172a" stroke-width="2" />
        <text x="110" y="125" font-size="10.5" font-weight="700" fill="${out.redLedOn ? "#b91c1c" : "#334155"}">LED alerte</text>
        <text x="110" y="140" font-size="10" fill="#334155">${out.redLedOn ? "ALLUMÉE" : "ÉTEINTE"}</text>
        <!-- Température -->
        <text x="160" y="162" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">T° = ${T} °C</text>
      </svg>`;
  }

  function render() {
    if (destroyed) return;
    const out = evaluateThermostat(state.sim.T, state.sim.fdcHigh, state.sim.fdcLow);
    const showNeutralHint = state.zoneADone
      && state.sim.T >= 22 && state.sim.T <= 26
      && !state.scenariosReached.sc_open;

    const zoneAHtml = state.zoneASelections.map((sel, i) => `
      <fieldset class="serre-fieldset">
        <legend>Bloc ${i + 1}</legend>
        <label class="serre-field"><span>Fonction générique</span>
          <select data-z="fn" data-i="${i}">
            <option value="">— Choisir —</option>
            ${state.fnOptions.map((o) => `<option value="${esc(o)}" ${sel.fn === o ? "selected" : ""}>${esc(o)}</option>`).join("")}
          </select>
        </label>
        <label class="serre-field"><span>Constituants</span>
          <select data-z="components" data-i="${i}">
            <option value="">— Choisir —</option>
            ${state.compOptions.map((o) => `<option value="${esc(o)}" ${sel.components === o ? "selected" : ""}>${esc(o)}</option>`).join("")}
          </select>
        </label>
        <label class="serre-field"><span>Flux d’entrée</span>
          <select data-z="inputFlow" data-i="${i}">
            <option value="">— Choisir —</option>
            ${state.inOptions.map((o) => `<option value="${esc(o)}" ${sel.inputFlow === o ? "selected" : ""}>${esc(o)}</option>`).join("")}
          </select>
        </label>
        <label class="serre-field"><span>Flux de sortie</span>
          <select data-z="outputFlow" data-i="${i}">
            <option value="">— Choisir —</option>
            ${state.outOptions.map((o) => `<option value="${esc(o)}" ${sel.outputFlow === o ? "selected" : ""}>${esc(o)}</option>`).join("")}
          </select>
        </label>
      </fieldset>`).join("");

    const simHtml = state.zoneADone ? `
      <section class="serre-zone" aria-labelledby="${uid}_sim_title">
        <h3 id="${uid}_sim_title">Zone B — Simulateur de régulation thermique (hystérésis)</h3>
        <p>Constantes : ouverture &gt; <strong>26 °C</strong> · fermeture &lt; <strong>22 °C</strong> · alerte chaleur ≥ <strong>34 °C</strong>.</p>
        <div class="serre-sim-layout">
          <div class="serre-sim-controls">
            <label for="${uid}_temp">Température intérieure : <strong id="${uid}_temp_val">${state.sim.T} °C</strong></label>
            <input id="${uid}_temp" type="range" min="10" max="38" step="1" value="${state.sim.T}" />

            <label class="serre-check">
              <input id="${uid}_fdc_high" type="checkbox" ${state.sim.fdcHigh === 1 ? "checked" : ""} />
              <span>Fin de course haute (lucarne ouverte) : ${state.sim.fdcHigh}</span>
            </label>
            <label class="serre-check">
              <input id="${uid}_fdc_low" type="checkbox" ${state.sim.fdcLow === 1 ? "checked" : ""} />
              <span>Fin de course basse (lucarne fermée) : ${state.sim.fdcLow}</span>
            </label>
            <p class="serre-hint">Contrainte physique : les deux fins de course ne peuvent jamais être actifs (1) simultanément.</p>

            <div class="serre-readout" role="status" aria-live="polite">
              <p><strong>Ordre envoyé au relais :</strong> ${esc(out.relayOrder)}</p>
              <p><strong>Écran LCD :</strong> <code>${esc(out.lcdText)}</code></p>
              <p><strong>LED alerte rouge :</strong> ${out.redLedOn ? "ALLUMÉE" : "ÉTEINTE"}</p>
            </div>
            ${showNeutralHint ? `<p class="serre-msg serre-msg-info">${esc(DATA.feedback.hintNeutralZone)}</p>` : ""}
          </div>
          <div>${buildGreenhouseSvg(out)}</div>
        </div>

        <fieldset class="serre-fieldset">
          <legend>3 scénarios de test à atteindre</legend>
          <ul>
            ${DATA.scenarios.map((sc) => {
              const ok = state.scenariosReached[sc.id];
              return `<li><strong>${ok ? "✓ Atteint" : "○ À faire"} :</strong> ${esc(sc.label)}</li>`;
            }).join("")}
          </ul>
        </fieldset>
        ${state.activityDone ? `<p class="serre-msg serre-msg-success" role="status">✓ ${esc(DATA.feedback.success)}</p>` : ""}
      </section>` : `
      <p class="serre-locked-info">🔒 Valide la Zone A (les 3 blocs de la chaîne d’information) pour débloquer le simulateur thermique.</p>`;

    const qcmHtml = state.activityDone ? `
      <section class="serre-padlock" aria-labelledby="${uid}_qcm_title">
        <h3 id="${uid}_qcm_title">Cadenas de l’étape 4 — QCM (3/3 requis)</h3>
        ${DATA.padlockQcm.map((q, i) => {
          const res = qcmResult?.details.find((d) => d.id === q.id);
          return `
            <fieldset class="serre-fieldset">
              <legend>${i + 1}. ${esc(q.prompt)}</legend>
              ${q.options.map((opt) => `
                <label class="serre-radio">
                  <input type="radio" name="${uid}_${q.id}" value="${esc(opt.id)}" ${state.qcmAnswers[q.id] === opt.id ? "checked" : ""} />
                  <span><strong>${esc(opt.id)}.</strong> ${esc(opt.label)}</span>
                </label>`).join("")}
              ${res ? `<p class="serre-msg serre-msg-${res.ok ? "success" : "error"}">${res.ok ? "✓" : "✗"} ${esc(res.feedback)}</p>` : ""}
            </fieldset>`;
        }).join("")}
        <button type="button" class="serre-btn-primary" data-action="check-qcm">Valider le cadenas 4</button>
        ${qcmResult ? `<p class="serre-msg serre-msg-${state.unlocked ? "success" : "error"}" role="status">
          Score : ${qcmResult.score} / ${qcmResult.total}. ${state.unlocked ? "Cadenas 4 ouvert : l’étape 5 est débloquée !" : "Corrige les réponses signalées."}
        </p>` : ""}
      </section>` : `
      <p class="serre-locked-info">🔒 Le QCM cadenas s’ouvrira après validation de la Zone A et des 3 scénarios du simulateur.</p>`;

    container.innerHTML = `
      <section class="serre-step" data-step-id="${esc(DATA.id)}">
        <header class="serre-step-header">
          <p class="serre-badge">Étape ${DATA.number} / 6 · ${esc(DATA.competency)} · ~12 min</p>
          <h2>${esc(DATA.title)}</h2>
          <details class="serre-memo">
            <summary>Mémo : chaîne d’information et hystérésis</summary>
            <ul>${DATA.memo.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
          </details>
        </header>

        <section class="serre-zone">
          <h3>Zone A — Assembler les 3 blocs</h3>
          ${buildFrontierSvg()}
          <div class="serre-grid-3">${zoneAHtml}</div>
          <button type="button" class="serre-btn-primary" data-action="check-zone-a">Vérifier la chaîne d’information</button>
          <div aria-live="polite">
            ${zoneAMsg ? `<p class="serre-msg serre-msg-${zoneAMsg.type}" role="status">${esc(zoneAMsg.text)}</p>` : ""}
          </div>
        </section>

        ${simHtml}
        ${qcmHtml}
      </section>
    `;

    bindEvents();
  }

  function bindEvents() {
    container.querySelectorAll("select[data-z]").forEach((selEl) => {
      selEl.addEventListener("change", () => {
        state.zoneASelections[Number(selEl.dataset.i)][selEl.dataset.z] = selEl.value;
        notify();
        render();
      });
    });

    container.querySelector('[data-action="check-zone-a"]')?.addEventListener("click", validateZoneA);

    container.querySelector(`#${uid}_temp`)?.addEventListener("input", (e) => {
      state.sim.T = Number(e.target.value);
      checkScenarios();
      notify();
      render();
    });

    container.querySelector(`#${uid}_fdc_high`)?.addEventListener("change", (e) => {
      state.sim.fdcHigh = e.target.checked ? 1 : 0;
      if (state.sim.fdcHigh === 1) state.sim.fdcLow = 0; // exclusion mutuelle
      checkScenarios();
      notify();
      render();
    });

    container.querySelector(`#${uid}_fdc_low`)?.addEventListener("change", (e) => {
      state.sim.fdcLow = e.target.checked ? 1 : 0;
      if (state.sim.fdcLow === 1) state.sim.fdcHigh = 0; // exclusion mutuelle
      checkScenarios();
      notify();
      render();
    });

    DATA.padlockQcm.forEach((q) => {
      container.querySelectorAll(`input[name="${uid}_${q.id}"]`).forEach((radio) => {
        radio.addEventListener("change", () => {
          state.qcmAnswers[q.id] = radio.value;
          notify();
        });
      });
    });

    container.querySelector('[data-action="check-qcm"]')?.addEventListener("click", validateQcm);
  }

  render();

  return {
    getState: () => structuredClone(state),
    reset: () => {
      state = createDefaultState();
      zoneAMsg = null;
      qcmResult = null;
      notify();
      render();
    },
    destroy: () => {
      destroyed = true;
      container.innerHTML = "";
    }
  };
}

window.Etape4Serre = {
  id: DATA.id,
  number: DATA.number,
  title: DATA.title,
  competency: DATA.competency,
  padlockType: DATA.padlockType,
  mount
};
})();