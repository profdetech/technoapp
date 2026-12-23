/* =========================================================================
   CONFIGURATION DE LA MISSION
   ========================================================================= */
const CONFIG = {
  MISSION_ID: '3A',
  TOTAL_STEPS: 6,
  LOCK_COUNT: 5,
  TOTAL_QUESTIONS: 8,
  TEACHER_PWD: 'profdetech'
};
const ACTIVITY_STATE_ID = 'activite-3a-impression-3d-state';

const SAFE_ALPHA = '23456789ACDEFHJKMNPRTVWXY';

const LOCK_ANSWERS = [0, 1, 1, 0, 1];
const LOCK_FEEDBACK = [
  'Exact ! Un critère (ex. angle) est toujours précisé par un niveau (ex. 60° à 70°) dans le cahier des charges.',
  'Parfait ! L\'esquisse / croquis sert à explorer rapidement des solutions à main levée avec des annotations claires.',
  'Bravo ! La cote indique toujours la taille réelle (80 mm), et à l\'échelle 1:2 le trait sur la feuille est 2 fois plus petit (40 mm).',
  'Exact ! Un fichier .STL décrit la surface extérieure d\'un objet 3D sous forme d\'un maillage de triangles.',
  'Parfait ! Le trancheur (Slicer) découpe le .STL en couches et traduit les déplacements/températures en .gcode.'
];

const QUIZ_BANK = [
  {
    id: 0,
    notion: 'Cahier des charges',
    q: 'À quoi sert principalement le Cahier des Charges Fonctionnel (CdCF) ?',
    choices: [
      'À définir le besoin, la fonction d\'usage et les contraintes (critères et niveaux) avant de concevoir',
      'À piloter directement les moteurs pas à pas de l\'imprimante 3D',
      'À remplacer les plans cotés pour fabriquer la pièce',
      'À choisir la couleur du filament PLA uniquement'
    ],
    correct: 0,
    explain: 'Le CdCF est le document de référence qui formalise le besoin, les contraintes et leurs niveaux mesurables.'
  },
  {
    id: 1,
    notion: 'Croquis & Esquisse',
    q: 'Quelle caractéristique est propre à l\'esquisse / croquis en phase de recherche d\'idées ?',
    choices: [
      'Elle est obligatoirement réalisée sur un logiciel de CAO 3D',
      'Elle est tracée à main levée, rapidement, avec des annotations explicatives',
      'Elle doit être à l\'échelle exacte 1:100 au dixième de millimètre',
      'Elle ne comporte jamais de texte ni de flèches'
    ],
    correct: 1,
    explain: 'L\'esquisse à main levée permet de matérialiser vite plusieurs solutions et d\'expliquer leurs principes par des annotations.'
  },
  {
    id: 2,
    notion: 'Points de vue multiples',
    q: 'Pourquoi un plan technique représente-t-il un objet sous plusieurs points de vue (Face, Profil, Dessus) ?',
    choices: [
      'Uniquement pour remplir toute la feuille de dessin',
      'Parce qu\'une seule vue 2D ne peut pas montrer les 3 dimensions ni tous les détails (angle, encoche, profondeur)',
      'Parce que chaque vue utilise une unité différente (cm, mm, m)',
      'Pour éviter d\'avoir à inscrire des cotations sur le plan'
    ],
    correct: 1,
    explain: 'Un objet réel est en 3D : plusieurs points de vue sont indispensables pour décrire et coter sans ambiguïté toutes ses formes.'
  },
  {
    id: 3,
    notion: 'Cotation & Échelle',
    q: 'Un plan à l\'échelle 2:1 porte la cote « 30 » sur une arête. Quelle est la longueur réelle de la pièce et celle du trait dessiné ?',
    choices: [
      'Réel = 30 mm ; Trait dessiné = 60 mm',
      'Réel = 60 mm ; Trait dessiné = 30 mm',
      'Réel = 15 mm ; Trait dessiné = 30 mm',
      'Réel = 30 cm ; Trait dessiné = 60 cm'
    ],
    correct: 0,
    explain: 'La cote est toujours réelle et en mm (30 mm). À l\'échelle 2:1 (agrandissement ×2), le trait sur la feuille mesure 60 mm.'
  },
  {
    id: 4,
    notion: 'Opérations CAO 3D',
    q: 'Dans un logiciel de modélisation volumique, quelle opération transforme une esquisse 2D en un volume 3D ?',
    choices: [
      'Le tranchage (Slicing)',
      'L\'extrusion (ajout de matière)',
      'La mise en plan',
      'Le chauffage du plateau'
    ],
    correct: 1,
    explain: 'L\'extrusion donne une épaisseur (3e dimension) à une esquisse plane 2D pour générer un solide 3D.'
  },
  {
    id: 5,
    notion: 'Format .STL',
    q: 'Que contient un fichier .STL exporté depuis un logiciel de CAO ?',
    choices: [
      'Les instructions G-code de température de la buse',
      'Le maillage de triangles formant l\'enveloppe 3D de la pièce',
      'Uniquement le cahier des charges en format texte',
      'Les 3 vues orthogonales en 2D'
    ],
    correct: 1,
    explain: 'Le format STL (Standard Tessellation Language) décrit la géométrie de la surface par un ensemble de facettes triangulaires.'
  },
  {
    id: 6,
    notion: 'Slicer & G-code',
    q: 'Quel fichier final est enregistré sur la carte SD ou envoyé à l\'imprimante 3D après le tranchage ?',
    choices: [
      'Un fichier .PDF',
      'Un fichier .DOCX',
      'Un fichier .GCODE',
      'Un fichier .JPG'
    ],
    correct: 2,
    explain: 'Le trancheur (Slicer) génère un fichier .gcode contenant toutes les commandes de déplacement (X, Y, Z), d\'extrusion (E) et de chauffe.'
  },
  {
    id: 7,
    notion: 'Paramètres FDM',
    q: 'Pourquoi préfère-t-on orienter le support de smartphone sur le côté et utiliser un remplissage de 20 % ?',
    choices: [
      'Pour éviter les supports inutiles, économiser du PLA et réduire le temps d\'impression tout en gardant une bonne solidité',
      'Parce qu\'une imprimante 3D ne peut jamais imprimer à plus de 20 %',
      'Pour faire fondre le filament PLA à 20 °C seulement',
      'Pour supprimer définitivement les couches horizontales'
    ],
    correct: 0,
    explain: 'Une bonne orientation supprime les porte-à-faux (> 45°) et 20 % de remplissage offre un excellent compromis solidité / temps / matière.'
  }
];

/* =========================================================================
   ÉTAT DE L'APPLICATION
   ========================================================================= */
let state = {
  currentStep: 0,
  startTime: Date.now(),
  locksUnlocked: [false, false, false, false, false],
  locksForced: [false, false, false, false, false],
  checks: {
    0: [false, false, false],
    1: [false, false],
    2: [false, false, false],
    3: [false, false, false, false],
    4: [false, false, false]
  },
  viewsSeen: { face: true, profil: false, dessus: false },
  scalesTested: { '1:2': false, '1:1': true, '2:1': false },
  cao: { sketch: false, extrude: 0, cut: false, fillet: false, stl: false },
  slicer: { sliced: false, printed: false },
  quizOrder: [],
  quizIndex: 0,
  quizDone: false,
  fixedResults: new Array(CONFIG.TOTAL_QUESTIONS).fill(0),
  started: false,
  studentId: '',
  bilanCode: ''
};

let profMode = false;
let pendingForceStep = null;
let lastDecodedRows = [];
let printAnimTimer = null;

function saveState() {
  if (typeof ProfMode !== 'undefined' && ProfMode.isDemo()) return;
  StorageManager.saveProgress(ACTIVITY_STATE_ID, state);
}

function loadState() {
  const parsed = StorageManager.getProgress(ACTIVITY_STATE_ID);
  if (parsed) {
    if (parsed.locksUnlocked && parsed.locksUnlocked.length === CONFIG.LOCK_COUNT) {
      state = Object.assign(state, parsed);
    }
  }
}

/* =========================================================================
   NAVIGATION & PROGRESSION
   ========================================================================= */
function isStepAccessible(idx) {
  if (profMode) return true;
  if (idx === 0) return true;
  return state.locksUnlocked[idx - 1];
}

