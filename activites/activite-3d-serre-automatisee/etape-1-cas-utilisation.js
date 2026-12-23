// missions/serre-automatisee-3e/etape-1-cas-utilisation.js
// Compétence OST 2.1.3a — Diagramme de cas d'utilisation simple + mini-audit UX
// Cadenas : QCM de 3 questions (3/3 requis) débloqué après validation de la manipulation.

(() => {
const DATA = {
  id: "step_1_ux_use_case",
  number: 1,
  title: "Cartographier l’expérience utilisateur",
  competency: "OST 2.1.3a",
  padlockType: "qcm_after_activity",
  memo: [
    "Un acteur est une personne (ou un système externe) qui interagit avec l’objet technique ; il se place à l’extérieur du cadre système.",
    "Un cas d’utilisation (ellipse) décrit un service rendu par le système à un acteur ; il se place à l’intérieur du cadre.",
    "Un composant interne (capteur, moteur, batterie) n’est pas un acteur externe.",
    "L’expérience utilisateur regroupe la lisibilité des informations, l’accessibilité physique, la sécurité et la simplicité d’usage."
  ],
  needsBrief: [
    {
      actorLabel: "Élève du club",
      need: "Doit pouvoir consulter les mesures (T°, humidité), ouvrir manuellement la lucarne pour jardiner et remplir le réservoir d’eau."
    },
    {
      actorLabel: "Professeur référent",
      need: "Consulte les mesures et règle les seuils de consigne (accès réservé pour éviter les erreurs de manipulation)."
    },
    {
      actorLabel: "Agent d’entretien",
      need: "Vérifie l’alimentation et les pièces détachées, et peut remplir le réservoir pendant les vacances."
    }
  ],
  bank: [
    { id: "act_eleve", label: "Élève du club", short: ["Élève", "du club"], expectedZone: "external_actor" },
    { id: "act_prof", label: "Professeur référent", short: ["Professeur", "référent"], expectedZone: "external_actor" },
    { id: "act_agent", label: "Agent d’entretien", short: ["Agent", "d’entretien"], expectedZone: "external_actor" },
    { id: "dis_sonde", label: "Sonde de température", short: ["Sonde de", "température"], expectedZone: "excluded_distractor" },
    { id: "uc_mesures", label: "Consulter les mesures (T°, humidité)", short: ["Consulter les mesures", "(T°, humidité)"], expectedZone: "internal_use_case" },
    { id: "uc_seuils", label: "Régler les seuils de consigne", short: ["Régler les seuils", "de consigne"], expectedZone: "internal_use_case" },
    { id: "uc_ouverture", label: "Déclencher une ouverture manuelle", short: ["Déclencher une", "ouverture manuelle"], expectedZone: "internal_use_case" },
    { id: "uc_reservoir", label: "Remplir le réservoir d’eau", short: ["Remplir le", "réservoir d’eau"], expectedZone: "internal_use_case" },
    { id: "uc_alim", label: "Vérifier l’alimentation et les pièces", short: ["Vérifier l’alimentation", "et les pièces"], expectedZone: "internal_use_case" }
  ],
  expectedAssociations: [
    ["act_eleve", "uc_mesures"],
    ["act_eleve", "uc_ouverture"],
    ["act_eleve", "uc_reservoir"],
    ["act_prof", "uc_mesures"],
    ["act_prof", "uc_seuils"],
    ["act_agent", "uc_alim"],
    ["act_agent", "uc_reservoir"]
  ],
  uxAudit: [
    {
      id: "ux_1",
      observation: "Quand le réservoir est vide, l’écran affiche ERR_04 sans explication.",
      options: [
        { id: "A", label: "Réduire la taille du texte." },
        { id: "B", label: "Remplacer le code par : « Réservoir vide — pompe arrêtée »." },
        { id: "C", label: "Masquer l’écran pour économiser la batterie." }
      ],
      correctOptionId: "B"
    },
    {
      id: "ux_2",
      observation: "La trappe du réservoir se trouve à 1,90 m de hauteur derrière le panneau solaire.",
      options: [
        { id: "A", label: "Abaisser la trappe à hauteur accessible (1,10 m) sur le côté." },
        { id: "B", label: "Fournir une notice plus longue." },
        { id: "C", label: "Repeindre la trappe en bleu vif." }
      ],
      correctOptionId: "A"
    },
    {
      id: "ux_3",
      observation: "Un élève peut modifier par erreur le seuil d’ouverture à 5 °C.",
      options: [
        { id: "A", label: "Supprimer le réglage des seuils." },
        { id: "B", label: "Retirer l’écran LCD." },
        { id: "C", label: "Protéger le réglage des seuils par un accès réservé au professeur." }
      ],
      correctOptionId: "C"
    }
  ],
  feedback: {
    success: "Diagramme complet et audit utilisateur validé ! Tu distingues clairement les acteurs externes des composants internes. Le QCM cadenas est débloqué.",
    hintDistractor: "Attention : la sonde de température fait partie intégrante de la serre. Un acteur est toujours extérieur au système.",
    hintAssociations: "Relis le cahier de besoins : il y a exactement 7 liens au total (3 pour l’élève, 2 pour le professeur, 2 pour l’agent)."
  },
  padlockQcm: [
    {
      id: "s1_q1",
      prompt: "Pourquoi la sonde de température ne figure-t-elle pas parmi les acteurs ?",
      options: [
        { id: "A", label: "Elle ne mesure que la température de nuit." },
        { id: "B", label: "C’est un composant interne à la serre, pas un utilisateur ou système externe." },
        { id: "C", label: "Elle n’est pas alimentée en électricité." }
      ],
      correctOptionId: "B",
      errorFeedback: "Un acteur est toujours placé hors de la frontière du système."
    },
    {
      id: "s1_q2",
      prompt: "À quoi sert le rectangle intitulé « Serre automatisée » ?",
      options: [
        { id: "A", label: "À indiquer le prix de l’objet." },
        { id: "B", label: "À lister les outils nécessaires au montage." },
        { id: "C", label: "À délimiter la frontière entre le système étudié et les acteurs extérieurs." }
      ],
      correctOptionId: "C",
      errorFeedback: "Tout service rendu se trouve dans ce cadre ; tout acteur reste à l’extérieur."
    },
    {
      id: "s1_q3",
      prompt: "Quelle modification améliore directement l’expérience utilisateur face à une panne d’eau ?",
      options: [
        { id: "A", label: "Remplacer le code ERR_04 par un message compréhensible indiquant la cause." },
        { id: "B", label: "Remplacer la pompe par une pompe plus bruyante." },
        { id: "C", label: "Supprimer le capteur de niveau d’eau." }
      ],
      correctOptionId: "A",
      errorFeedback: "Une bonne expérience utilisateur passe par une information claire et exploitable immédiatement."
    }
  ]
};

const ACTOR_SLOTS = [
  { id: "A1", label: "Acteur A1 (extérieur gauche haut)", x: 95, y: 145, side: "left" },
  { id: "A2", label: "Acteur A2 (extérieur gauche bas)", x: 95, y: 345, side: "left" },
  { id: "A3", label: "Acteur A3 (extérieur droite)", x: 705, y: 245, side: "right" }
];

const UC_SLOTS = [
  { id: "U1", label: "Cas d’utilisation 1", cx: 400, cy: 110 },
  { id: "U2", label: "Cas d’utilisation 2", cx: 400, cy: 178 },
  { id: "U3", label: "Cas d’utilisation 3", cx: 400, cy: 246 },
  { id: "U4", label: "Cas d’utilisation 4", cx: 400, cy: 314 },
  { id: "U5", label: "Cas d’utilisation 5", cx: 400, cy: 382 }
];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const itemById = (id) => DATA.bank.find((it) => it.id === id) || null;
const pairKey = (a, b) => `${a}__${b}`;

let uidSeq = 0;

function createDefaultState() {
  return {
    bankOrder: shuffle(DATA.bank.map((b) => b.id)),
    actors: { A1: null, A2: null, A3: null },
    useCases: { U1: null, U2: null, U3: null, U4: null, U5: null },
    excluded: [],
    associations: [], // tableau de clés "actorId__ucId"
    uxAnswers: { ux_1: "", ux_2: "", ux_3: "" },
    activityDone: false,
    qcmAnswers: { s1_q1: "", s1_q2: "", s1_q3: "" },
    unlocked: false
  };
}

function mount(container, hooks = {}) {
  const uid = `serre_s1_${++uidSeq}`;
  let state = hooks.state ? { ...createDefaultState(), ...hooks.state } : createDefaultState();
  let mode = "place"; // "place" | "link"
  let selectedBankId = null;
  let linkPendingActorId = null;
  let activityMessages = [];
  let qcmResult = null;
  let destroyed = false;

  const notify = () => {
    if (typeof hooks.onStateChange === "function") {
      hooks.onStateChange(structuredClone(state));
    }
  };

  function findPlacement(itemId) {
    for (const s of ACTOR_SLOTS) if (state.actors[s.id] === itemId) return { zone: "actor", slotId: s.id };
    for (const s of UC_SLOTS) if (state.useCases[s.id] === itemId) return { zone: "uc", slotId: s.id };
    if (state.excluded.includes(itemId)) return { zone: "excluded", slotId: null };
    return null;
  }

  function removeItemFromEverywhere(itemId) {
    for (const s of ACTOR_SLOTS) {
      if (state.actors[s.id] === itemId) {
        state.actors[s.id] = null;
        state.associations = state.associations.filter((k) => !k.startsWith(`${itemId}__`));
      }
    }
    for (const s of UC_SLOTS) {
      if (state.useCases[s.id] === itemId) {
        state.useCases[s.id] = null;
        state.associations = state.associations.filter((k) => !k.endsWith(`__${itemId}`));
      }
    }
    state.excluded = state.excluded.filter((id) => id !== itemId);
    if (linkPendingActorId === itemId) linkPendingActorId = null;
  }

  function placeItem(zone, slotId, itemId) {
    if (!itemId) return;
    removeItemFromEverywhere(itemId);
    if (zone === "actor") {
      if (state.actors[slotId]) removeItemFromEverywhere(state.actors[slotId]);
      state.actors[slotId] = itemId;
    } else if (zone === "uc") {
      if (state.useCases[slotId]) removeItemFromEverywhere(state.useCases[slotId]);
      state.useCases[slotId] = itemId;
    } else if (zone === "excluded") {
      state.excluded.push(itemId);
    }
    selectedBankId = null;
    notify();
    render();
  }

  function toggleAssociation(actorId, ucId) {
    const key = pairKey(actorId, ucId);
    if (state.associations.includes(key)) {
      state.associations = state.associations.filter((k) => k !== key);
    } else {
      state.associations.push(key);
    }
    notify();
    render();
  }

  function validateActivity() {
    const msgs = [];
    const expectedActors = new Set(["act_eleve", "act_prof", "act_agent"]);
    const expectedUcs = new Set(["uc_mesures", "uc_seuils", "uc_ouverture", "uc_reservoir", "uc_alim"]);
    const placedActors = Object.values(state.actors).filter(Boolean);
    const placedUcs = Object.values(state.useCases).filter(Boolean);

    const distractorInDiagram = placedActors.includes("dis_sonde") || placedUcs.includes("dis_sonde");
    if (distractorInDiagram) {
      msgs.push({ type: "error", text: `✗ ${DATA.feedback.hintDistractor}` });
    }

    const actorsOk = placedActors.length === 3 && placedActors.every((id) => expectedActors.has(id));
    if (!actorsOk && !distractorInDiagram) {
      msgs.push({ type: "error", text: "✗ Place les 3 acteurs humains valides à l’extérieur du cadre « Serre automatisée »." });
    }

    const ucsOk = placedUcs.length === 5 && placedUcs.every((id) => expectedUcs.has(id));
    if (!ucsOk) {
      msgs.push({ type: "error", text: "✗ Place les 5 cas d’utilisation (services rendus) à l’intérieur du cadre système." });
    }

    const expectedKeys = new Set(DATA.expectedAssociations.map(([a, u]) => pairKey(a, u)));
    const actualKeys = new Set(state.associations);
    const assocOk = actualKeys.size === expectedKeys.size && [...expectedKeys].every((k) => actualKeys.has(k));
    if (!assocOk) {
      msgs.push({ type: "error", text: `✗ Associations incorrectes (${actualKeys.size} tracée(s)). ${DATA.feedback.hintAssociations}` });
    }

    const uxOk = DATA.uxAudit.every((q) => state.uxAnswers[q.id] === q.correctOptionId);
    if (!uxOk) {
      msgs.push({ type: "error", text: "✗ Vérifie tes 3 choix d’amélioration dans le mini-audit UX (lisibilité, accessibilité, sécurité)." });
    }

    if (actorsOk && ucsOk && !distractorInDiagram && assocOk && uxOk) {
      state.activityDone = true;
      msgs.push({ type: "success", text: `✓ ${DATA.feedback.success}` });
      notify();
      if (typeof hooks.onActivityComplete === "function") {
        hooks.onActivityComplete({ stepId: DATA.id, number: DATA.number });
      }
    } else {
      notify();
    }
    activityMessages = msgs;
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

  function buildSvgDiagram() {
    const actorCoords = {};
    for (const s of ACTOR_SLOTS) if (state.actors[s.id]) actorCoords[state.actors[s.id]] = s;
    const ucCoords = {};
    for (const s of UC_SLOTS) if (state.useCases[s.id]) ucCoords[state.useCases[s.id]] = s;

    const linesSvg = state.associations
      .map((k) => {
        const [aId, uId] = k.split("__");
        const a = actorCoords[aId];
        const u = ucCoords[uId];
        if (!a || !u) return "";
        const x1 = a.side === "left" ? a.x + 36 : a.x - 36;
        const y1 = a.y;
        const x2 = a.side === "left" ? u.cx - 150 : u.cx + 150;
        const y2 = u.cy;
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1f2937" stroke-width="2.5" />`;
      })
      .join("");

    const actorsSvg = ACTOR_SLOTS.map((s) => {
      const itemId = state.actors[s.id];
      const item = itemId ? itemById(itemId) : null;
      const isSelected = mode === "link" && itemId && linkPendingActorId === itemId;
      const label = item
        ? `${s.id} : ${item.label}. ${mode === "link" ? "Activer pour relier à un cas d’utilisation." : "Cliquer pour remplacer ou retirer."}`
        : `${s.label} (vide). ${selectedBankId ? "Cliquer pour y placer l’étiquette sélectionnée." : "Sélectionne d’abord une étiquette."}`;
      return `
        <g class="serre-svg-slot ${isSelected ? "is-selected" : ""}" data-svg-zone="actor" data-slot-id="${s.id}"
           role="button" tabindex="0" aria-label="${esc(label)}" aria-pressed="${isSelected ? "true" : "false"}" style="cursor:pointer">
          <rect x="${s.x - 52}" y="${s.y - 54}" width="104" height="108" rx="10"
                fill="${isSelected ? "#dbeafe" : item ? "#f0fdf4" : "#f8fafc"}"
                stroke="${isSelected ? "#1d4ed8" : item ? "#15803d" : "#94a3b8"}"
                stroke-width="${isSelected ? "3" : "2"}" stroke-dasharray="${item ? "" : "6 4"}" />
          <circle cx="${s.x}" cy="${s.y - 30}" r="10" fill="none" stroke="#1e293b" stroke-width="2.5" />
          <line x1="${s.x}" y1="${s.y - 20}" x2="${s.x}" y2="${s.y + 4}" stroke="#1e293b" stroke-width="2.5" />
          <line x1="${s.x - 16}" y1="${s.y - 12}" x2="${s.x + 16}" y2="${s.y - 12}" stroke="#1e293b" stroke-width="2.5" />
          <line x1="${s.x}" y1="${s.y + 4}" x2="${s.x - 12}" y2="${s.y + 20}" stroke="#1e293b" stroke-width="2.5" />
          <line x1="${s.x}" y1="${s.y + 4}" x2="${s.x + 12}" y2="${s.y + 20}" stroke="#1e293b" stroke-width="2.5" />
          ${item
            ? `<text x="${s.x}" y="${s.y + 34}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0f172a">
                 <tspan x="${s.x}" dy="0">${esc(item.short[0])}</tspan>
                 <tspan x="${s.x}" dy="13">${esc(item.short[1] || "")}</tspan>
               </text>`
            : `<text x="${s.x}" y="${s.y + 40}" text-anchor="middle" font-size="11" fill="#475569">${esc(s.id)} (vide)</text>`}
        </g>`;
    }).join("");

    const ucsSvg = UC_SLOTS.map((s) => {
      const itemId = state.useCases[s.id];
      const item = itemId ? itemById(itemId) : null;
      const aria = item
        ? `${s.id} : ${item.label}. ${mode === "link" && linkPendingActorId ? "Cliquer pour tracer ou supprimer le lien." : "Cliquer pour remplacer ou retirer."}`
        : `${s.label} (vide). ${selectedBankId ? "Cliquer pour y placer l’étiquette sélectionnée." : "Sélectionne d’abord une étiquette."}`;
      return `
        <g class="serre-svg-slot" data-svg-zone="uc" data-slot-id="${s.id}"
           role="button" tabindex="0" aria-label="${esc(aria)}" style="cursor:pointer">
          <ellipse cx="${s.cx}" cy="${s.cy}" rx="150" ry="27"
                   fill="${item ? "#eff6ff" : "#ffffff"}"
                   stroke="${item ? "#1d4ed8" : "#94a3b8"}"
                   stroke-width="2" stroke-dasharray="${item ? "" : "6 4"}" />
          ${item
            ? `<text x="${s.cx}" y="${s.cy - 3}" text-anchor="middle" font-size="12" font-weight="600" fill="#0f172a">
                 <tspan x="${s.cx}" dy="0">${esc(item.short[0])}</tspan>
                 <tspan x="${s.cx}" dy="14">${esc(item.short[1] || "")}</tspan>
               </text>`
            : `<text x="${s.cx}" y="${s.cy + 4}" text-anchor="middle" font-size="12" fill="#475569">${esc(s.id)} — ellipse vide</text>`}
        </g>`;
    }).join("");

    return `
      <svg viewBox="0 0 800 450" role="img" aria-label="Diagramme de cas d’utilisation de la serre automatisée"
           style="width:100%;max-width:820px;height:auto;display:block;margin:0 auto;background:#ffffff;border:1px solid #cbd5e1;border-radius:10px;">
        <rect x="210" y="24" width="380" height="404" rx="12" fill="#f8fafc" stroke="#0f172a" stroke-width="2.5" />
        <text x="400" y="54" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">Serre automatisée</text>
        ${linesSvg}
        ${actorsSvg}
        ${ucsSvg}
      </svg>`;
  }

  function render() {
    if (destroyed) return;
    const unplaced = state.bankOrder.filter((id) => !findPlacement(id));

    const assocListHtml = state.associations.length
      ? state.associations.map((k) => {
          const [aId, uId] = k.split("__");
          return `<li>
            <span>${esc(itemById(aId)?.label || aId)} ↔ ${esc(itemById(uId)?.label || uId)}</span>
            <button type="button" data-remove-assoc="${esc(k)}" aria-label="Supprimer le lien ${esc(itemById(aId)?.label || "")} vers ${esc(itemById(uId)?.label || "")}">Supprimer</button>
          </li>`;
        }).join("")
      : `<li>Aucun lien tracé pour l’instant.</li>`;

    const excludedHtml = state.excluded.length
      ? state.excluded.map((id) => `
          <span class="serre-chip is-excluded">${esc(itemById(id)?.label || id)}
            <button type="button" data-unplace="${esc(id)}" aria-label="Remettre ${esc(itemById(id)?.label || id)} dans la banque">×</button>
          </span>`).join("")
      : `<span>Aucun élément écarté.</span>`;

    const bankHtml = unplaced.length
      ? unplaced.map((id) => {
          const item = itemById(id);
          const sel = selectedBankId === id;
          return `<button type="button" class="serre-chip ${sel ? "is-selected" : ""}" data-bank-id="${esc(id)}" aria-pressed="${sel ? "true" : "false"}">${esc(item.label)}</button>`;
        }).join("")
      : `<span>Toutes les étiquettes sont placées.</span>`;

    const uxHtml = DATA.uxAudit.map((item, idx) => `
      <fieldset class="serre-fieldset">
        <legend>Constat ${idx + 1} : « ${esc(item.observation)} »</legend>
        ${item.options.map((opt) => `
          <label class="serre-radio">
            <input type="radio" name="${uid}_${item.id}" value="${esc(opt.id)}" ${state.uxAnswers[item.id] === opt.id ? "checked" : ""} />
            <span><strong>${esc(opt.id)}.</strong> ${esc(opt.label)}</span>
          </label>`).join("")}
      </fieldset>`).join("");

    const msgsHtml = activityMessages.map((m) => `<p class="serre-msg serre-msg-${m.type}" role="status">${esc(m.text)}</p>`).join("");

    const qcmHtml = state.activityDone ? `
      <section class="serre-padlock" aria-labelledby="${uid}_qcm_title">
        <h3 id="${uid}_qcm_title">Cadenas de l’étape 1 — QCM (3/3 requis)</h3>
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
        <button type="button" class="serre-btn-primary" data-action="check-qcm">Valider le cadenas 1</button>
        ${qcmResult ? `<p class="serre-msg serre-msg-${state.unlocked ? "success" : "error"}" role="status">
          Score : ${qcmResult.score} / ${qcmResult.total}. ${state.unlocked ? "Cadenas 1 ouvert : l’étape 2 est débloquée !" : "Corrige les réponses signalées pour ouvrir le cadenas."}
        </p>` : ""}
      </section>` : `
      <p class="serre-locked-info">🔒 Le QCM cadenas se débloquera dès que le diagramme et le mini-audit UX seront validés.</p>`;

    container.innerHTML = `
      <section class="serre-step" data-step-id="${esc(DATA.id)}">
        <header class="serre-step-header">
          <p class="serre-badge">Étape ${DATA.number} / 6 · ${esc(DATA.competency)} · ~12 min</p>
          <h2>${esc(DATA.title)}</h2>
          <details class="serre-memo">
            <summary>Mémo : diagramme de cas d’utilisation et expérience utilisateur</summary>
            <ul>${DATA.memo.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
          </details>
        </header>

        <section class="serre-zone">
          <h3>Zone A — Cahier de besoins</h3>
          <ul>${DATA.needsBrief.map((n) => `<li><strong>${esc(n.actorLabel)} :</strong> ${esc(n.need)}</li>`).join("")}</ul>
        </section>

        <section class="serre-zone">
          <h3>Zone B — Diagramme de cas d’utilisation interactif</h3>
          <div class="serre-mode-bar" role="group" aria-label="Mode d’interaction">
            <button type="button" class="serre-btn ${mode === "place" ? "is-active" : ""}" data-mode="place" aria-pressed="${mode === "place"}">1. Placer les étiquettes</button>
            <button type="button" class="serre-btn ${mode === "link" ? "is-active" : ""}" data-mode="link" aria-pressed="${mode === "link"}">2. Tracer / retirer des liens</button>
            <button type="button" class="serre-btn" data-action="clear-selected-hint">Réinitialiser le mode</button>
          </div>
          <p class="serre-hint" role="status">
            ${mode === "place"
              ? (selectedBankId
                  ? `Étiquette sélectionnée : « ${esc(itemById(selectedBankId)?.label)} ». Active un emplacement dans le schéma (ou la zone « Composant interne exclu »).`
                  : "Clique ou appuie sur Entrée sur une étiquette de la banque, puis active un emplacement (A1–A3 hors cadre, U1–U5 dans le cadre, ou zone exclu). Active un emplacement déjà occupé sans sélection pour remettre son étiquette en banque.")
              : (linkPendingActorId
                  ? `Acteur sélectionné : « ${esc(itemById(linkPendingActorId)?.label)} ». Active maintenant une ellipse (U1–U5) pour tracer ou supprimer le lien.`
                  : "Active un acteur placé (A1–A3), puis une ellipse placée (U1–U5) pour créer ou supprimer une association.")}
          </p>

          <div class="serre-bank" aria-label="Banque d’étiquettes">${bankHtml}</div>
          <div class="serre-excluded-zone">
            <strong>Zone d’exclusion (composant interne, pas un acteur) :</strong>
            <div class="serre-excluded-items">${excludedHtml}</div>
            <button type="button" class="serre-btn" data-action="place-excluded" ${!selectedBankId ? "disabled" : ""}>Écarter l’étiquette sélectionnée</button>
          </div>

          ${buildSvgDiagram()}

          <div class="serre-assoc-list">
            <strong>Associations tracées (${state.associations.length}) :</strong>
            <ul>${assocListHtml}</ul>
          </div>
        </section>

        <section class="serre-zone">
          <h3>Zone C — Mini-audit d’expérience utilisateur (UX)</h3>
          ${uxHtml}
          <button type="button" class="serre-btn-primary" data-action="check-activity">Vérifier mon audit utilisateur</button>
          <div aria-live="polite">${msgsHtml}</div>
        </section>

        ${qcmHtml}
      </section>
    `;

    bindEvents();
  }

  function handleSlotActivate(zone, slotId) {
    if (mode === "place") {
      if (selectedBankId) {
        placeItem(zone, slotId, selectedBankId);
      } else {
        const current = zone === "actor" ? state.actors[slotId] : state.useCases[slotId];
        if (current) {
          removeItemFromEverywhere(current);
          notify();
          render();
        }
      }
      return;
    }

    // Mode "link"
    if (zone === "actor") {
      const aId = state.actors[slotId];
      if (!aId) return;
      linkPendingActorId = linkPendingActorId === aId ? null : aId;
      render();
    } else if (zone === "uc" && linkPendingActorId) {
      const uId = state.useCases[slotId];
      if (!uId) return;
      toggleAssociation(linkPendingActorId, uId);
    }
  }

  function bindEvents() {
    container.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.dataset.mode;
        selectedBankId = null;
        linkPendingActorId = null;
        render();
      });
    });

    container.querySelector('[data-action="clear-selected-hint"]')?.addEventListener("click", () => {
      selectedBankId = null;
      linkPendingActorId = null;
      render();
    });

    container.querySelectorAll("[data-bank-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = "place";
        const id = btn.dataset.bankId;
        selectedBankId = selectedBankId === id ? null : id;
        render();
      });
    });

    container.querySelector('[data-action="place-excluded"]')?.addEventListener("click", () => {
      if (selectedBankId) placeItem("excluded", null, selectedBankId);
    });

    container.querySelectorAll("[data-unplace]").forEach((btn) => {
      btn.addEventListener("click", () => {
        removeItemFromEverywhere(btn.dataset.unplace);
        notify();
        render();
      });
    });

    container.querySelectorAll("[data-remove-assoc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.associations = state.associations.filter((k) => k !== btn.dataset.removeAssoc);
        notify();
        render();
      });
    });

    container.querySelectorAll("[data-svg-zone]").forEach((g) => {
      const trigger = () => handleSlotActivate(g.dataset.svgZone, g.dataset.slotId);
      g.addEventListener("click", trigger);
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          trigger();
        }
      });
    });

    DATA.uxAudit.forEach((item) => {
      container.querySelectorAll(`input[name="${uid}_${item.id}"]`).forEach((radio) => {
        radio.addEventListener("change", () => {
          state.uxAnswers[item.id] = radio.value;
          notify();
        });
      });
    });

    DATA.padlockQcm.forEach((q) => {
      container.querySelectorAll(`input[name="${uid}_${q.id}"]`).forEach((radio) => {
        radio.addEventListener("change", () => {
          state.qcmAnswers[q.id] = radio.value;
          notify();
        });
      });
    });

    container.querySelector('[data-action="check-activity"]')?.addEventListener("click", validateActivity);
    container.querySelector('[data-action="check-qcm"]')?.addEventListener("click", validateQcm);
  }

  render();

  return {
    getState: () => structuredClone(state),
    reset: () => {
      state = createDefaultState();
      activityMessages = [];
      qcmResult = null;
      selectedBankId = null;
      linkPendingActorId = null;
      mode = "place";
      notify();
      render();
    },
    destroy: () => {
      destroyed = true;
      container.innerHTML = "";
    }
  };
}

window.Etape1Serre = {
  id: DATA.id,
  number: DATA.number,
  title: DATA.title,
  competency: DATA.competency,
  padlockType: DATA.padlockType,
  mount
};
})();