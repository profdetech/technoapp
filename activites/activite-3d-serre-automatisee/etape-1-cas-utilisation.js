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
      badge: "Usage quotidien",
      need: "Doit pouvoir consulter les mesures (T°, humidité), ouvrir manuellement la lucarne pour jardiner et remplir le réservoir d’eau."
    },
    {
      actorLabel: "Professeur référent",
      badge: "Pilotage",
      need: "Consulte les mesures et règle les seuils de consigne (accès réservé pour éviter les erreurs de manipulation)."
    },
    {
      actorLabel: "Agent d’entretien",
      badge: "Maintenance",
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
      tag: "Lisibilité",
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
      tag: "Accessibilité",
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
      tag: "Sécurité d’usage",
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
  { id: "A1", label: "Acteur A1 (extérieur gauche haut)", x: 96, y: 150, side: "left" },
  { id: "A2", label: "Acteur A2 (extérieur gauche bas)", x: 96, y: 342, side: "left" },
  { id: "A3", label: "Acteur A3 (extérieur droite)", x: 744, y: 246, side: "right" }
];

const UC_SLOTS = [
  { id: "U1", label: "Cas d’utilisation 1", cx: 420, cy: 112 },
  { id: "U2", label: "Cas d’utilisation 2", cx: 420, cy: 179 },
  { id: "U3", label: "Cas d’utilisation 3", cx: 420, cy: 246 },
  { id: "U4", label: "Cas d’utilisation 4", cx: 420, cy: 313 },
  { id: "U5", label: "Cas d’utilisation 5", cx: 420, cy: 380 }
];