function goToStep(idx) {
  if (!isStepAccessible(idx)) return;
  state.currentStep = idx;
  document.querySelectorAll('.step-panel').forEach((p, i) => {
    p.classList.toggle('active', i === idx);
  });
  updateStepperUI();
  if (idx === 3) {
    renderCAO3D();
  }
  if (idx === 5 && !state.quizDone && state.quizOrder.length === 0) {
    initQuiz();
  } else if (idx === 5 && state.quizDone) {
    showBilanSection();
  }
  saveState();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateStepperUI() {
  const unlockedCount = state.locksUnlocked.filter(Boolean).length;
  document.getElementById('hdr-locks').textContent = `${unlockedCount} / ${CONFIG.LOCK_COUNT}`;

  const totalUnits = CONFIG.LOCK_COUNT + 1;
  const doneUnits = unlockedCount + (state.quizDone ? 1 : 0);
  const pct = Math.round((doneUnits / totalUnits) * 100);
  document.getElementById('global-pct').textContent = `${pct} %`;
  document.getElementById('global-fill').style.width = `${pct}%`;

  document.querySelectorAll('.step-btn').forEach((btn, i) => {
    btn.classList.remove('active', 'done', 'forced', 'locked');
    const ico = document.getElementById(`ico-${i}`);
    const accessible = isStepAccessible(i);

    if (i < CONFIG.LOCK_COUNT) {
      if (state.locksUnlocked[i]) {
        if (state.locksForced[i]) {
          btn.classList.add('forced');
          ico.textContent = '⚠️';
        } else {
          btn.classList.add('done');
          ico.textContent = '✅';
        }
      } else if (!accessible) {
        btn.classList.add('locked');
        ico.textContent = '🔒';
      } else {
        ico.textContent = '🔓';
      }
    } else {
      if (state.quizDone) {
        btn.classList.add('done');
        ico.textContent = '🏆';
      } else if (!accessible) {
        btn.classList.add('locked');
        ico.textContent = '🔒';
      } else {
        ico.textContent = '📝';
      }
    }
    if (i === state.currentStep) btn.classList.add('active');
  });

  for (let s = 0; s < CONFIG.LOCK_COUNT; s++) {
    refreshLockCard(s);
  }
}

function setCheck(stepIdx, chkIdx, val) {
  state.checks[stepIdx][chkIdx] = val;
  const el = document.getElementById(`chk-${stepIdx}-${chkIdx}`);
  if (el) {
    el.classList.toggle('checked', val);
    el.querySelector('.chk-icon').textContent = val ? '✓' : '';
  }
  refreshLockCard(stepIdx);
  saveState();
}

function refreshLockCard(s) {
  const card = document.getElementById(`lock-card-${s}`);
  const status = document.getElementById(`lock-status-${s}`);
  const body = document.getElementById(`lock-body-${s}`);
  const nextBtn = document.getElementById(`next-btn-${s}`);
  const forceBtn = document.getElementById(`force-btn-${s}`);

  const allChecked = state.checks[s].every(Boolean);
  card.classList.remove('ready', 'unlocked', 'forced');

  if (state.locksUnlocked[s]) {
    body.classList.remove('disabled');
    nextBtn.disabled = false;
    if (forceBtn) forceBtn.style.display = 'none';
    if (state.locksForced[s]) {
      card.classList.add('forced');
      status.textContent = '⚠️ Cadenas forcé (tracé)';
    } else {
      card.classList.add('unlocked');
      status.textContent = '✅ Cadenas déverrouillé';
    }
  } else if (allChecked || profMode) {
    card.classList.add('ready');
    body.classList.remove('disabled');
    status.textContent = '🔓 Défi prêt ! Réponds pour déverrouiller';
    nextBtn.disabled = !profMode;
    if (forceBtn) forceBtn.style.display = 'inline-block';
  } else {
    body.classList.add('disabled');
    const done = state.checks[s].filter(Boolean).length;
    status.textContent = `🔒 Actions : ${done} / ${state.checks[s].length}`;
    nextBtn.disabled = true;
    if (forceBtn) forceBtn.style.display = 'inline-block';
  }
}

function answerLock(stepIdx, choiceIdx, btnEl) {
  if (state.locksUnlocked[stepIdx]) return;
  const fb = document.getElementById(`lock-fb-${stepIdx}`);
  const siblings = btnEl.parentElement.querySelectorAll('.lock-opt');
  siblings.forEach(b => b.classList.remove('wrong', 'correct'));

  if (choiceIdx === LOCK_ANSWERS[stepIdx]) {
    btnEl.classList.add('correct');
    fb.className = 'feedback ok show';
    fb.textContent = '✅ ' + LOCK_FEEDBACK[stepIdx];
    state.locksUnlocked[stepIdx] = true;
    state.locksForced[stepIdx] = false;
    updateStepperUI();
    saveState();
  } else {
    btnEl.classList.add('wrong');
    fb.className = 'feedback err show';
    fb.textContent = '❌ Ce n\'est pas la bonne réponse. Relis l\'encadré « À retenir » et essaie encore.';
  }
}

function confirmForceLock(stepIdx) {
  pendingForceStep = stepIdx;
  document.getElementById('force-step-num').textContent = stepIdx + 1;
  document.getElementById('force-modal').classList.add('open');
}
function closeForceModal() {
  document.getElementById('force-modal').classList.remove('open');
  pendingForceStep = null;
}
function executeForceLock() {
  if (pendingForceStep === null) return;
  const s = pendingForceStep;
  state.locksUnlocked[s] = true;
  state.locksForced[s] = true;
  const fb = document.getElementById(`lock-fb-${s}`);
  fb.className = 'feedback warn show';
  fb.textContent = '⚠️ Cadenas forcé manuellement. Cette action apparaîtra dans le Code Bilan.';
  closeForceModal();
  updateStepperUI();
  saveState();
}

/* =========================================================================
   ÉTAPE 1 : CAHIER DES CHARGES (APERÇU DYNAMIQUE AMÉLIORÉ)
   ========================================================================= */
function checkStep1Reqs() {
  const expected = ['usage', 'dim', 'ergo', 'env'];
  let allOk = true;
  expected.forEach((exp, i) => {
    const val = document.getElementById(`req-sel-${i}`).value;
    const row = document.getElementById(`req-row-${i}`);
    const ok = (val === exp);
    row.classList.toggle('ok', ok);
    if (!ok) allOk = false;
  });
  setCheck(0, 0, allOk);
  checkStep1Global();
}

function updateStep1Sim() {
  const angle = parseInt(document.getElementById('s1-angle').value, 10);
  const slot = parseInt(document.getElementById('s1-slot').value, 10);
  const mass = parseInt(document.getElementById('s1-mass').value, 10);

  document.getElementById('s1-angle-val').textContent = angle + '°';
  document.getElementById('s1-slot-val').textContent = slot + ' mm';
  document.getElementById('s1-mass-val').textContent = mass + ' g';

  const okAngle = angle >= 60 && angle <= 70;
  const okSlot = slot >= 12;
  const okMass = mass <= 40;
  const allParamsOk = okAngle && okSlot && okMass;

  // Update 3 pills
  const pAng = document.getElementById('pill-angle');
  const pSlot = document.getElementById('pill-slot');
  const pMass = document.getElementById('pill-mass');
  pAng.className = 'cdcf-pill ' + (okAngle ? 'ok' : 'bad');
  pSlot.className = 'cdcf-pill ' + (okSlot ? 'ok' : 'bad');
  pMass.className = 'cdcf-pill ' + (okMass ? 'ok' : 'bad');
  document.getElementById('pill-angle-val').textContent = `${angle}° ${okAngle ? '✅' : '❌'}`;
  document.getElementById('pill-slot-val').textContent = `${slot} mm ${okSlot ? '✅' : '❌'}`;
  document.getElementById('pill-mass-val').textContent = `${mass} g ${okMass ? '✅' : '❌'}`;

  // Banner
  const bannerBg = document.getElementById('cdcf-banner-bg');
  const statusTxt = document.getElementById('svg-cdcf-status');
  if (allParamsOk) {
    bannerBg.setAttribute('fill', '#d1fae5');
    bannerBg.setAttribute('stroke', '#6ee7b7');
    statusTxt.setAttribute('fill', '#065f46');
    statusTxt.textContent = '✅ Support 100 % conforme au Cahier des Charges';
  } else {
    bannerBg.setAttribute('fill', '#fee2e2');
    bannerBg.setAttribute('stroke', '#fca5a5');
    statusTxt.setAttribute('fill', '#dc2626');
    const errs = [];
    if (!okAngle) errs.push('Angle');
    if (!okSlot) errs.push('Fente');
    if (!okMass) errs.push('Masse');
    statusTxt.textContent = '❌ Non conforme : ' + errs.join(' • ');
  }

  // Geometry parameters for dynamic stand
  const deskY = 186;
  const pivotX = 148;
  const wallT = 6 + ((mass - 20) / 40) * 14; // visual wall thickness 6..20px
  const slotPx = slot * 2.1; // visual slot width
  const rad = angle * Math.PI / 180;
  const backLen = 96;

  // Target green wedge (60° to 70° from horizontal right)
  const rWedge = 58;
  const a60 = 60 * Math.PI / 180;
  const a70 = 70 * Math.PI / 180;
  const wx1 = pivotX + Math.cos(a60) * rWedge;
  const wy1 = deskY - wallT - Math.sin(a60) * rWedge;
  const wx2 = pivotX + Math.cos(a70) * rWedge;
  const wy2 = deskY - wallT - Math.sin(a70) * rWedge;
  document.getElementById('cdcf-target-zone').setAttribute(
    'd',
    `M ${pivotX} ${deskY - wallT} L ${wx1.toFixed(1)} ${wy1.toFixed(1)} A ${rWedge} ${rWedge} 0 0 0 ${wx2.toFixed(1)} ${wy2.toFixed(1)} Z`
  );

  // Stand backrest top coordinates
  const topX = pivotX + Math.cos(rad) * backLen;
  const topY = (deskY - wallT) - Math.sin(rad) * backLen;
  const nx = Math.sin(rad) * wallT;
  const ny = Math.cos(rad) * wallT;

  const lipX = pivotX - slotPx;
  const baseRight = Math.max(238, pivotX + 75);
  const standFill = allParamsOk ? '#a7f3d0' : (okMass ? '#bfdbfe' : '#fecaca');
  const standStroke = allParamsOk ? '#059669' : (okMass ? '#1d4ed8' : '#dc2626');

  // Stand polygon: front lip -> base -> right end -> backrest
  const standPath = `
    M ${(lipX - wallT).toFixed(1)} ${(deskY - 26).toFixed(1)}
    L ${lipX.toFixed(1)} ${(deskY - 26).toFixed(1)}
    L ${lipX.toFixed(1)} ${(deskY - wallT).toFixed(1)}
    L ${pivotX.toFixed(1)} ${(deskY - wallT).toFixed(1)}
    L ${topX.toFixed(1)} ${topY.toFixed(1)}
    L ${(topX + nx).toFixed(1)} ${(topY + ny).toFixed(1)}
    L ${(pivotX + nx + 6).toFixed(1)} ${(deskY - wallT).toFixed(1)}
    L ${baseRight.toFixed(1)} ${(deskY - wallT).toFixed(1)}
    L ${baseRight.toFixed(1)} ${deskY}
    L ${(lipX - wallT).toFixed(1)} ${deskY}
    Z
  `;
  document.getElementById('cdcf-stand-group').innerHTML = `
    <path d="${standPath}" fill="${standFill}" stroke="${standStroke}" stroke-width="2" stroke-linejoin="round"/>
    <text x="${((lipX + baseRight)/2).toFixed(0)}" y="${deskY - 3}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">Paroi PLA (~${mass} g)</text>
  `;

  // Phone with protective case (12 mm -> 25.2 px thick)
  const phoneThick = 12 * 2.1;
  const phoneLen = 108;
  // Angle of phone resting against backrest
  const rotDeg = 90 - angle;
  const phoneLiftY = okSlot ? 0 : -14; // if slot too narrow, phone cannot enter!
  const phoneStroke = okSlot ? '#38bdf8' : '#ef4444';

  document.getElementById('cdcf-phone-group').innerHTML = `
    <g transform="translate(${(pivotX - 4).toFixed(1)}, ${(deskY - wallT + phoneLiftY).toFixed(1)}) rotate(${rotDeg.toFixed(1)})">
      <rect x="${(-phoneThick).toFixed(1)}" y="${-phoneLen}" width="${phoneThick.toFixed(1)}" height="${phoneLen}" rx="4" fill="#0f172a" stroke="${phoneStroke}" stroke-width="2"/>
      <line x1="${(-phoneThick + 4).toFixed(1)}" y1="${-phoneLen + 8}" x2="${(-phoneThick + 4).toFixed(1)}" y2="-8" stroke="#38bdf8" stroke-width="2" opacity="0.8"/>
      <text x="${(-phoneThick/2).toFixed(1)}" y="${-phoneLen/2}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#e2e8f0" transform="rotate(-90, ${(-phoneThick/2).toFixed(1)}, ${-phoneLen/2})">Smartphone 12mm</text>
    </g>
    ${!okSlot ? `<text x="${(lipX - 4).toFixed(0)}" y="${deskY - 34}" text-anchor="end" font-size="9" font-weight="800" fill="#dc2626">Coincé ! (&lt;12mm)</text>` : ''}
  `;

  // Angle arc & Slot dimension arrows
  const arcR = 40;
  const ax = pivotX + Math.cos(rad) * arcR;
  const ay = (deskY - wallT) - Math.sin(rad) * arcR;
  const dimY = deskY - wallT - 12;
  document.getElementById('cdcf-dims-group').innerHTML = `
    <path d="M ${(pivotX + arcR).toFixed(1)} ${(deskY - wallT).toFixed(1)} A ${arcR} ${arcR} 0 0 0 ${ax.toFixed(1)} ${ay.toFixed(1)}" fill="none" stroke="${okAngle ? '#059669' : '#dc2626'}" stroke-width="2"/>
    <text x="${(pivotX + arcR + 6).toFixed(1)}" y="${(deskY - wallT - 18).toFixed(1)}" font-size="11" font-weight="800" fill="${okAngle ? '#059669' : '#dc2626'}">${angle}°</text>
    <text x="${(wx1 + 6).toFixed(1)}" y="${(wy1 - 2).toFixed(1)}" font-size="8.5" font-weight="700" fill="#059669">Cible 60–70°</text>
    <line x1="${lipX.toFixed(1)}" y1="${dimY}" x2="${pivotX.toFixed(1)}" y2="${dimY}" stroke="${okSlot ? '#059669' : '#dc2626'}" stroke-width="1.8"/>
    <text x="${((lipX + pivotX)/2).toFixed(1)}" y="${dimY - 4}" text-anchor="middle" font-size="9" font-weight="800" fill="${okSlot ? '#059669' : '#dc2626'}">${slot}mm</text>
  `;

  setCheck(0, 1, allParamsOk);
  checkStep1Global();
}

function checkStep1Global() {
  const both = state.checks[0][0] && state.checks[0][1];
  setCheck(0, 2, both);
}

/* =========================================================================
   ÉTAPE 2 : CROQUIS & ESQUISSE
   ========================================================================= */
function selectSketch(idx) {
  const fb = document.getElementById('sk-fb');
  for (let i = 0; i < 3; i++) {
    const c = document.getElementById(`sk-card-${i}`);
    c.classList.remove('selected', 'good', 'bad');
  }
  const chosen = document.getElementById(`sk-card-${idx}`);
  if (idx === 2) {
    chosen.classList.add('good');
    fb.className = 'feedback ok show';
    fb.textContent = '✅ Bien vu ! L\'Esquisse C est stable, monobloc, légère (32 g) et intègre le passage câble.';
    setCheck(1, 0, true);
  } else if (idx === 0) {
    chosen.classList.add('bad');
    fb.className = 'feedback err show';
    fb.textContent = '❌ L\'Esquisse A a une base trop étroite : le smartphone risque de basculer en arrière.';
  } else {
    chosen.classList.add('bad');
    fb.className = 'feedback err show';
    fb.textContent = '❌ L\'Esquisse B comporte 5 pièces et dépasse largement la masse maximale du CdCF (40 g).';
  }
}

function checkStep2Annos() {
  const expected = ['angle', 'butee', 'cable', 'base'];
  const labels = {
    angle: 'Dossier 65°',
    butee: 'Butée anti-glisse',
    cable: 'Encoche USB',
    base: 'Base stable'
  };
  let allOk = true;
  expected.forEach((exp, i) => {
    const val = document.getElementById(`anno-${i}`).value;
    const lbl = document.getElementById(`lbl-anno-${i}`);
    if (val === exp) {
      lbl.textContent = '✓ ' + labels[val];
    } else {
      lbl.textContent = val ? '✗ ?' : '?';
      allOk = false;
    }
  });
  setCheck(1, 1, allOk);
}

/* =========================================================================
   ÉTAPE 3 : PLAN, POINTS DE VUE & COTATION
   ========================================================================= */
function selectPlanView(view) {
  state.viewsSeen[view] = true;
  ['face', 'profil', 'dessus'].forEach(v => {
    document.getElementById(`vtab-${v}`).classList.toggle('active', v === view);
  });

  const svg = document.getElementById('svg-plan-views');
  if (view === 'face') {
    svg.innerHTML = `
      <text x="150" y="18" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e3a8a">VUE DE FACE — Montre la largeur et l'encoche USB</text>
      <!-- Outer body -->
      <rect x="90" y="38" width="120" height="96" fill="#dbeafe" stroke="#1e3a8a" stroke-width="2.2"/>
      <!-- Front lip horizontal line -->
      <line x1="90" y1="106" x2="210" y2="106" stroke="#1e3a8a" stroke-width="1.8"/>
      <!-- USB notch -->
      <rect x="132" y="106" width="36" height="28" fill="#ffffff" stroke="#1e3a8a" stroke-width="2"/>
      <!-- Cotation: Largeur 60 -->
      <line x1="90" y1="26" x2="90" y2="36" stroke="#0f172a" stroke-width="1"/>
      <line x1="210" y1="26" x2="210" y2="36" stroke="#0f172a" stroke-width="1"/>
      <line x1="90" y1="30" x2="210" y2="30" stroke="#ef4444" stroke-width="1.6"/>
      <text x="150" y="28" text-anchor="middle" font-size="11" font-weight="800" fill="#ef4444">60</text>
      <!-- Cotation: Hauteur 75 -->
      <line x1="214" y1="38" x2="232" y2="38" stroke="#0f172a" stroke-width="1"/>
      <line x1="214" y1="134" x2="232" y2="134" stroke="#0f172a" stroke-width="1"/>
      <line x1="226" y1="38" x2="226" y2="134" stroke="#ef4444" stroke-width="1.6"/>
      <text x="234" y="90" font-size="11" font-weight="800" fill="#ef4444">75</text>
      <!-- Cotation: Encoche USB 18 -->
      <line x1="132" y1="138" x2="132" y2="154" stroke="#0f172a" stroke-width="1"/>
      <line x1="168" y1="138" x2="168" y2="154" stroke="#0f172a" stroke-width="1"/>
      <line x1="132" y1="148" x2="168" y2="148" stroke="#059669" stroke-width="1.8"/>
      <text x="150" y="164" text-anchor="middle" font-size="10.5" font-weight="800" fill="#059669">Encoche USB : 18</text>
    `;
  } else if (view === 'profil') {
    svg.innerHTML = `
      <text x="150" y="18" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e3a8a">VUE DE PROFIL — Montre l'angle 65°, la fente 12 et la profondeur 80</text>
      <!-- L-shaped angled profile -->
      <path d="M 70 135 L 230 135 L 230 120 L 135 120 L 182 40 L 166 32 L 116 120 L 88 120 L 88 100 L 70 100 Z" fill="#dbeafe" stroke="#1e3a8a" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Cotation: Profondeur 80 -->
      <line x1="70" y1="140" x2="70" y2="156" stroke="#0f172a" stroke-width="1"/>
      <line x1="230" y1="140" x2="230" y2="156" stroke="#0f172a" stroke-width="1"/>
      <line x1="70" y1="150" x2="230" y2="150" stroke="#ef4444" stroke-width="1.6"/>
      <text x="150" y="164" text-anchor="middle" font-size="11" font-weight="800" fill="#ef4444">80</text>
      <!-- Cotation: Fente 12 -->
      <line x1="88" y1="90" x2="116" y2="90" stroke="#059669" stroke-width="1.8"/>
      <text x="102" y="85" text-anchor="middle" font-size="10.5" font-weight="800" fill="#059669">12</text>
      <!-- Cotation: Angle 65° -->
      <path d="M 178 120 A 42 42 0 0 0 156 84" fill="none" stroke="#2563eb" stroke-width="2"/>
      <text x="184" y="100" font-size="11.5" font-weight="800" fill="#2563eb">65°</text>
    `;
  } else {
    svg.innerHTML = `
      <text x="150" y="18" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e3a8a">VUE DE DESSUS — Montre l'encombrement au sol (80 × 60)</text>
      <!-- Top projection -->
      <rect x="70" y="42" width="160" height="90" fill="#dbeafe" stroke="#1e3a8a" stroke-width="2.2"/>
      <!-- Projected backrest fold -->
      <line x1="115" y1="42" x2="115" y2="132" stroke="#1e3a8a" stroke-width="1.5" stroke-dasharray="4 3"/>
      <line x1="175" y1="42" x2="175" y2="132" stroke="#1e3a8a" stroke-width="1.5"/>
      <!-- USB notch visible from top -->
      <rect x="70" y="74" width="18" height="26" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.8"/>
      <!-- Cotation: 80 -->
      <line x1="70" y1="138" x2="70" y2="154" stroke="#0f172a" stroke-width="1"/>
      <line x1="230" y1="138" x2="230" y2="154" stroke="#0f172a" stroke-width="1"/>
      <line x1="70" y1="148" x2="230" y2="148" stroke="#ef4444" stroke-width="1.6"/>
      <text x="150" y="164" text-anchor="middle" font-size="11" font-weight="800" fill="#ef4444">80</text>
      <!-- Cotation: 60 -->
      <line x1="234" y1="42" x2="252" y2="42" stroke="#0f172a" stroke-width="1"/>
      <line x1="234" y1="132" x2="252" y2="132" stroke="#0f172a" stroke-width="1"/>
      <line x1="246" y1="42" x2="246" y2="132" stroke="#ef4444" stroke-width="1.6"/>
      <text x="254" y="91" font-size="11" font-weight="800" fill="#ef4444">60</text>
    `;
  }

  const allViewsSeen = state.viewsSeen.face && state.viewsSeen.profil && state.viewsSeen.dessus;
  setCheck(2, 0, allViewsSeen);
}

function checkStep3Cotation() {
  const expected = ['profil', 'face', '3d'];
  let allOk = true;
  expected.forEach((exp, i) => {
    const val = document.getElementById(`cq-sel-${i}`).value;
    const ok = (val === exp);
    document.getElementById(`cq-row-${i}`).classList.toggle('ok', ok);
    if (!ok) allOk = false;
  });
  setCheck(2, 1, allOk);
}

function setPlanScale(factor, label) {
  state.scalesTested[label] = true;
  document.getElementById('m-scale').textContent = label;
  const drawn = Math.round(80 * factor);
  document.getElementById('m-drawn').textContent = `${drawn} mm`;

  ['sc-btn-05', 'sc-btn-1', 'sc-btn-2'].forEach(id => {
    document.getElementById(id).className = 'btn btn-outline btn-sm';
  });
  const activeId = factor === 0.5 ? 'sc-btn-05' : (factor === 1 ? 'sc-btn-1' : 'sc-btn-2');
  document.getElementById(activeId).className = 'btn btn-primary btn-sm';

  const w = Math.round(100 * factor);
  const x = 140 - w / 2;
  document.getElementById('scale-rect').setAttribute('x', x);
  document.getElementById('scale-rect').setAttribute('width', w);
  document.getElementById('dim-l1').setAttribute('x1', x);
  document.getElementById('dim-l1').setAttribute('x2', x);
  document.getElementById('dim-l2').setAttribute('x1', x + w);
  document.getElementById('dim-l2').setAttribute('x2', x + w);
  document.getElementById('dim-bar').setAttribute('x1', x);
  document.getElementById('dim-bar').setAttribute('x2', x + w);

  document.getElementById('scale-info').textContent = `Échelle ${label} → Trait dessiné = ${drawn} mm (Cote réelle = 80)`;

  const allTested = state.scalesTested['1:2'] && state.scalesTested['1:1'] && state.scalesTested['2:1'];
  setCheck(2, 2, allTested);
}

/* =========================================================================
   ÉTAPE 4 : MOTEUR DE RENDU 3D INTERACTIF (CANVAS 3D + ÉCLAIRAGE + .STL)
   ========================================================================= */
const cam3D = {
  yaw: -0.62,
  pitch: 0.42,
  dragging: false,
  lastX: 0,
  lastY: 0,
  autoRotate: false,
  animId: null
};

function initCao3DInteractions() {
  const canvas = document.getElementById('canvas-cao-3d');
  if (!canvas) return;

  const onDown = (x, y) => {
    cam3D.dragging = true;
    cam3D.lastX = x;
    cam3D.lastY = y;
  };
  const onMove = (x, y) => {
    if (!cam3D.dragging) return;
    const dx = x - cam3D.lastX;
    const dy = y - cam3D.lastY;
    cam3D.lastX = x;
    cam3D.lastY = y;
    cam3D.yaw += dx * 0.011;
    cam3D.pitch = Math.max(-1.2, Math.min(1.25, cam3D.pitch + dy * 0.011));
    renderCAO3D();
  };
  const onUp = () => { cam3D.dragging = false; };

  canvas.addEventListener('mousedown', e => onDown(e.clientX, e.clientY));
  window.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
  window.addEventListener('mouseup', onUp);

  canvas.addEventListener('touchstart', e => {
    if (e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  canvas.addEventListener('touchmove', e => {
    if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  canvas.addEventListener('touchend', onUp);
}

function setCaoCamera(preset, btnEl) {
  document.querySelectorAll('.viewport-hud-bottom .cam-btn').forEach(b => {
    if (b.id !== 'cao-autorot-btn') b.classList.remove('active');
  });
  if (btnEl) btnEl.classList.add('active');
  if (preset === 'iso') { cam3D.yaw = -0.62; cam3D.pitch = 0.42; }
  else if (preset === 'front') { cam3D.yaw = -Math.PI / 2; cam3D.pitch = 0.08; }
  else if (preset === 'side') { cam3D.yaw = 0; cam3D.pitch = 0.05; }
  else if (preset === 'top') { cam3D.yaw = -0.4; cam3D.pitch = 1.25; }
  renderCAO3D();
}

function toggleCaoAutoRotate() {
  cam3D.autoRotate = !cam3D.autoRotate;
  document.getElementById('cao-autorot-btn').classList.toggle('active', cam3D.autoRotate);
  if (cam3D.autoRotate) {
    const loop = () => {
      if (!cam3D.autoRotate) return;
      if (!cam3D.dragging) {
        cam3D.yaw += 0.012;
        renderCAO3D();
      }
      cam3D.animId = requestAnimationFrame(loop);
    };
    loop();
  } else if (cam3D.animId) {
    cancelAnimationFrame(cam3D.animId);
  }
}

function caoCreateSketch() {
  state.cao.sketch = true;
  document.getElementById('cao-ext').disabled = false;
  document.getElementById('cao-btn-sketch').textContent = '✓ Esquisse créée';
  document.getElementById('cao-btn-sketch').className = 'btn btn-success btn-sm';
  setCheck(3, 0, true);
  renderCAO3D();
}

function caoUpdateExtrude() {
  const val = parseInt(document.getElementById('cao-ext').value, 10);
  state.cao.extrude = val;
  document.getElementById('cao-ext-val').textContent = val + ' mm';
  const okExt = (val === 60);
  if (val >= 20) {
    document.getElementById('cao-btn-cut').disabled = false;
    document.getElementById('cao-btn-fillet').disabled = false;
  }
  setCheck(3, 1, okExt);
  checkCaoSTLReady();
  renderCAO3D();
}

function caoApplyCut() {
  state.cao.cut = true;
  document.getElementById('cao-btn-cut').className = 'btn btn-success btn-sm';
  document.getElementById('cao-btn-cut').textContent = '✓ Encoche USB';
  setCheck(3, 2, state.cao.cut && state.cao.fillet);
  checkCaoSTLReady();
  renderCAO3D();
}

function caoApplyFillet() {
  state.cao.fillet = true;
  document.getElementById('cao-btn-fillet').className = 'btn btn-success btn-sm';
  document.getElementById('cao-btn-fillet').textContent = '✓ Congés appliqués';
  setCheck(3, 2, state.cao.cut && state.cao.fillet);
  checkCaoSTLReady();
  renderCAO3D();
}

function checkCaoSTLReady() {
  const ready = state.cao.sketch && state.cao.extrude === 60 && state.cao.cut && state.cao.fillet;
  document.getElementById('cao-btn-stl').disabled = !ready;
}

function caoExportSTL() {
  state.cao.stl = true;
  document.getElementById('cao-btn-stl').textContent = '✓ support_3A.stl exporté';
  setCheck(3, 3, true);
  renderCAO3D();
}

// 3D Projection helpers
function proj3D(p, cx, cy, scale) {
  const cyaw = Math.cos(cam3D.yaw), syaw = Math.sin(cam3D.yaw);
  const cp = Math.cos(cam3D.pitch), sp = Math.sin(cam3D.pitch);
  // Rotate around Y (yaw)
  const x1 = p[0] * cyaw - p[2] * syaw;
  const z1 = p[0] * syaw + p[2] * cyaw;
  const y1 = p[1];
  // Rotate around X (pitch)
  const y2 = y1 * cp - z1 * sp;
  const z2 = y1 * sp + z1 * cp;
  const persp = 420 / (420 + z2);
  return {
    x: cx + x1 * scale * persp,
    y: cy - y2 * scale * persp,
    z: z2
  };
}

function cross3(a, b) {
  return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
}
function sub3(a, b) { return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }
function norm3(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0]/l, v[1]/l, v[2]/l];
}
function dot3(a, b) { return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; }

function buildExtrudedBlock(profile2D, z0, z1, baseRGB) {
  const faces = [];
  const n = profile2D.length;
  // Front & back caps
  const frontPts = profile2D.map(p => [p[0], p[1], z1]);
  const backPts = profile2D.map(p => [p[0], p[1], z0]).reverse();
  faces.push({ pts: frontPts, rgb: baseRGB, cap: true });
  faces.push({ pts: backPts, rgb: baseRGB, cap: true });
  // Side quads
  for (let i = 0; i < n; i++) {
    const a = profile2D[i];
    const b = profile2D[(i + 1) % n];
    faces.push({
      pts: [[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]],
      rgb: baseRGB,
      cap: false
    });
  }
  return faces;
}

function renderCAO3D() {
  const canvas = document.getElementById('canvas-cao-3d');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const cx = W * 0.5;
  const cy = H * 0.62;
  const scale = 2.05;

  ctx.clearRect(0, 0, W, H);

  // 1. 3D Ground Grid (Y = 0)
  ctx.lineWidth = 1;
  for (let g = -70; g <= 70; g += 14) {
    const p1 = proj3D([g, 0, -60], cx, cy, scale);
    const p2 = proj3D([g, 0, 60], cx, cy, scale);
    ctx.strokeStyle = g === 0 ? 'rgba(56,189,248,0.35)' : 'rgba(148,163,184,0.16)';
    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();

    const p3 = proj3D([-70, 0, g], cx, cy, scale);
    const p4 = proj3D([70, 0, g], cx, cy, scale);
    ctx.strokeStyle = g === 0 ? 'rgba(239,68,68,0.35)' : 'rgba(148,163,184,0.16)';
    ctx.beginPath(); ctx.moveTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y); ctx.stroke();
  }

  // 2. XYZ Gizmo (bottom-left)
  const gx = 38, gy = H - 36;
  const axes = [
    { v: [18, 0, 0], c: '#ef4444', l: 'X' },
    { v: [0, 18, 0], c: '#10b981', l: 'Z' },
    { v: [0, 0, 18], c: '#38bdf8', l: 'Y' }
  ];
  axes.forEach(ax => {
    const o = proj3D([0, 0, 0], gx, gy, 1);
    const e = proj3D(ax.v, gx, gy, 1);
    ctx.strokeStyle = ax.c;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(e.x, e.y); ctx.stroke();
    ctx.fillStyle = ax.c;
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText(ax.l, e.x + 3, e.y + 3);
  });

  const cap = document.getElementById('cao-caption');
  const hudMode = document.getElementById('cao-hud-mode');

  if (!state.cao.sketch) {
    cap.textContent = 'Plan vide — Crée d\'abord l\'esquisse 2D';
    hudMode.textContent = 'En attente';
    return;
  }

  // Profile 2D (centered around X=0, Y>=0)
  // Phone stand side profile: base 80mm (-40..+40), height 75mm (0..75)
  const f = state.cao.fillet ? 2.5 : 0;
  const fullProfile = [
    [-40, 0], [40, 0], [40, 10], [2, 10],
    [28, 72], [18, 75], [-8, 10], [-28, 10], [-28, 22 - f], [-40, 22 - f]
  ];
  // Profile without front lip (for USB cutout middle section)
  const cutProfile = [
    [-28, 0], [40, 0], [40, 10], [2, 10],
    [28, 72], [18, 75], [-8, 10], [-28, 10]
  ];

  const ext = state.cao.extrude;

  if (ext === 0) {
    // Draw glowing 2D sketch on Z = 0 plane
    ctx.strokeStyle = '#38bdf8';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    fullProfile.forEach((p, idx) => {
      const pr = proj3D([p[0], p[1], 0], cx, cy, scale);
      if (idx === 0) ctx.moveTo(pr.x, pr.y);
      else ctx.lineTo(pr.x, pr.y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    // Dimension label
    const d1 = proj3D([0, -8, 0], cx, cy, scale);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('80 mm (Esquisse 2D)', d1.x, d1.y);
    ctx.textAlign = 'left';

    cap.textContent = 'Esquisse 2D active — Extrude à 60 mm';
    hudMode.textContent = 'Esquisse 2D';
    return;
  }

  // Build 3D solid faces
  const halfZ = ext / 2;
  const baseRGB = state.cao.stl ? [56, 189, 248] : (state.cao.fillet ? [59, 130, 246] : [96, 165, 250]);
  let allFaces = [];

  if (state.cao.cut && ext >= 24) {
    // Split into 3 Z-segments: left solid, center with USB cutout, right solid
    const notchHalf = 9; // 18 mm USB cutout
    allFaces = allFaces.concat(buildExtrudedBlock(fullProfile, -halfZ, -notchHalf, baseRGB));
    allFaces = allFaces.concat(buildExtrudedBlock(cutProfile, -notchHalf, notchHalf, baseRGB));
    allFaces = allFaces.concat(buildExtrudedBlock(fullProfile, notchHalf, halfZ, baseRGB));
  } else {
    allFaces = buildExtrudedBlock(fullProfile, -halfZ, halfZ, baseRGB);
  }

  // Soft ground shadow
  const shPts = [
    proj3D([-42, 0, -halfZ - 2], cx, cy, scale),
    proj3D([42, 0, -halfZ - 2], cx, cy, scale),
    proj3D([42, 0, halfZ + 2], cx, cy, scale),
    proj3D([-42, 0, halfZ + 2], cx, cy, scale)
  ];
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  shPts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.closePath();
  ctx.fill();

  // Light direction (normalized)
  const lightDir = norm3([0.55, 0.85, 0.45]);

  // Project & sort faces (Painter's algorithm)
  const projected = allFaces.map(f => {
    const p2d = f.pts.map(p => proj3D(p, cx, cy, scale));
    const avgZ = p2d.reduce((acc, p) => acc + p.z, 0) / p2d.length;
    // Compute face normal in 3D
    const v1 = sub3(f.pts[1], f.pts[0]);
    const v2 = sub3(f.pts[2], f.pts[0]);
    const n = norm3(cross3(v1, v2));
    const diff = Math.abs(dot3(n, lightDir));
    const shade = 0.38 + diff * 0.62;
    return { p2d, avgZ, shade, rgb: f.rgb };
  });

  projected.sort((a, b) => b.avgZ - a.avgZ);

  projected.forEach(face => {
    const r = Math.min(255, Math.round(face.rgb[0] * face.shade));
    const g = Math.min(255, Math.round(face.rgb[1] * face.shade));
    const b = Math.min(255, Math.round(face.rgb[2] * face.shade));

    ctx.fillStyle = state.cao.stl ? `rgba(${r},${g},${b},0.88)` : `rgb(${r},${g},${b})`;
    ctx.strokeStyle = state.cao.stl ? '#e0f2fe' : (state.cao.fillet ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.55)');
    ctx.lineWidth = state.cao.stl ? 0.9 : (state.cao.fillet ? 1.1 : 1.2);
    ctx.lineJoin = state.cao.fillet ? 'round' : 'miter';

    ctx.beginPath();
    face.p2d.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // STL triangular mesh overlay
    if (state.cao.stl && face.p2d.length >= 4) {
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      for (let i = 2; i < face.p2d.length; i++) {
        ctx.moveTo(face.p2d[0].x, face.p2d[0].y);
        ctx.lineTo(face.p2d[i].x, face.p2d[i].y);
      }
      ctx.stroke();
    }
  });

  if (state.cao.stl) {
    cap.textContent = '✅ Maillage triangulaire .STL généré';
    hudMode.textContent = 'Maillage .STL';
  } else {
    cap.textContent = `Volume 3D (${ext} mm)` + (state.cao.cut ? ' • Encoche USB' : '') + (state.cao.fillet ? ' • Congés' : '');
    hudMode.textContent = state.cao.fillet ? 'Rendu lissé' : 'Volume CAO';
  }
}

/* =========================================================================
   ÉTAPE 5 : TRANCHAGE & IMPRESSION 3D
   ========================================================================= */
function updateSlicerPreview() {
  const orient = document.getElementById('s5-orient').value;
  const layer = parseFloat(document.getElementById('s5-layer').value);
  const infill = parseInt(document.getElementById('s5-infill').value, 10);
  document.getElementById('s5-infill-val').textContent = infill + ' %';

  const suppNeeded = (orient === 'upright');
  const baseGrams = 18 + Math.round(infill * 0.42) + (suppNeeded ? 11 : 0);
  const layerFactor = layer === 0.12 ? 1.65 : (layer === 0.20 ? 1.0 : 0.72);
  const mins = Math.round((35 + infill * 0.55 + (suppNeeded ? 22 : 0)) * layerFactor);

  document.getElementById('s5-time').textContent = `${Math.floor(mins/60)}h ${String(mins%60).padStart(2,'0')}m`;
  document.getElementById('s5-grams').textContent = `${baseGrams} g`;
  document.getElementById('s5-supp').textContent = suppNeeded ? '⚠️ Oui (+11 g)' : '✅ Aucun (0 g)';

  const shapeMarkup = orient === 'side'
    ? `<path d="M 70 168 L 210 168 L 210 150 L 122 150 L 165 66 L 148 58 L 100 150 L 70 135 Z" fill="${infill > 0 ? 'url(#infill-pat)' : '#0ea5e9'}" stroke="#38bdf8" stroke-width="2.5"/>`
    : `<path d="M 95 168 L 185 168 L 185 154 L 155 154 L 185 62 L 168 58 L 135 154 L 95 154 Z" fill="${infill > 0 ? 'url(#infill-pat)' : '#0ea5e9'}" stroke="#38bdf8" stroke-width="2.5"/>
       <rect x="155" y="75" width="26" height="79" fill="none" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="3 3"/>`;

  document.getElementById('printer-ghost').innerHTML = shapeMarkup;
  document.getElementById('printer-solid').innerHTML = shapeMarkup;

  const optimal = (orient === 'side' && infill === 20);
  setCheck(4, 0, optimal);

  if (!state.slicer.printed) {
    state.slicer.sliced = false;
    document.getElementById('s5-btn-print').disabled = true;
  }
}

function runSlicing() {
  const orient = document.getElementById('s5-orient').value;
  const layer = document.getElementById('s5-layer').value;
  const infill = document.getElementById('s5-infill').value;
  const consoleEl = document.getElementById('gcode-console');
  const layers = Math.round(60 / parseFloat(layer));

  consoleEl.innerHTML = `
    <div class="comment">; Fichier : support_3A.gcode (Slicer 3D)</div>
    <div class="comment">; Orientation : ${orient === 'side' ? 'Sur le côté (0 support)' : 'Debout (supports activés)'} | Couche : ${layer} mm | Infill : ${infill}% (${layers} couches)</div>
    <div><span class="cmd">G28</span> ; Mise à l'origine des axes X Y Z</div>
    <div><span class="cmd">M104 S200</span> ; Chauffe buse PLA à 200°C</div>
    <div><span class="cmd">M140 S60</span> ; Chauffe plateau à 60°C</div>
    <div><span class="cmd">G1 Z${layer} F1500</span> ; Couche 1 / ${layers}</div>
    <div><span class="cmd">G1 X120.4 Y85.2 E4.18</span> ; Dépôt filament fondu...</div>
  `;

  state.slicer.sliced = true;
  document.getElementById('s5-btn-print').disabled = false;
  setCheck(4, 1, true);
}

function runPrintSim() {
  if (!state.slicer.sliced) return;
  if (printAnimTimer) clearInterval(printAnimTimer);

  const clipRect = document.getElementById('print-clip-rect');
  const gantry = document.getElementById('printer-gantry');
  const head = document.getElementById('printer-head');
  const pctEl = document.getElementById('printer-pct');
  const consoleEl = document.getElementById('gcode-console');

  let progress = 0;
  document.getElementById('s5-btn-print').disabled = true;

  printAnimTimer = setInterval(() => {
    progress += 4;
    if (progress > 100) progress = 100;

    const h = Math.round((progress / 100) * 115);
    const yTop = 168 - h;
    clipRect.setAttribute('y', yTop);
    clipRect.setAttribute('height', h);

    const gY = Math.max(0, yTop - 51);
    gantry.setAttribute('transform', `translate(0, ${gY})`);
    const headX = 140 + Math.round(Math.sin(progress * 0.7) * 52);
    head.setAttribute('transform', `translate(${headX}, 35)`);
    pctEl.textContent = progress + ' %';

    if (progress % 20 === 0 && progress < 100) {
      const zVal = ((progress / 100) * 60).toFixed(1);
      consoleEl.innerHTML += `<div><span class="cmd">G1 Z${zVal} X${headX} E${(progress*0.9).toFixed(1)}</span> ; Progression ${progress}%</div>`;
      consoleEl.scrollTop = consoleEl.scrollHeight;
    }

    if (progress >= 100) {
      clearInterval(printAnimTimer);
      gantry.setAttribute('transform', 'translate(0, 0)');
      head.setAttribute('transform', 'translate(50, 35)');
      consoleEl.innerHTML += `<div><span class="cmd">M104 S0</span> ; Arrêt chauffe — Impression terminée !</div>`;
      consoleEl.scrollTop = consoleEl.scrollHeight;
      state.slicer.printed = true;
      document.getElementById('s5-btn-print').disabled = false;
      setCheck(4, 2, true);
    }
  }, 90);
}

/* =========================================================================
   ÉTAPE 6 : QUIZ FINAL & CODE BILAN UNIVERSEL (41 CARACTÈRES)
   ========================================================================= */
function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function initQuiz() {
  state.quizOrder = shuffleArray(QUIZ_BANK.map(q => q.id));
  state.quizIndex = 0;
  state.quizDone = false;
  state.fixedResults = new Array(CONFIG.TOTAL_QUESTIONS).fill(0);
  state.bilanCode = '';
  document.getElementById('quiz-container').style.display = 'block';
  document.getElementById('bilan-section').style.display = 'none';
  renderQuizQuestion();
  saveState();
}

function restartQuizOnly() {
  initQuiz();
  updateStepperUI();
}

function renderQuizQuestion() {
  const qId = state.quizOrder[state.quizIndex];
  const item = QUIZ_BANK[qId];
  const scoreSoFar = state.fixedResults.reduce((a, b) => a + b, 0);

  document.getElementById('quiz-step-label').textContent = `Question ${state.quizIndex + 1} / ${CONFIG.TOTAL_QUESTIONS}`;
  document.getElementById('quiz-score-live').textContent = `Score : ${scoreSoFar} / ${CONFIG.TOTAL_QUESTIONS}`;
  document.getElementById('quiz-progress-fill').style.width = `${(state.quizIndex / CONFIG.TOTAL_QUESTIONS) * 100}%`;
  document.getElementById('quiz-tag').textContent = `Notion : ${item.notion}`;
  document.getElementById('quiz-question').textContent = item.q;

  const choicesEl = document.getElementById('quiz-choices');
  choicesEl.innerHTML = '';

  const indexedChoices = shuffleArray(item.choices.map((txt, idx) => ({ txt, idx })));
  indexedChoices.forEach(ch => {
    const btn = document.createElement('button');
    btn.className = 'quiz-choice';
    btn.textContent = ch.txt;
    btn.dataset.origIdx = ch.idx;
    btn.onclick = () => selectQuizChoice(item, ch.idx, btn);
    choicesEl.appendChild(btn);
  });

  const fb = document.getElementById('quiz-fb');
  fb.className = 'feedback';
  fb.textContent = '';
  document.getElementById('quiz-next-btn').style.display = 'none';
}

function selectQuizChoice(item, origIdx, clickedBtn) {
  const buttons = document.querySelectorAll('#quiz-choices .quiz-choice');
  buttons.forEach(b => {
    b.disabled = true;
    if (parseInt(b.dataset.origIdx, 10) === item.correct) {
      b.classList.add('selected-ok');
    }
  });

  const fb = document.getElementById('quiz-fb');
  if (origIdx === item.correct) {
    state.fixedResults[item.id] = 1;
    fb.className = 'feedback ok show';
    fb.textContent = '✅ Bonne réponse ! ' + item.explain;
  } else {
    state.fixedResults[item.id] = 0;
    clickedBtn.classList.add('selected-err');
    fb.className = 'feedback err show';
    fb.textContent = '❌ Incorrect. ' + item.explain;
  }

  const scoreSoFar = state.fixedResults.reduce((a, b) => a + b, 0);
  document.getElementById('quiz-score-live').textContent = `Score : ${scoreSoFar} / ${CONFIG.TOTAL_QUESTIONS}`;

  const nextBtn = document.getElementById('quiz-next-btn');
  nextBtn.textContent = (state.quizIndex + 1 < CONFIG.TOTAL_QUESTIONS) ? 'Question suivante →' : 'Terminer et voir mon Bilan →';
  nextBtn.style.display = 'inline-flex';
  saveState();
}

function nextQuizQuestion() {
  state.quizIndex++;
  if (state.quizIndex < CONFIG.TOTAL_QUESTIONS) {
    renderQuizQuestion();
  } else {
    state.quizDone = true;
    document.getElementById('quiz-progress-fill').style.width = '100%';
    showBilanSection();
    updateStepperUI();
  }
  saveState();
}

function showBilanSection() {
  document.getElementById('quiz-container').style.display = 'none';
  document.getElementById('bilan-section').style.display = 'block';

  const score = state.fixedResults.reduce((a, b) => a + b, 0);
  const mins = Math.max(1, Math.round((Date.now() - state.startTime) / 60000));
  const forcedNums = [];
  state.locksForced.forEach((f, i) => { if (f) forcedNums.push('#' + (i + 1)); });

  document.getElementById('res-score').textContent = `${score} / ${CONFIG.TOTAL_QUESTIONS}`;
  document.getElementById('res-duration').textContent = `${mins} min`;
  document.getElementById('res-forced').textContent = forcedNums.length ? `⚠️ ${forcedNums.join(', ')}` : 'Aucun (0)';

  if (state.studentId) {
    document.getElementById('student-id-input').value = state.studentId;
  }
  if (state.bilanCode) {
    document.getElementById('bilan-code-text').textContent = state.bilanCode;
    document.getElementById('bilan-len').textContent = state.bilanCode.length;
    document.getElementById('bilan-output-wrap').style.display = 'block';
  }
}

/* =========================================================================
   MOTEUR CRYPTOGRAPHIQUE UNIVERSEL (41 CARACTÈRES)
   ========================================================================= */
function _sig4(payload) {
  let h1 = 0x5f3759df ^ 0x1a2b3c4d;
  let h2 = 0x9e3779b9;
  const s = payload + '|' + String.fromCharCode(52, 65, 45, 85, 78, 73, 86, 35, 57, 55, 42);
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ (c + i * 17), 0x85ebca6b);
    h1 = (h1 << 7) | (h1 >>> 25);
    h2 = (h2 << 11) | (h2 >>> 21);
  }
  let val = ((h1 ^ h2) >>> 0) % 390625;
  let out = '';
  for (let i = 0; i < 4; i++) {
    out = SAFE_ALPHA[val % 25] + out;
    val = Math.floor(val / 25);
  }
  return out;
}

function bitsToHex4_(bitsStr) {
  const padded16 = bitsStr.padEnd(16, '0').slice(0, 16);
  return parseInt(padded16, 2).toString(16).toUpperCase().padStart(4, '0');
}

function hex4ToBits_(hex4, nbQ) {
  return parseInt(hex4, 16).toString(2).padStart(16, '0').slice(0, nbQ);
}

function randomSalt(len) {
  let out = '';
  for (let i = 0; i < len; i++) {
    out += SAFE_ALPHA[Math.floor(Math.random() * SAFE_ALPHA.length)];
  }
  return out;
}

function sanitizeStudentId(el) {
  el.value = el.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
}

function generateBilanCode() {
  const id = state.studentId;
  const errEl = document.getElementById('id-error');

  if (!/^[A-Z0-9]{4}$/.test(id) || MissionCore.isReservedStudentId(id)) {
    errEl.textContent = '⚠️ Ton identifiant doit contenir exactement 4 caractères alphanumériques majuscules (A-Z, 0-9).';
    errEl.style.display = 'block';
    return;
  }
  errEl.style.display = 'none';

  const score = state.fixedResults.reduce((a, b) => a + b, 0);
  const score2 = String(score).padStart(2, '0');
  const nbQ2 = String(CONFIG.TOTAL_QUESTIONS).padStart(2, '0');
  const mins = Math.min(99, Math.max(1, Math.round((Date.now() - state.startTime) / 60000)));
  const duree2 = String(mins).padStart(2, '0');

  const bitsStr = state.fixedResults.map(v => (v ? '1' : '0')).join('');
  const rep4 = bitsToHex4_(bitsStr);

  let forceMask = 0;
  for (let s = 0; s < CONFIG.LOCK_COUNT; s++) {
    if (state.locksForced[s]) forceMask |= (1 << s);
  }
  const forcedHex2 = forceMask.toString(16).toUpperCase().padStart(2, '0');

  const now = new Date();
  const jjhhmm = String(now.getDate()).padStart(2, '0')
               + String(now.getHours()).padStart(2, '0')
               + String(now.getMinutes()).padStart(2, '0');
  const sel4 = randomSalt(4);

  const core = `${CONFIG.MISSION_ID}-${id}-${score2}-${nbQ2}-${duree2}-${rep4}-${forcedHex2}-${jjhhmm}-${sel4}`;
  const code = `${core}-${_sig4(core)}`;

  state.studentId = id;
  state.bilanCode = code;
  saveState();

  document.getElementById('bilan-code-text').textContent = code;
  document.getElementById('bilan-len').textContent = code.length;
  document.getElementById('bilan-output-wrap').style.display = 'block';
}

function copyBilanCode() {
  const code = document.getElementById('bilan-code-text').textContent;
  const btn = document.getElementById('copy-bilan-btn');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(() => {
      btn.textContent = '✅ Code copié !';
      setTimeout(() => { btn.textContent = '📋 Copier le Code Bilan'; }, 2200);
    }).catch(() => fallbackCopy(code, btn));
  } else {
    fallbackCopy(code, btn);
  }
}

function fallbackCopy(text, btn) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  btn.textContent = '✅ Code copié !';
  setTimeout(() => { btn.textContent = '📋 Copier le Code Bilan'; }, 2200);
}

/* =========================================================================
   MODE PROF & DÉCODEUR DE CLASSE
   ========================================================================= */
function openProfModal() {
  document.getElementById('prof-modal').classList.add('open');
  document.getElementById('prof-pwd-err').classList.remove('show');
  if (profMode) {
    document.getElementById('prof-login-view').style.display = 'none';
    document.getElementById('prof-auth-view').style.display = 'block';
  } else {
    document.getElementById('prof-login-view').style.display = 'block';
    document.getElementById('prof-auth-view').style.display = 'none';
    setTimeout(() => document.getElementById('prof-pwd-input').focus(), 80);
  }
}

function closeProfModal() {
  document.getElementById('prof-modal').classList.remove('open');
}

function loginProf() {
  const val = document.getElementById('prof-pwd-input').value.trim();
  if (val === CONFIG.TEACHER_PWD) {
    profMode = true;
    document.getElementById('prof-pwd-input').value = '';
    document.getElementById('prof-login-view').style.display = 'none';
    document.getElementById('prof-auth-view').style.display = 'block';
    document.getElementById('prof-banner').classList.add('active');
    updateStepperUI();
  } else {
    document.getElementById('prof-pwd-err').classList.add('show');
  }
}

function exitProfMode() {
  profMode = false;
  document.getElementById('prof-banner').classList.remove('active');
  closeProfModal();
  updateStepperUI();
}

function switchProfTab(tab) {
  ['decoder', 'pilot'].forEach(t => {
    document.getElementById(`tab-btn-${t}`).classList.toggle('active', t === tab);
    document.getElementById(`tab-${t}`).classList.toggle('active', t === tab);
  });
}

function profUnlockAll() {
  if (!state.started) {
    state.studentId = 'PROF';
    state.started = true;
    state.startTime = Date.now();
    document.getElementById('start-gate').classList.add('hidden');
    document.getElementById('header-student-id').textContent = 'PROF';
  }
  state.locksUnlocked = [true, true, true, true, true];
  state.locksForced = [false, false, false, false, false];
  Object.keys(state.checks).forEach(k => {
    state.checks[k] = state.checks[k].map(() => true);
  });
  syncAllChecksUI();
  updateStepperUI();
  saveState();
  const fb = document.getElementById('pilot-fb');
  fb.textContent = '✅ Toutes les étapes et cadenas ont été débloqués.';
  fb.classList.add('show');
}

window.startImportedMission = (studentId) => {
  const cleanId = StudentId.sanitize(studentId);
  if (cleanId.length !== 4 || MissionCore.isReservedStudentId(cleanId)) {
    throw new Error("Identifiant élève invalide.");
  }
  state.studentId = cleanId;
  state.started = true;
  state.startTime = Date.now();
  document.getElementById('header-student-id').textContent = cleanId;
  const bilanId = document.getElementById('student-id-input');
  bilanId.value = cleanId;
  bilanId.readOnly = true;
  document.getElementById('start-gate').classList.add('hidden');
  goToStep(state.currentStep);
  saveState();
};

function runImportedQuizDemo() {
  profMode = true;
  if (!state.started) profUnlockAll();
  state.quizDone = true;
  state.quizOrder = [];
  state.quizIndex = CONFIG.TOTAL_QUESTIONS;
  state.fixedResults = new Array(CONFIG.TOTAL_QUESTIONS).fill(0);
  state.bilanCode = '';
  goToStep(5);
  showBilanSection();
}

window.getImportedCompletedLocks = () =>
  state.locksUnlocked.flatMap((unlocked, index) => unlocked ? [index + 1] : []);

document.addEventListener('mission-prof-mode-change', (event) => {
  profMode = Boolean(event.detail?.active);
  updateStepperUI();
});

function profResetAll() {
  StorageManager.clearProgress(ACTIVITY_STATE_ID);
  location.reload();
}

function decodeSingleCode(code) {
  const re = /^([345][A-Z])-([A-Z0-9]{4})-(\d{2})-(\d{2})-(\d{2})-([0-9A-F]{4})-([0-9A-F]{2})-(\d{6})-([A-Z0-9]{4})-([A-Z0-9]{4})$/;
  const m = code.match(re);
  if (!m || code.length !== 41) {
    return { valid: false, reason: 'Format invalide (41 car. attendus)' };
  }
  const [, mission, studentId, scoreS, totalS, durS, rep4, forcedHex2, jjhhmm, sel4, cle4] = m;
  const core = `${mission}-${studentId}-${scoreS}-${totalS}-${durS}-${rep4}-${forcedHex2}-${jjhhmm}-${sel4}`;
  const expectedCle = _sig4(core);

  if (mission !== CONFIG.MISSION_ID) {
    return { valid: false, reason: `Mauvaise mission (${mission} ≠ ${CONFIG.MISSION_ID})` };
  }
  if (cle4 !== expectedCle) {
    return { valid: false, reason: 'Signature corrompue / code falsifié' };
  }

  const score = parseInt(scoreS, 10);
  const total = parseInt(totalS, 10);
  const duration = parseInt(durS, 10);
  const bits = hex4ToBits_(rep4, total);
  const forceMask = parseInt(forcedHex2, 16);

  const qResults = [];
  let bitCount = 0;
  for (let i = 0; i < total; i++) {
    const ok = bits[i] === '1' ? 1 : 0;
    qResults.push(ok);
    bitCount += ok;
  }
  if (bitCount !== score || total !== CONFIG.TOTAL_QUESTIONS) {
    return { valid: false, reason: 'Incohérence score / réponses' };
  }

  const forcedList = [];
  for (let s = 0; s < CONFIG.LOCK_COUNT; s++) {
    if ((forceMask & (1 << s)) !== 0) forcedList.push(s + 1);
  }

  const tsFormatted = `J${jjhhmm.slice(0,2)} ${jjhhmm.slice(2,4)}h${jjhhmm.slice(4,6)}`;
  return {
    valid: true,
    code,
    mission,
    studentId,
    score,
    total,
    note20: ((score / total) * 20).toFixed(1),
    duration,
    tsFormatted,
    salt: sel4,
    forcedList,
    qResults
  };
}

function decodeClassCodes() {
  const raw = document.getElementById('decoder-input').value.trim();
  if (!raw) return;

  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const codeRegex = /([345][A-Z])-([A-Z0-9]{4})-(\d{2})-(\d{2})-(\d{2})-([0-9A-F]{4})-([0-9A-F]{2})-(\d{6})-([A-Z0-9]{4})-([A-Z0-9]{4})/i;

  const seenSalts = new Map();
  const rows = [];

  lines.forEach((line, idx) => {
    const match = line.match(codeRegex);
    let label = `Ligne ${idx + 1}`;
    let code = line.toUpperCase();

    if (match) {
      code = match[0].toUpperCase();
      const prefix = line.slice(0, match.index).replace(/[:;\-,\t]+$/, '').trim();
      if (prefix) label = prefix;
    }

    const res = decodeSingleCode(code);
    const alerts = [];
    if (res.valid) {
      if (seenSalts.has(res.salt)) {
        alerts.push({ type: 'dup', text: `Doublon (ligne ${seenSalts.get(res.salt)})` });
      } else {
        seenSalts.set(res.salt, idx + 1);
      }
      if (res.duration <= 1) {
        alerts.push({ type: 'warn', text: 'Trop rapide (< 2 min)' });
      }
      if (res.forcedList.length > 0) {
        alerts.push({ type: 'warn', text: `Forçage : #${res.forcedList.join(',#')}` });
      }
    }
    rows.push({ label, rawCode: code, res, alerts });
  });

  lastDecodedRows = rows;
  renderDecoderResults(rows);
}

function renderDecoderResults(rows) {
  const tbody = document.getElementById('decoder-tbody');
  tbody.innerHTML = '';

  let validCount = 0;
  let scoreSum = 0;
  let anomalyCount = 0;
  const qHits = new Array(CONFIG.TOTAL_QUESTIONS).fill(0);

  rows.forEach(row => {
    const tr = document.createElement('tr');
    if (!row.res.valid) {
      anomalyCount++;
      tr.innerHTML = `
        <td><strong>${escapeHtml(row.label)}</strong></td>
        <td>—</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td>
        <td><span class="tag tag-err">❌ ${escapeHtml(row.res.reason)}</span></td>
        <td>—</td>
      `;
    } else {
      validCount++;
      scoreSum += row.res.score;
      row.res.qResults.forEach((v, i) => { qHits[i] += v; });
      if (row.alerts.length > 0) anomalyCount++;

      const alertHtml = row.alerts.length === 0
        ? `<span class="tag tag-ok">✅ Valide</span>`
        : row.alerts.map(a => `<span class="tag tag-${a.type}">${escapeHtml(a.text)}</span>`).join(' ');

      const qIcons = row.res.qResults.map(v => v ? '🟢' : '🔴').join('');
      const forcedTxt = row.res.forcedList.length ? `⚠️ #${row.res.forcedList.join(', #')}` : '0';

      tr.innerHTML = `
        <td><strong>${escapeHtml(row.label)}</strong></td>
        <td><code>${row.res.studentId}</code></td>
        <td><strong>${row.res.score} / ${row.res.total}</strong></td>
        <td>${row.res.note20} / 20</td>
        <td>${row.res.duration} min</td>
        <td>${row.res.tsFormatted}</td>
        <td>${forcedTxt}</td>
        <td>${alertHtml}</td>
        <td style="letter-spacing:1px;">${qIcons}</td>
      `;
    }
    tbody.appendChild(tr);
  });

  const avg = validCount > 0 ? (scoreSum / validCount).toFixed(1) : '—';
  document.getElementById('decoder-summary').innerHTML = `
    <div class="metric-pill"><small>Codes valides</small><strong>${validCount} / ${rows.length}</strong></div>
    <div class="metric-pill"><small>Moyenne classe</small><strong>${avg} / ${CONFIG.TOTAL_QUESTIONS}</strong></div>
    <div class="metric-pill"><small>Alertes / Anomalies</small><strong>${anomalyCount}</strong></div>
  `;

  const qStatsEl = document.getElementById('decoder-qstats');
  qStatsEl.innerHTML = '';
  QUIZ_BANK.forEach((q, i) => {
    const pct = validCount > 0 ? Math.round((qHits[i] / validCount) * 100) : 0;
    const color = pct >= 75 ? '#10b981' : (pct >= 50 ? '#f59e0b' : '#ef4444');
    qStatsEl.innerHTML += `
      <div class="stat-row">
        <span><strong>Q${i+1}</strong> · ${escapeHtml(q.notion)}</span>
        <div class="stat-bar-bg"><div class="stat-bar-fill" style="width:${pct}%;background:${color};"></div></div>
        <strong style="text-align:right;color:${color};">${pct} %</strong>
      </div>
    `;
  });

  document.getElementById('decoder-results').style.display = 'block';
  document.getElementById('btn-export-csv').disabled = rows.length === 0;
}

function exportDecoderCSV() {
  if (!lastDecodedRows.length) return;
  const headers = ['Eleve', 'ID', 'Valide', 'Score', 'Total', 'Note_20', 'Duree_min', 'Horodatage', 'Cadenas_Forces', 'Alertes', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8'];
  const csvLines = [headers.join(';')];

  lastDecodedRows.forEach(r => {
    if (!r.res.valid) {
      csvLines.push([r.label, '', 'NON', '', '', '', '', '', '', r.res.reason, '', '', '', '', '', '', '', ''].map(csvCell).join(';'));
    } else {
      const alertsStr = r.alerts.map(a => a.text).join(' | ') || 'OK';
      const forcedStr = r.res.forcedList.join(',');
      const cells = [
        r.label, r.res.studentId, 'OUI', r.res.score, r.res.total, r.res.note20,
        r.res.duration, r.res.tsFormatted, forcedStr, alertsStr,
        ...r.res.qResults
      ];
      csvLines.push(cells.map(csvCell).join(';'));
    }
  });

  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `resultats_mission_${CONFIG.MISSION_ID}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function csvCell(v) {
  const s = String(v ?? '');
  return '"' + s.replace(/"/g, '""') + '"';
}

function loadSampleCodes() {
  const makeSample = (id, bitsStr, forceMask, dur, ts, salt) => {
    const score = bitsStr.split('').reduce((acc, b) => acc + parseInt(b, 10), 0);
    const core = `${CONFIG.MISSION_ID}-${id}-${String(score).padStart(2,'0')}-${String(CONFIG.TOTAL_QUESTIONS).padStart(2,'0')}-${String(dur).padStart(2,'0')}-${bitsToHex4_(bitsStr)}-${forceMask.toString(16).toUpperCase().padStart(2,'0')}-${ts}-${salt}`;
    return `${core}-${_sig4(core)}`;
  };
  const c1 = makeSample('LEAL', '11111111', 0x00, 14, '131025', 'K7M2');
  const c2 = makeSample('THOM', '10111010', 0x04, 11, '131031', 'P4X9');
  const c3 = makeSample('INES', '11101111', 0x00, 1,  '131033', 'R8V3');
  const c4 = c1.replace('-08-08-', '-05-08-');
  document.getElementById('decoder-input').value = [
    `DUPONT Léa : ${c1}`,
    `MARTIN Thomas : ${c2}`,
    `BERNARD Inès : ${c3}`,
    `MOREAU Lucas (copié) : ${c1}`,
    `PETIT Enzo (altéré) : ${c4}`
  ].join('\n');
  decodeClassCodes();
}

function clearDecoder() {
  document.getElementById('decoder-input').value = '';
  document.getElementById('decoder-results').style.display = 'none';
  document.getElementById('btn-export-csv').disabled = true;
  lastDecodedRows = [];
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

function syncAllChecksUI() {
  Object.keys(state.checks).forEach(s => {
    state.checks[s].forEach((val, i) => {
      const el = document.getElementById(`chk-${s}-${i}`);
      if (el) {
        el.classList.toggle('checked', val);
        el.querySelector('.chk-icon').textContent = val ? '✓' : '';
      }
    });
  });
}

/* =========================================================================
   INITIALISATION & CHRONOMÈTRE
   ========================================================================= */
function updateTimer() {
  const sec = Math.max(0, Math.floor((Date.now() - state.startTime) / 1000));
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  document.getElementById('hdr-timer').textContent = `${m}:${s}`;
}

window.addEventListener('DOMContentLoaded', () => {
  loadState();
  syncAllChecksUI();
  updateStep1Sim();
  selectPlanView('face');
  initCao3DInteractions();
  renderCAO3D();
  updateSlicerPreview();
  goToStep(state.currentStep);
  updateTimer();
  setInterval(updateTimer, 1000);
});