const STYLE_ID = "serre-etape-1-styles";
const STYLES = `
.s1-root {
  --s1-bg: #f8fafc;
  --s1-surface: #ffffff;
  --s1-surface-soft: #f1f5f9;
  --s1-text: #0f172a;
  --s1-muted: #475569;
  --s1-border: #cbd5e1;
  --s1-primary: #0f766e;
  --s1-primary-hover: #115e59;
  --s1-primary-soft: #ecfdf5;
  --s1-accent: #1d4ed8;
  --s1-accent-soft: #eff6ff;
  --s1-ok: #15803d;
  --s1-ok-soft: #f0fdf4;
  --s1-err: #b91c1c;
  --s1-err-soft: #fef2f2;
  --s1-warn: #b45309;
  --s1-warn-soft: #fffbeb;
  --s1-radius: 14px;
  --s1-shadow: 0 2px 10px rgba(15, 23, 42, 0.06);
  font-family: inherit;
  color: var(--s1-text);
  line-height: 1.5;
  max-width: 1080px;
  margin: 0 auto;
}
.s1-root *, .s1-root *::before, .s1-root *::after { box-sizing: border-box; }

.s1-root :focus-visible {
  outline: 3px solid var(--s1-accent);
  outline-offset: 2px;
}

.s1-header {
  background: linear-gradient(135deg, #0f766e 0%, #155e75 100%);
  color: #ffffff;
  border-radius: var(--s1-radius);
  padding: 1.35rem 1.5rem;
  margin-bottom: 1.15rem;
  box-shadow: var(--s1-shadow);
}
.s1-header-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  margin-bottom: 0.45rem;
}
.s1-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 0.25rem 0.7rem;
  border-radius: 999px;
  margin: 0;
}
.s1-status-pill {
  font-size: 0.82rem;
  font-weight: 700;
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.32);
  color: #ffffff;
}
.s1-status-pill.is-unlocked {
  background: #dcfce7;
  color: #14532d;
}
.s1-header h2 {
  margin: 0.2rem 0 0.75rem;
  font-size: clamp(1.3rem, 2.2vw, 1.65rem);
  line-height: 1.25;
  color: #ffffff;
}

.s1-progress {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.55rem;
  margin-top: 0.6rem;
}
.s1-prog-item {
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 10px;
  padding: 0.48rem 0.65rem;
  font-size: 0.82rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
}
.s1-prog-item.is-done {
  background: #ecfdf5;
  color: #14532d;
  border-color: #86efac;
  font-weight: 700;
}
.s1-prog-count {
  font-weight: 700;
  white-space: nowrap;
}

.s1-memo {
  margin-top: 0.9rem;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.26);
  border-radius: 10px;
  padding: 0.55rem 0.85rem;
}
.s1-memo summary {
  cursor: pointer;
  font-weight: 700;
  font-size: 0.92rem;
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.s1-memo summary::after { content: "▾"; font-size: 1rem; }
.s1-memo[open] summary::after { content: "▴"; }
.s1-memo ul {
  margin: 0.65rem 0 0.15rem;
  padding-left: 1.2rem;
  font-size: 0.9rem;
}
.s1-memo li + li { margin-top: 0.3rem; }

.s1-card {
  background: var(--s1-surface);
  border: 1px solid var(--s1-border);
  border-radius: var(--s1-radius);
  padding: 1.25rem 1.35rem;
  margin-bottom: 1.15rem;
  box-shadow: var(--s1-shadow);
}
.s1-card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.85rem;
}
.s1-card h3 {
  margin: 0;
  font-size: 1.12rem;
  color: var(--s1-text);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.s1-step-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.65rem;
  height: 1.65rem;
  border-radius: 8px;
  background: var(--s1-primary-soft);
  color: var(--s1-primary);
  font-weight: 800;
  font-size: 0.9rem;
  border: 1px solid #99f6e4;
}
.s1-subtitle {
  margin: 0;
  font-size: 0.88rem;
  color: var(--s1-muted);
}

.s1-needs-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.8rem;
}
.s1-need-card {
  background: var(--s1-bg);
  border: 1px solid var(--s1-border);
  border-left: 4px solid var(--s1-primary);
  border-radius: 10px;
  padding: 0.85rem 0.95rem;
}
.s1-need-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  margin-bottom: 0.35rem;
}
.s1-need-title {
  font-weight: 700;
  font-size: 0.96rem;
  color: var(--s1-text);
}
.s1-need-badge {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: var(--s1-primary);
  background: var(--s1-primary-soft);
  padding: 0.14rem 0.48rem;
  border-radius: 999px;
}
.s1-need-card p {
  margin: 0;
  font-size: 0.89rem;
  color: var(--s1-muted);
}

.s1-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  background: var(--s1-surface-soft);
  border: 1px solid var(--s1-border);
  border-radius: 12px;
  padding: 0.55rem 0.7rem;
  margin-bottom: 0.75rem;
}
.s1-seg {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.s1-btn {
  appearance: none;
  font: inherit;
  font-size: 0.88rem;
  font-weight: 600;
  padding: 0.5rem 0.9rem;
  border-radius: 9px;
  border: 1.5px solid var(--s1-border);
  background: #ffffff;
  color: var(--s1-text);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
}
.s1-btn:hover:not(:disabled) {
  background: #f8fafc;
  border-color: #94a3b8;
}
.s1-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.s1-btn.is-active {
  background: var(--s1-accent);
  border-color: var(--s1-accent);
  color: #ffffff;
  box-shadow: 0 2px 6px rgba(29, 78, 216, 0.25);
}
.s1-btn-subtle {
  background: transparent;
  border-color: transparent;
  color: var(--s1-muted);
  font-size: 0.84rem;
}
.s1-btn-subtle:hover:not(:disabled) {
  background: #e2e8f0;
  border-color: #cbd5e1;
  color: var(--s1-text);
}
.s1-btn-primary {
  appearance: none;
  font: inherit;
  font-size: 0.96rem;
  font-weight: 700;
  padding: 0.7rem 1.35rem;
  border-radius: 10px;
  border: none;
  background: var(--s1-primary);
  color: #ffffff;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  box-shadow: 0 2px 8px rgba(15, 118, 110, 0.28);
  transition: background-color 0.15s ease, transform 0.1s ease;
}
.s1-btn-primary:hover:not(:disabled) { background: var(--s1-primary-hover); }
.s1-btn-primary:active:not(:disabled) { transform: translateY(1px); }

.s1-guide {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  padding: 0.65rem 0.9rem;
  border-radius: 10px;
  background: var(--s1-accent-soft);
  border: 1px solid #bfdbfe;
  color: #1e3a8a;
  font-size: 0.9rem;
  margin-bottom: 0.9rem;
}
.s1-guide.is-ready-link {
  background: var(--s1-ok-soft);
  border-color: #86efac;
  color: #14532d;
}

.s1-bank-panel {
  border: 1px solid var(--s1-border);
  border-radius: 12px;
  padding: 0.85rem 0.95rem;
  background: var(--s1-bg);
  margin-bottom: 0.9rem;
}
.s1-bank-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.6rem;
  font-size: 0.86rem;
  color: var(--s1-muted);
}
.s1-bank-head strong { color: var(--s1-text); }
.s1-bank {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.s1-chip {
  appearance: none;
  font: inherit;
  font-size: 0.87rem;
  font-weight: 600;
  padding: 0.46rem 0.82rem;
  border-radius: 999px;
  border: 1.5px solid #94a3b8;
  background: #ffffff;
  color: var(--s1-text);
  cursor: grab;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  transition: border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
}
.s1-chip:hover {
  border-color: var(--s1-accent);
  background: var(--s1-accent-soft);
}
.s1-chip.is-selected {
  background: var(--s1-accent);
  border-color: var(--s1-accent);
  color: #ffffff;
  box-shadow: 0 0 0 3px rgba(29, 78, 216, 0.22);
}
.s1-chip-grip {
  opacity: 0.55;
  font-size: 0.82rem;
  letter-spacing: -1px;
}
.s1-chip.is-selected .s1-chip-grip { opacity: 0.9; }

.s1-excluded-bar {
  margin-top: 0.75rem;
  padding: 0.65rem 0.85rem;
  border: 1.5px dashed #cbd5e1;
  border-radius: 10px;
  background: #ffffff;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.s1-excluded-bar.is-drop-ready {
  border-color: var(--s1-warn);
  background: var(--s1-warn-soft);
}
.s1-excluded-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.86rem;
}
.s1-excluded-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: #fef3c7;
  color: #78350f;
  border: 1px solid #f59e0b;
  border-radius: 999px;
  padding: 0.25rem 0.6rem;
  font-weight: 600;
  font-size: 0.84rem;
}
.s1-excluded-pill button {
  appearance: none;
  border: none;
  background: rgba(120, 53, 15, 0.14);
  color: #78350f;
  width: 1.3rem;
  height: 1.3rem;
  border-radius: 50%;
  cursor: pointer;
  font-weight: 700;
  line-height: 1;
}
.s1-excluded-pill button:hover { background: rgba(120, 53, 15, 0.26); }

.s1-svg-wrap {
  width: 100%;
  overflow-x: auto;
  padding: 0.25rem 0;
}
.s1-svg {
  width: 100%;
  max-width: 840px;
  min-width: 620px;
  height: auto;
  display: block;
  margin: 0 auto;
  background: #ffffff;
  border: 1px solid var(--s1-border);
  border-radius: 12px;
}
.s1-svg-slot { cursor: pointer; }
.s1-svg-slot:hover .s1-slot-shape { filter: brightness(0.97); }
.s1-svg-slot.is-dragover .s1-slot-shape {
  stroke: #1d4ed8 !important;
  stroke-width: 3.5 !important;
  fill: #dbeafe !important;
}
.s1-svg-link-hit { cursor: pointer; }
.s1-svg-link-hit:hover + .s1-svg-link-vis {
  stroke: #b91c1c;
  stroke-width: 3.5;
}
.s1-svg-remove { cursor: pointer; }
.s1-svg-remove:hover circle { fill: #b91c1c; }

.s1-assoc-panel {
  margin-top: 0.9rem;
  padding-top: 0.85rem;
  border-top: 1px solid #e2e8f0;
}
.s1-assoc-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.6rem;
  font-size: 0.9rem;
}
.s1-assoc-groups {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 0.65rem;
}
.s1-assoc-group {
  background: var(--s1-bg);
  border: 1px solid var(--s1-border);
  border-radius: 10px;
  padding: 0.65rem 0.75rem;
}
.s1-assoc-group-title {
  font-weight: 700;
  font-size: 0.86rem;
  margin: 0 0 0.45rem;
  display: flex;
  justify-content: space-between;
  color: var(--s1-text);
}
.s1-assoc-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
.s1-assoc-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8rem;
  background: #ffffff;
  border: 1px solid #bfdbfe;
  color: #1e3a8a;
  border-radius: 999px;
  padding: 0.22rem 0.55rem;
}
.s1-assoc-tag button {
  appearance: none;
  border: none;
  background: #dbeafe;
  color: #1e3a8a;
  border-radius: 50%;
  width: 1.2rem;
  height: 1.2rem;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
}
.s1-assoc-tag button:hover { background: #fee2e2; color: #991b1b; }

.s1-ux-list {
  display: grid;
  gap: 0.9rem;
  margin-bottom: 1.05rem;
}
.s1-fieldset {
  border: 1px solid var(--s1-border);
  border-radius: 12px;
  padding: 0.95rem 1.05rem;
  margin: 0;
  background: var(--s1-bg);
}
.s1-fieldset legend {
  font-weight: 700;
  font-size: 0.95rem;
  padding: 0 0.45rem;
  color: var(--s1-text);
}
.s1-ux-tag {
  display: inline-block;
  font-size: 0.74rem;
  font-weight: 700;
  background: #e0e7ff;
  color: #3730a3;
  border-radius: 999px;
  padding: 0.1rem 0.55rem;
  margin-right: 0.45rem;
  vertical-align: middle;
}
.s1-options {
  display: grid;
  gap: 0.45rem;
  margin-top: 0.55rem;
}
.s1-radio-card {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  padding: 0.62rem 0.8rem;
  border-radius: 10px;
  border: 1.5px solid var(--s1-border);
  background: #ffffff;
  cursor: pointer;
  font-size: 0.92rem;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.s1-radio-card:hover {
  border-color: var(--s1-accent);
  background: var(--s1-accent-soft);
}
.s1-radio-card.is-checked {
  border-color: var(--s1-accent);
  background: var(--s1-accent-soft);
  box-shadow: inset 3px 0 0 var(--s1-accent);
}
.s1-radio-card input {
  margin-top: 0.22rem;
  accent-color: var(--s1-accent);
  flex-shrink: 0;
}

.s1-messages {
  display: grid;
  gap: 0.5rem;
  margin-top: 0.9rem;
}
.s1-msg {
  margin: 0;
  padding: 0.7rem 0.95rem;
  border-radius: 10px;
  font-size: 0.91rem;
  font-weight: 600;
  border: 1px solid transparent;
}
.s1-msg-success {
  background: var(--s1-ok-soft);
  border-color: #86efac;
  color: #14532d;
}
.s1-msg-error {
  background: var(--s1-err-soft);
  border-color: #fca5a5;
  color: #991b1b;
}

.s1-padlock {
  border: 2px solid #0f766e;
  background: linear-gradient(180deg, #f0fdfa 0%, #ffffff 120px);
}
.s1-locked-banner {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: var(--s1-surface-soft);
  border: 1.5px dashed #94a3b8;
  border-radius: var(--s1-radius);
  padding: 1rem 1.2rem;
  color: var(--s1-muted);
  font-weight: 600;
  font-size: 0.93rem;
}

.s1-actions-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

@media (max-width: 900px) {
  .s1-needs-grid { grid-template-columns: 1fr; }
  .s1-progress { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 640px) {
  .s1-header, .s1-card { padding: 1rem; }
  .s1-progress { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .s1-root * { transition: none !important; animation: none !important; }
}
`;

function injectStyles() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = STYLES;
  document.head.appendChild(style);
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cloneState = (obj) => (typeof structuredClone === "function" ? structuredClone(obj) : JSON.parse(JSON.stringify(obj)));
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
    associations: [],
    uxAnswers: { ux_1: "", ux_2: "", ux_3: "" },
    activityDone: false,
    qcmAnswers: { s1_q1: "", s1_q2: "", s1_q3: "" },
    unlocked: false
  };
}

function mergeState(saved) {
  const def = createDefaultState();
  if (!saved || typeof saved !== "object") return def;
  return {
    ...def,
    ...saved,
    actors: { ...def.actors, ...(saved.actors || {}) },
    useCases: { ...def.useCases, ...(saved.useCases || {}) },
    excluded: Array.isArray(saved.excluded) ? saved.excluded.slice() : [],
    associations: Array.isArray(saved.associations) ? saved.associations.slice() : [],
    uxAnswers: { ...def.uxAnswers, ...(saved.uxAnswers || {}) },
    qcmAnswers: { ...def.qcmAnswers, ...(saved.qcmAnswers || {}) }
  };
}

function mount(container, hooks = {}) {
  injectStyles();
  const uid = `serre_s1_${++uidSeq}`;
  let state = mergeState(hooks.state);
  let mode = "place"; // "place" | "link"
  let selectedBankId = null;
  let linkPendingActorId = null;
  let draggedItemId = null;
  let activityMessages = [];
  let hasCheckedActivity = false;
  let qcmResult = null;
  let destroyed = false;

  const notify = () => {
    if (typeof hooks.onStateChange === "function") {
      hooks.onStateChange(cloneState(state));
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
    draggedItemId = null;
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
    hasCheckedActivity = true;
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

    const linkedToPending = new Set(
      linkPendingActorId
        ? state.associations.filter((k) => k.startsWith(`${linkPendingActorId}__`)).map((k) => k.split("__")[1])
        : []
    );

    const linesSvg = state.associations.map((k) => {
      const [aId, uId] = k.split("__");
      const a = actorCoords[aId];
      const u = ucCoords[uId];
      if (!a || !u) return "";
      const x1 = a.side === "left" ? a.x + 56 : a.x - 56;
      const y1 = a.y;
      const x2 = a.side === "left" ? u.cx - 154 : u.cx + 154;
      const y2 = u.cy;
      const dx = (x2 - x1) * 0.45;
      const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
      const isHighlighted = mode === "link" && linkPendingActorId === aId;
      const actorName = itemById(aId)?.label || aId;
      const ucName = itemById(uId)?.label || uId;
      return `
        <g>
          <path class="s1-svg-link-hit" d="${d}" fill="none" stroke="transparent" stroke-width="14"
                data-svg-remove-assoc="${esc(k)}" role="button" tabindex="0"
                aria-label="Supprimer le lien entre ${esc(actorName)} et ${esc(ucName)}">
            <title>Cliquer pour supprimer le lien : ${esc(actorName)} ↔ ${esc(ucName)}</title>
          </path>
          <path class="s1-svg-link-vis" d="${d}" fill="none"
                stroke="${isHighlighted ? "#1d4ed8" : "#334155"}"
                stroke-width="${isHighlighted ? "3.2" : "2.3"}"
                stroke-linecap="round" pointer-events="none" />
          <circle cx="${x1}" cy="${y1}" r="3.5" fill="${isHighlighted ? "#1d4ed8" : "#334155"}" pointer-events="none" />
          <circle cx="${x2}" cy="${y2}" r="3.5" fill="${isHighlighted ? "#1d4ed8" : "#334155"}" pointer-events="none" />
        </g>`;
    }).join("");

    const actorsSvg = ACTOR_SLOTS.map((s) => {
      const itemId = state.actors[s.id];
      const item = itemId ? itemById(itemId) : null;
      const isSelected = mode === "link" && itemId && linkPendingActorId === itemId;
      const isDistractorWarn = hasCheckedActivity && itemId === "dis_sonde";
      const readyDrop = mode === "place" && Boolean(selectedBankId);
      const fill = isDistractorWarn ? "#fef2f2" : isSelected ? "#dbeafe" : item ? "#f0fdf4" : readyDrop ? "#eff6ff" : "#f8fafc";
      const stroke = isDistractorWarn ? "#b91c1c" : isSelected ? "#1d4ed8" : item ? "#15803d" : readyDrop ? "#2563eb" : "#94a3b8";
      const label = item
        ? `${s.id} : ${item.label}. ${mode === "link" ? "Activer pour sélectionner cet acteur et tracer ses liens." : "Cliquer pour remplacer ou retirer."}`
        : `${s.label} (vide). ${selectedBankId ? "Activer pour y placer l’étiquette sélectionnée." : "Sélectionne d’abord une étiquette."}`;
      return `
        <g class="s1-svg-slot ${isSelected ? "is-selected" : ""}" data-svg-zone="actor" data-slot-id="${s.id}"
           data-focus-key="slot_actor_${s.id}" role="button" tabindex="0"
           aria-label="${esc(label)}" aria-pressed="${isSelected ? "true" : "false"}">
          <rect class="s1-slot-shape" x="${s.x - 56}" y="${s.y - 56}" width="112" height="112" rx="14"
                fill="${fill}" stroke="${stroke}" stroke-width="${isSelected || isDistractorWarn ? "3" : "2"}"
                stroke-dasharray="${item ? "" : "6 4"}" filter="url(#${uid}_shadow)" />
          <text x="${s.x - 45}" y="${s.y - 40}" font-size="9.5" font-weight="700" fill="#64748b">${esc(s.id)}</text>
          <circle cx="${s.x}" cy="${s.y - 31}" r="10" fill="none" stroke="${isDistractorWarn ? "#b91c1c" : "#0f172a"}" stroke-width="2.4" />
          <line x1="${s.x}" y1="${s.y - 21}" x2="${s.x}" y2="${s.y + 2}" stroke="${isDistractorWarn ? "#b91c1c" : "#0f172a"}" stroke-width="2.4" stroke-linecap="round" />
          <line x1="${s.x - 16}" y1="${s.y - 13}" x2="${s.x + 16}" y2="${s.y - 13}" stroke="${isDistractorWarn ? "#b91c1c" : "#0f172a"}" stroke-width="2.4" stroke-linecap="round" />
          <line x1="${s.x}" y1="${s.y + 2}" x2="${s.x - 12}" y2="${s.y + 18}" stroke="${isDistractorWarn ? "#b91c1c" : "#0f172a"}" stroke-width="2.4" stroke-linecap="round" />
          <line x1="${s.x}" y1="${s.y + 2}" x2="${s.x + 12}" y2="${s.y + 18}" stroke="${isDistractorWarn ? "#b91c1c" : "#0f172a"}" stroke-width="2.4" stroke-linecap="round" />
          ${item
            ? `<text x="${s.x}" y="${s.y + 33}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">
                 <tspan x="${s.x}" dy="0">${esc(item.short[0])}</tspan>
                 <tspan x="${s.x}" dy="13.5">${esc(item.short[1] || "")}</tspan>
               </text>`
            : `<text x="${s.x}" y="${s.y + 39}" text-anchor="middle" font-size="11" font-weight="600" fill="${readyDrop ? "#1d4ed8" : "#64748b"}">${readyDrop ? "Déposer ici" : "Acteur vide"}</text>`}
          ${item && mode === "place" ? `
            <g class="s1-svg-remove" data-svg-unplace="${esc(itemId)}" role="button" tabindex="0" aria-label="Retirer ${esc(item.label)}">
              <circle cx="${s.x + 44}" cy="${s.y - 44}" r="10" fill="#475569" />
              <text x="${s.x + 44}" y="${s.y - 40.5}" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">×</text>
            </g>` : ""}
        </g>`;
    }).join("");

    const ucsSvg = UC_SLOTS.map((s) => {
      const itemId = state.useCases[s.id];
      const item = itemId ? itemById(itemId) : null;
      const isLinked = Boolean(itemId && linkedToPending.has(itemId));
      const isDistractorWarn = hasCheckedActivity && itemId === "dis_sonde";
      const readyDrop = mode === "place" && Boolean(selectedBankId);
      const readyLink = mode === "link" && Boolean(linkPendingActorId && itemId);
      const fill = isDistractorWarn ? "#fef2f2" : isLinked ? "#dbeafe" : item ? "#eff6ff" : readyDrop ? "#f0f9ff" : "#ffffff";
      const stroke = isDistractorWarn ? "#b91c1c" : isLinked ? "#1d4ed8" : readyLink ? "#0284c7" : item ? "#1d4ed8" : readyDrop ? "#2563eb" : "#94a3b8";
      const aria = item
        ? `${s.id} : ${item.label}. ${readyLink ? (isLinked ? "Déjà relié. Activer pour supprimer le lien." : "Activer pour tracer un lien.") : "Cliquer pour remplacer ou retirer."}`
        : `${s.label} (vide). ${selectedBankId ? "Activer pour y placer l’étiquette sélectionnée." : "Sélectionne d’abord une étiquette."}`;
      return `
        <g class="s1-svg-slot" data-svg-zone="uc" data-slot-id="${s.id}"
           data-focus-key="slot_uc_${s.id}" role="button" tabindex="0" aria-label="${esc(aria)}">
          <ellipse class="s1-slot-shape" cx="${s.cx}" cy="${s.cy}" rx="154" ry="27"
                   fill="${fill}" stroke="${stroke}" stroke-width="${isLinked || isDistractorWarn ? "3" : "2"}"
                   stroke-dasharray="${item ? "" : "6 4"}" filter="url(#${uid}_shadow)" />
          ${item
            ? `<text x="${s.cx}" y="${s.cy - 3}" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">
                 <tspan x="${s.cx}" dy="0">${esc(item.short[0])}</tspan>
                 <tspan x="${s.cx}" dy="14">${esc(item.short[1] || "")}</tspan>
               </text>`
            : `<text x="${s.cx}" y="${s.cy + 4}" text-anchor="middle" font-size="11.5" font-weight="600" fill="${readyDrop ? "#1d4ed8" : "#64748b"}">${readyDrop ? "Déposer un service ici" : `${esc(s.id)} — ellipse vide`}</text>`}
          ${isLinked ? `<circle cx="${s.cx + 132}" cy="${s.cy}" r="10" fill="#1d4ed8" /><text x="${s.cx + 132}" y="${s.cy + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">✓</text>` : ""}
          ${item && mode === "place" ? `
            <g class="s1-svg-remove" data-svg-unplace="${esc(itemId)}" role="button" tabindex="0" aria-label="Retirer ${esc(item.label)}">
              <circle cx="${s.cx + 136}" cy="${s.cy - 14}" r="9.5" fill="#475569" />
              <text x="${s.cx + 136}" y="${s.cy - 10.5}" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">×</text>
            </g>` : ""}
        </g>`;
    }).join("");

    return `
      <div class="s1-svg-wrap">
        <svg class="s1-svg" viewBox="0 0 840 448" role="img" aria-label="Diagramme de cas d’utilisation de la serre automatisée">
          <defs>
            <filter id="${uid}_shadow" x="-10%" y="-10%" width="120%" height="125%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#0f172a" flood-opacity="0.08" />
            </filter>
          </defs>
          <!-- Cadre système -->
          <rect x="220" y="20" width="400" height="408" rx="16" fill="#f8fafc" stroke="#0f172a" stroke-width="2.4" />
          <path d="M 220 36 Q 220 20 236 20 L 604 20 Q 620 20 620 36 L 620 64 L 220 64 Z" fill="#0f172a" />
          <text x="420" y="47" text-anchor="middle" font-size="15" font-weight="700" fill="#ffffff" letter-spacing="0.02em">Serre automatisée (frontière du système)</text>
          <text x="96" y="42" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">ACTEURS EXTERNES</text>
          <text x="744" y="42" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">ACTEUR EXTERNE</text>
          ${linesSvg}
          ${actorsSvg}
          ${ucsSvg}
        </svg>
      </div>`;
  }

  function render() {
    if (destroyed) return;
    const activeFocusKey = container.contains(document.activeElement)
      ? document.activeElement.getAttribute("data-focus-key")
      : null;

    const unplaced = state.bankOrder.filter((id) => !findPlacement(id));
    const placedActorsCount = Object.values(state.actors).filter(Boolean).length;
    const placedUcsCount = Object.values(state.useCases).filter(Boolean).length;
    const uxAnsweredCount = DATA.uxAudit.filter((u) => Boolean(state.uxAnswers[u.id])).length;
    const diagramFilled = placedActorsCount === 3 && placedUcsCount === 5;

    const bankHtml = unplaced.length
      ? unplaced.map((id) => {
          const item = itemById(id);
          const sel = selectedBankId === id;
          return `
            <button type="button" class="s1-chip ${sel ? "is-selected" : ""}"
                    draggable="true" data-bank-id="${esc(id)}" data-focus-key="bank_${esc(id)}"
                    aria-pressed="${sel ? "true" : "false"}">
              <span class="s1-chip-grip" aria-hidden="true">⋮⋮</span>
              <span>${esc(item.label)}</span>
            </button>`;
        }).join("")
      : `<span class="s1-subtitle">✓ Toutes les étiquettes sont placées ou écartées.</span>`;

    const excludedHtml = state.excluded.length
      ? state.excluded.map((id) => `
          <span class="s1-excluded-pill">
            <span>${esc(itemById(id)?.label || id)}</span>
            <button type="button" data-unplace="${esc(id)}" aria-label="Remettre ${esc(itemById(id)?.label || id)} dans la banque">×</button>
          </span>`).join("")
      : `<span class="s1-subtitle">Aucun élément écarté.</span>`;

    const placedActorIds = Object.values(state.actors).filter(Boolean);
    const assocGroupsHtml = placedActorIds.length
      ? placedActorIds.map((aId) => {
          const links = state.associations.filter((k) => k.startsWith(`${aId}__`));
          return `
            <div class="s1-assoc-group">
              <p class="s1-assoc-group-title">
                <span>${esc(itemById(aId)?.label || aId)}</span>
                <span>${links.length} lien${links.length > 1 ? "s" : ""}</span>
              </p>
              <div class="s1-assoc-tags">
                ${links.length
                  ? links.map((k) => {
                      const uId = k.split("__")[1];
                      return `<span class="s1-assoc-tag">
                        <span>${esc(itemById(uId)?.label || uId)}</span>
                        <button type="button" data-remove-assoc="${esc(k)}" aria-label="Supprimer le lien vers ${esc(itemById(uId)?.label || uId)}">×</button>
                      </span>`;
                    }).join("")
                  : `<span class="s1-subtitle">Aucun lien</span>`}
              </div>
            </div>`;
        }).join("")
      : `<p class="s1-subtitle">Place d’abord les acteurs dans le diagramme pour voir leurs liens regroupés ici.</p>`;

    const guideText = mode === "place"
      ? (selectedBankId
          ? `Étiquette prête : <strong>« ${esc(itemById(selectedBankId)?.label)} »</strong>. Clique sur un emplacement du schéma ou sur « Écarter ».`
          : diagramFilled
            ? `Les 8 emplacements du diagramme sont remplis ! Tu peux maintenant tracer les liens entre acteurs et services.`
            : `Glisse une étiquette sur le diagramme (ou clique sur une étiquette puis sur un emplacement). Laisse ou écarte tout composant interne.`)
      : (linkPendingActorId
          ? `Acteur sélectionné : <strong>« ${esc(itemById(linkPendingActorId)?.label)} »</strong>. Clique sur une ou plusieurs ellipses pour tracer/retirer un lien.`
          : `Clique sur un acteur (A1–A3), puis sur les ellipses correspondantes. Astuce : clique directement sur un trait pour le supprimer.`);

    const uxHtml = DATA.uxAudit.map((item, idx) => `
      <fieldset class="s1-fieldset">
        <legend><span class="s1-ux-tag">${esc(item.tag)}</span>Constat ${idx + 1} : « ${esc(item.observation)} »</legend>
        <div class="s1-options">
          ${item.options.map((opt) => {
            const checked = state.uxAnswers[item.id] === opt.id;
            return `
              <label class="s1-radio-card ${checked ? "is-checked" : ""}">
                <input type="radio" name="${uid}_${item.id}" value="${esc(opt.id)}"
                       data-focus-key="ux_${item.id}_${opt.id}" ${checked ? "checked" : ""} />
                <span><strong>${esc(opt.id)}.</strong> ${esc(opt.label)}</span>
              </label>`;
          }).join("")}
        </div>
      </fieldset>`).join("");

    const msgsHtml = activityMessages.length
      ? `<div class="s1-messages" aria-live="polite">${activityMessages.map((m) => `<p class="s1-msg s1-msg-${m.type}" role="status">${esc(m.text)}</p>`).join("")}</div>`
      : `<div aria-live="polite"></div>`;

    const qcmHtml = state.activityDone ? `
      <section class="s1-card s1-padlock" aria-labelledby="${uid}_qcm_title">
        <div class="s1-card-head">
          <h3 id="${uid}_qcm_title"><span class="s1-step-tag">🔓</span>Cadenas de l’étape 1 — QCM final de validation</h3>
          <p class="s1-subtitle">Score requis : 3 / 3 (tentatives illimitées)</p>
        </div>
        <div class="s1-ux-list">
          ${DATA.padlockQcm.map((q, i) => {
            const res = qcmResult?.details.find((d) => d.id === q.id);
            return `
              <fieldset class="s1-fieldset">
                <legend>${i + 1}. ${esc(q.prompt)}</legend>
                <div class="s1-options">
                  ${q.options.map((opt) => {
                    const checked = state.qcmAnswers[q.id] === opt.id;
                    return `
                      <label class="s1-radio-card ${checked ? "is-checked" : ""}">
                        <input type="radio" name="${uid}_${q.id}" value="${esc(opt.id)}"
                               data-focus-key="qcm_${q.id}_${opt.id}" ${checked ? "checked" : ""} />
                        <span><strong>${esc(opt.id)}.</strong> ${esc(opt.label)}</span>
                      </label>`;
                  }).join("")}
                </div>
                ${res ? `<p class="s1-msg s1-msg-${res.ok ? "success" : "error"}" style="margin-top:0.55rem">${res.ok ? "✓" : "✗"} ${esc(res.feedback)}</p>` : ""}
              </fieldset>`;
          }).join("")}
        </div>
        <div class="s1-actions-footer">
          <button type="button" class="s1-btn-primary" data-action="check-qcm" data-focus-key="btn_check_qcm">Valider le cadenas 1</button>
        </div>
        ${qcmResult ? `<div class="s1-messages"><p class="s1-msg s1-msg-${state.unlocked ? "success" : "error"}" role="status">
          Score : ${qcmResult.score} / ${qcmResult.total}. ${state.unlocked ? "Cadenas 1 ouvert : l’étape 2 est débloquée !" : "Corrige les réponses signalées pour ouvrir le cadenas."}
        </p></div>` : ""}
      </section>` : `
      <div class="s1-locked-banner" role="note">
        <span aria-hidden="true" style="font-size:1.35rem">🔒</span>
        <span>Le QCM cadenas (3 questions) se débloquera dès que le diagramme et le mini-audit UX seront validés.</span>
      </div>`;

    container.innerHTML = `
      <section class="s1-root serre-step" data-step-id="${esc(DATA.id)}">
        <header class="s1-header">
          <div class="s1-header-top">
            <p class="s1-badge">Étape ${DATA.number} / 6 · ${esc(DATA.competency)} · ~12 min</p>
            <span class="s1-status-pill ${state.unlocked ? "is-unlocked" : ""}">
              ${state.unlocked ? "✓ Cadenas ouvert" : state.activityDone ? "🔓 QCM débloqué" : "🔒 En cours"}
            </span>
          </div>
          <h2>${esc(DATA.title)}</h2>
          <div class="s1-progress" aria-label="Avancement de l’étape">
            <div class="s1-prog-item ${diagramFilled ? "is-done" : ""}">
              <span>1. Placements</span><span class="s1-prog-count">${placedActorsCount + placedUcsCount}/8</span>
            </div>
            <div class="s1-prog-item ${state.associations.length === 7 ? "is-done" : ""}">
              <span>2. Liens</span><span class="s1-prog-count">${state.associations.length}/7</span>
            </div>
            <div class="s1-prog-item ${uxAnsweredCount === 3 ? "is-done" : ""}">
              <span>3. Audit UX</span><span class="s1-prog-count">${uxAnsweredCount}/3</span>
            </div>
            <div class="s1-prog-item ${state.unlocked ? "is-done" : ""}">
              <span>4. Cadenas</span><span class="s1-prog-count">${state.unlocked ? "3/3" : state.activityDone ? "Prêt" : "🔒"}</span>
            </div>
          </div>
          <details class="s1-memo">
            <summary>Mémo : diagramme de cas d’utilisation et expérience utilisateur</summary>
            <ul>${DATA.memo.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
          </details>
        </header>

        <section class="s1-card">
          <div class="s1-card-head">
            <h3><span class="s1-step-tag">A</span>Cahier de besoins des utilisateurs</h3>
            <p class="s1-subtitle">Repère qui agit et quels services la serre doit rendre</p>
          </div>
          <div class="s1-needs-grid">
            ${DATA.needsBrief.map((n) => `
              <article class="s1-need-card">
                <div class="s1-need-head">
                  <span class="s1-need-title">${esc(n.actorLabel)}</span>
                  <span class="s1-need-badge">${esc(n.badge)}</span>
                </div>
                <p>${esc(n.need)}</p>
              </article>`).join("")}
          </div>
        </section>

        <section class="s1-card">
          <div class="s1-card-head">
            <h3><span class="s1-step-tag">B</span>Diagramme de cas d’utilisation interactif</h3>
            <p class="s1-subtitle">Glisser-déposer, clic ou clavier</p>
          </div>

          <div class="s1-toolbar" role="group" aria-label="Mode d’interaction">
            <div class="s1-seg">
              <button type="button" class="s1-btn ${mode === "place" ? "is-active" : ""}" data-mode="place"
                      data-focus-key="mode_place" aria-pressed="${mode === "place"}">1. Placer les étiquettes</button>
              <button type="button" class="s1-btn ${mode === "link" ? "is-active" : ""}" data-mode="link"
                      data-focus-key="mode_link" aria-pressed="${mode === "link"}">2. Tracer / retirer des liens (${state.associations.length})</button>
            </div>
            <div class="s1-seg">
              ${state.associations.length > 0 && mode === "link"
                ? `<button type="button" class="s1-btn s1-btn-subtle" data-action="clear-links">Effacer tous les liens</button>`
                : ""}
              <button type="button" class="s1-btn s1-btn-subtle" data-action="clear-selected-hint">Désélectionner</button>
            </div>
          </div>

          <div class="s1-guide ${mode === "place" && diagramFilled ? "is-ready-link" : ""}" role="status">
            <span>${guideText}</span>
            ${mode === "place" && diagramFilled
              ? `<button type="button" class="s1-btn is-active" data-mode="link">Passer au tracé des liens →</button>`
              : ""}
          </div>

          ${mode === "place" ? `
            <div class="s1-bank-panel">
              <div class="s1-bank-head">
                <strong>Banque d’étiquettes (${unplaced.length} restante${unplaced.length > 1 ? "s" : ""})</strong>
                <span>Attention : un composant interne s’est glissé dans la liste</span>
              </div>
              <div class="s1-bank" aria-label="Banque d’étiquettes">${bankHtml}</div>
              <div class="s1-excluded-bar ${selectedBankId ? "is-drop-ready" : ""}" data-drop-excluded="true">
                <div class="s1-excluded-left">
                  <strong>Zone d’exclusion (composant interne) :</strong>
                  ${excludedHtml}
                </div>
                <button type="button" class="s1-btn" data-action="place-excluded" data-focus-key="btn_exclude" ${!selectedBankId ? "disabled" : ""}>
                  Écarter la sélection
                </button>
              </div>
            </div>` : ""}

          ${buildSvgDiagram()}

          <div class="s1-assoc-panel">
            <div class="s1-assoc-head">
              <strong>Récapitulatif des associations (${state.associations.length} tracée${state.associations.length > 1 ? "s" : ""})</strong>
              <span class="s1-subtitle">Objectif : associer chaque acteur à ses services exacts</span>
            </div>
            <div class="s1-assoc-groups">${assocGroupsHtml}</div>
          </div>
        </section>

        <section class="s1-card">
          <div class="s1-card-head">
            <h3><span class="s1-step-tag">C</span>Mini-audit d’expérience utilisateur (UX)</h3>
            <p class="s1-subtitle">Choisis l’amélioration la plus pertinente pour chaque constat terrain</p>
          </div>
          <div class="s1-ux-list">${uxHtml}</div>
          <div class="s1-actions-footer">
            <button type="button" class="s1-btn-primary" data-action="check-activity" data-focus-key="btn_check_act">
              Vérifier mon audit utilisateur
            </button>
          </div>
          ${msgsHtml}
        </section>

        ${qcmHtml}
      </section>
    `;

    bindEvents();

    if (activeFocusKey) {
      const target = container.querySelector(`[data-focus-key="${CSS.escape(activeFocusKey)}"]`);
      if (target && typeof target.focus === "function") {
        target.focus({ preventScroll: true });
      }
    }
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

    container.querySelector('[data-action="clear-links"]')?.addEventListener("click", () => {
      state.associations = [];
      notify();
      render();
    });

    container.querySelectorAll("[data-bank-id]").forEach((btn) => {
      const id = btn.dataset.bankId;
      btn.addEventListener("click", () => {
        mode = "place";
        selectedBankId = selectedBankId === id ? null : id;
        render();
      });
      btn.addEventListener("dragstart", (e) => {
        mode = "place";
        draggedItemId = id;
        selectedBankId = id;
        if (e.dataTransfer) {
          e.dataTransfer.setData("text/plain", id);
          e.dataTransfer.effectAllowed = "move";
        }
      });
      btn.addEventListener("dragend", () => {
        draggedItemId = null;
      });
    });

    const exclDrop = container.querySelector('[data-drop-excluded="true"]');
    if (exclDrop) {
      exclDrop.addEventListener("dragover", (e) => {
        e.preventDefault();
        exclDrop.classList.add("is-drop-ready");
      });
      exclDrop.addEventListener("dragleave", () => {
        if (!selectedBankId) exclDrop.classList.remove("is-drop-ready");
      });
      exclDrop.addEventListener("drop", (e) => {
        e.preventDefault();
        const id = e.dataTransfer?.getData("text/plain") || draggedItemId;
        if (id) placeItem("excluded", null, id);
      });
    }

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

    container.querySelectorAll("[data-svg-unplace]").forEach((g) => {
      const unplace = (e) => {
        e.stopPropagation();
        removeItemFromEverywhere(g.dataset.svgUnplace);
        notify();
        render();
      };
      g.addEventListener("click", unplace);
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          unplace(e);
        }
      });
    });

    container.querySelectorAll("[data-remove-assoc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.associations = state.associations.filter((k) => k !== btn.dataset.removeAssoc);
        notify();
        render();
      });
    });

    container.querySelectorAll("[data-svg-remove-assoc]").forEach((p) => {
      const remove = (e) => {
        e.stopPropagation();
        state.associations = state.associations.filter((k) => k !== p.dataset.svgRemoveAssoc);
        notify();
        render();
      };
      p.addEventListener("click", remove);
      p.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          remove(e);
        }
      });
    });

    container.querySelectorAll("[data-svg-zone]").forEach((g) => {
      const zone = g.dataset.svgZone;
      const slotId = g.dataset.slotId;
      const trigger = () => handleSlotActivate(zone, slotId);

      g.addEventListener("click", trigger);
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          trigger();
        }
      });
      g.addEventListener("dragover", (e) => {
        e.preventDefault();
        g.classList.add("is-dragover");
      });
      g.addEventListener("dragleave", () => {
        g.classList.remove("is-dragover");
      });
      g.addEventListener("drop", (e) => {
        e.preventDefault();
        g.classList.remove("is-dragover");
        const id = e.dataTransfer?.getData("text/plain") || draggedItemId;
        if (id) placeItem(zone, slotId, id);
      });
    });

    DATA.uxAudit.forEach((item) => {
      container.querySelectorAll(`input[name="${uid}_${item.id}"]`).forEach((radio) => {
        radio.addEventListener("change", () => {
          state.uxAnswers[item.id] = radio.value;
          notify();
          render();
        });
      });
    });

    DATA.padlockQcm.forEach((q) => {
      container.querySelectorAll(`input[name="${uid}_${q.id}"]`).forEach((radio) => {
        radio.addEventListener("change", () => {
          state.qcmAnswers[q.id] = radio.value;
          notify();
          render();
        });
      });
    });

    container.querySelector('[data-action="check-activity"]')?.addEventListener("click", validateActivity);
    container.querySelector('[data-action="check-qcm"]')?.addEventListener("click", validateQcm);
  }

  render();

  return {
    getState: () => cloneState(state),
    reset: () => {
      state = createDefaultState();
      activityMessages = [];
      hasCheckedActivity = false;
      qcmResult = null;
      selectedBankId = null;
      linkPendingActorId = null;
      draggedItemId = null;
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