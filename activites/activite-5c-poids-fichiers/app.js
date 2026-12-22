/* ============================================================================
   CONFIGURATION MISSION & CONSTANTES UNIVERSELLES
   ============================================================================ */
const MISSION_ID = '5C';
const MISSION_TITLE = 'Mission 5C — Pourquoi une photo pèse plus lourd qu\'un texte ?';
const TOTAL_STEPS = 4; // 3 missions à cadenas + 1 mission finale Quiz & Bilan
const TOTAL_QUESTIONS = 8;
const SAFE_ALPHA = '23456789ACDEFHJKMNPRTVWXY';
const PROF_PWD = 'profdetech';
const LOG_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbwm-XjvASA3tqWjXWfFTK1WFuIf4EEeB1AqVQA9QC1OjGLNwjMxm1OdEWkDR2Gi5uE/exec';
const LOG_SKIP_PROF_MODE = true;

/* ============================================================================
   ETAT GLOBAL
   ============================================================================ */
let missionStarted = false;
let currentStudentId = '';
let startTime = 0;
let currentStep = 1;
let maxUnlockedStep = 1;
const completedSteps = new Set();
const forcedLocks = new Set();
let profMode = false;
let quizLocked = false;
let generatedBilanCode = '';

// Suivi des checklists des missions 1 à 3
const m1ExploredUnits = new Set(['o']);
const m1ExploredFiles = new Set(['text']);
let m2TestedPhoto = false;
let m2TestedVideo4K = false;
let m3TestedRle = false;
let m3TestedJpeg = false;

/* ============================================================================
   UTILITAIRES : TOAST, NORMALISATION ID, CRYPTO & SIGNATURE 41 CARACTERES
   ============================================================================ */
let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

function normalizeStudentId(raw) {
  return String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4);
}

function pad2(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function bitsToHex4(bitsStr) {
  const padded = String(bitsStr || '').padEnd(16, '0').slice(0, 16);
  return parseInt(padded, 2).toString(16).toUpperCase().padStart(4, '0');
}

function forcedSetToHex2(setObj) {
  let mask = 0;
  setObj.forEach(num => {
    if (num >= 1 && num <= 8) mask |= (1 << (num - 1));
  });
  return mask.toString(16).toUpperCase().padStart(2, '0');
}

function randomSel4() {
  let out = '';
  if (window.crypto && window.crypto.getRandomValues) {
    const arr = new Uint32Array(4);
    window.crypto.getRandomValues(arr);
    for (let i = 0; i < 4; i++) out += SAFE_ALPHA[arr[i] % 25];
  } else {
    for (let i = 0; i < 4; i++) out += SAFE_ALPHA[Math.floor(Math.random() * 25)];
  }
  return out;
}

function _sig4(payload) {
  return MissionCore.signature(payload);
}

function buildBilanCode({ missionId, idEleve, score, nbQ, dureeMin, bitsStr, forcedSet, dateObj, sel4 }) {
  const d = dateObj || new Date();
  const jjhhmm = pad2(d.getDate()) + pad2(d.getHours()) + pad2(d.getMinutes());
  const durClamped = Math.max(1, Math.min(99, Math.round(dureeMin)));
  const rep4 = bitsToHex4(bitsStr);
  const forced2 = forcedSetToHex2(forcedSet);
  const salt = sel4 || randomSel4();
  const core = [
    missionId,
    idEleve,
    pad2(score),
    pad2(nbQ),
    pad2(durClamped),
    rep4,
    forced2,
    jjhhmm,
    salt
  ].join('-');
  const cle4 = _sig4(core);
  return core + '-' + cle4;
}

function getMasteryInfo(pct) {
  if (pct >= 85) {
    return {
      code: 'TBM',
      label: 'TBM — Très bonne maîtrise',
      bg: '#dcfce7', color: '#14532d', circle: '#15803d',
      comment: 'Excellent travail ! Tu sais parfaitement expliquer le poids des fichiers, l\'impact de la définition et le rôle de la compression.'
    };
  }
  if (pct >= 60) {
    return {
      code: 'MS',
      label: 'MS — Maîtrise satisfaisante',
      bg: '#dbeafe', color: '#1e3a8a', circle: '#1d4ed8',
      comment: 'Très bon parcours ! L\'essentiel des notions est acquis. Consulte les points à revoir pour viser le 100 %.'
    };
  }
  if (pct >= 35) {
    return {
      code: 'MF',
      label: 'MF — Maîtrise fragile',
      bg: '#fef3c7', color: '#92400e', circle: '#d97706',
      comment: 'Tu es sur la bonne voie, mais plusieurs notions méritent d\'être consolidées. Tu peux retourner manipuler le simulateur et retenter le quiz !'
    };
  }
  return {
    code: 'MI',
    label: 'MI — Maîtrise insuffisante',
    bg: '#fee2e2', color: '#7f1d1d', circle: '#dc2626',
    comment: 'Ne te décourage pas ! Relis les encadrés « À retenir » et refais les expériences des missions 1 à 3 avant de retenter le quiz.'
  };
}

/* ============================================================================
   JOURNALISATION GOOGLE SHEETS (APPS SCRIPT)
   ============================================================================ */
function getPageFileName() {
  const seg = (location.pathname || '').split('/').pop();
  return seg || '5C_mission_poids_qualite_fichiers_5e.html';
}

function sendSheetLog(payload) {
  if (ProfMode.isDemo() || ProfMode.isLocalDebugSession()) return;
  if (!LOG_WEBAPP_URL) return;
  if (LOG_SKIP_PROF_MODE && profMode && !payload._forceTest) return;
  try {
    const cleanPayload = Object.assign({}, payload);
    delete cleanPayload._forceTest;
    fetch(LOG_WEBAPP_URL, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(cleanPayload)
    }).catch(() => {});
  } catch (e) {}
}

/* ============================================================================
   IDENTIFICATION OBLIGATOIRE & DEMARRAGE
   ============================================================================ */
const idInput = document.getElementById('student-id-input');
const startBtn = document.getElementById('start-mission-btn');
const idHelper = document.getElementById('id-helper-text');

idInput.addEventListener('input', () => {
  const norm = normalizeStudentId(idInput.value);
  if (idInput.value !== norm) idInput.value = norm;
  const len = norm.length;
  startBtn.disabled = (len !== 4);
  if (len === 4) {
    idHelper.textContent = 'Identifiant prêt (4 / 4 caractères) ✓';
    idHelper.classList.add('ok');
  } else {
    idHelper.textContent = `${len} / 4 caractères saisis (lettres A-Z et chiffres 0-9)`;
    idHelper.classList.remove('ok');
  }
});

idInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !startBtn.disabled) launchMissionWithId();
});

startBtn.addEventListener('click', launchMissionWithId);

function launchMissionWithId() {
  const cleanId = normalizeStudentId(idInput.value);
  if (cleanId.length !== 4) return;

  currentStudentId = cleanId;
  missionStarted = true;
  startTime = Date.now();

  document.getElementById('start-gate').style.display = 'none';
  document.getElementById('student-id-pill').textContent = `ID : ${currentStudentId}`;
  document.getElementById('hero-status').classList.add('visible');
  document.getElementById('global-progress-wrap').classList.add('visible');
  document.getElementById('stepper-bar').classList.add('visible');

  // Log 1 : connexion (onglet web_connexion)
  sendSheetLog({
    type: 'connexion',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: getPageFileName(),
    userAgent: navigator.userAgent,
    idEleve: currentStudentId,
    evenement: 'DEMARRAGE'
  });

  goStep(1);
  updateStepperAndProgress();
  document.getElementById('modal-objectives').classList.add('open');
}

document.getElementById('close-obj-btn').addEventListener('click', () => {
  document.getElementById('modal-objectives').classList.remove('open');
});
document.getElementById('open-obj-btn').addEventListener('click', () => {
  document.getElementById('modal-objectives').classList.add('open');
});

/* ============================================================================
   NAVIGATION PAR ETAPES & PROGRESSION GLOBALE
   ============================================================================ */
function updateStepperAndProgress() {
  const doneCount = completedSteps.size;
  const pct = Math.round((doneCount / TOTAL_STEPS) * 100);
  document.getElementById('global-progress-label').textContent = `Progression : ${pct} % (${doneCount} / ${TOTAL_STEPS} missions)`;
  document.getElementById('global-progress-fill').style.width = `${pct}%`;

  for (let s = 1; s <= TOTAL_STEPS; s++) {
    const btn = document.getElementById(`step-btn-${s}`);
    const ico = document.getElementById(`step-ico-${s}`);
    btn.classList.remove('locked', 'unlocked', 'current', 'completed');

    const isDone = completedSteps.has(s);
    const isUnlocked = (s <= maxUnlockedStep) || profMode;

    if (!isUnlocked) {
      btn.classList.add('locked');
      ico.textContent = '🔒';
    } else {
      if (isDone) {
        btn.classList.add('completed');
        ico.textContent = '✓';
      } else {
        btn.classList.add('unlocked');
        ico.textContent = String(s);
      }
      if (s === currentStep) btn.classList.add('current');
    }
  }
}

function goStep(stepNum) {
  if (!missionStarted && !profMode) return;
  if (stepNum > maxUnlockedStep && !profMode) {
    showToast(`Mission ${stepNum} verrouillée ! Débloque d'abord le Cadenas ${stepNum - 1}.`);
    return;
  }
  currentStep = stepNum;
  for (let s = 1; s <= TOTAL_STEPS; s++) {
    document.getElementById(`mission-${s}`).classList.toggle('active', s === stepNum);
  }
  updateStepperAndProgress();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (stepNum === 2) drawMainSimulator();
  if (stepNum === 3) drawCompressionCanvas();
}

document.querySelectorAll('.step-pill').forEach(btn => {
  btn.addEventListener('click', () => goStep(Number(btn.dataset.step)));
});

function completeLock(lockNum, wasForced) {
  completedSteps.add(lockNum);
  if (wasForced) forcedLocks.add(lockNum);
  if (maxUnlockedStep < lockNum + 1) maxUnlockedStep = lockNum + 1;

  const box = document.getElementById(`cadenasBox${lockNum}`);
  const tag = document.getElementById(`cadenasTag${lockNum}`);
  const notice = document.getElementById(`cadenasNotice${lockNum}`);
  const chk = document.getElementById(`m${lockNum}-chk-lock`);
  const nextBar = document.getElementById(`nextBar${lockNum}`);
  const forceBtn = document.getElementById(`forceLock${lockNum}Btn`);

  box.classList.remove('unlocked-ready');
  box.classList.add('solved');
  tag.textContent = wasForced
    ? `🔓 Cadenas ${lockNum} • Forcé (secours)`
    : `🔓 Cadenas ${lockNum} • Déverrouillé ✓`;
  if (notice) notice.style.display = 'none';
  if (chk) {
    chk.classList.add('done');
    chk.textContent = wasForced ? `✓ Cadenas ${lockNum} forcé` : `✓ Cadenas ${lockNum} ouvert`;
  }
  if (nextBar) nextBar.classList.add('show');
  if (forceBtn) forceBtn.style.display = 'none';

  updateStepperAndProgress();
}

function handleForceLock(lockNum) {
  if (completedSteps.has(lockNum)) return;
  const ok = window.confirm(
    `Tu es sur le point de forcer le Cadenas ${lockNum}.\n\n` +
    `Cette action débloquera la mission suivante, mais le forçage du Cadenas ${lockNum} sera enregistré dans ton Code Bilan.\n\n` +
    `Confirmer le forçage ?`
  );
  if (!ok) return;

  completeLock(lockNum, true);
  const fbIds = { 1: 'orderFeedback', 2: 'labFeedback', 3: 'compFeedback' };
  const fb = document.getElementById(fbIds[lockNum]);
  if (fb) {
    fb.textContent = `Cadenas ${lockNum} forcé (mode secours). Ce forçage est noté dans ton Code Bilan. Tu peux passer à la mission suivante.`;
    fb.className = 'feedback-msg show warn';
  }
  showToast(`Cadenas ${lockNum} forcé — Mission ${lockNum + 1} débloquée.`);
}

document.getElementById('forceLock1Btn').addEventListener('click', () => handleForceLock(1));
document.getElementById('forceLock2Btn').addEventListener('click', () => handleForceLock(2));
document.getElementById('forceLock3Btn').addEventListener('click', () => handleForceLock(3));

/* ============================================================================
   MISSION 1 : ECHELLE DES UNITES, LOUPE & CADENAS 1
   ============================================================================ */
function refreshMission1Checklist() {
  const uCount = m1ExploredUnits.size;
  const fCount = m1ExploredFiles.size;
  const uOk = uCount >= 3;
  const fOk = fCount >= 3;

  const chkU = document.getElementById('m1-chk-units');
  chkU.textContent = `${uOk ? '✓' : '○'} Explorer au moins 3 unités (${Math.min(uCount, 3)} / 3)`;
  chkU.classList.toggle('done', uOk);

  const chkF = document.getElementById('m1-chk-files');
  chkF.textContent = `${fOk ? '✓' : '○'} Inspecter au moins 3 fichiers sous la loupe (${Math.min(fCount, 3)} / 3)`;
  chkF.classList.toggle('done', fOk);

  if (uOk && fOk && !completedSteps.has(1)) {
    document.getElementById('checkOrderBtn').disabled = false;
    document.getElementById('cadenasNotice1').style.display = 'none';
    document.getElementById('cadenasBox1').classList.add('unlocked-ready');
    document.getElementById('cadenasTag1').textContent = '🔑 Défi Cadenas 1 • Prêt à déverrouiller';
  }
}

const unitInfo = {
  o: {
    html: '<strong>1 octet (o)</strong> permet de mémoriser <strong>1 seul caractère</strong> (une lettre comme <code>A</code>, un chiffre ou un espace).',
    analogy: 'Analogie : 1 grain de sable'
  },
  ko: {
    html: '<strong>1 kilooctet (Ko) ≈ 1 000 octets</strong> : c\'est environ une petite page de texte (1 000 caractères).',
    analogy: 'Analogie : 1 poignée de sable'
  },
  mo: {
    html: '<strong>1 mégaoctet (Mo) ≈ 1 000 Ko (1 million d\'octets)</strong> : c\'est l\'ordre de grandeur d\'une photo de smartphone ou d\'1 minute de musique MP3.',
    analogy: 'Analogie : 1 gros seau de sable'
  },
  go: {
    html: '<strong>1 gigaoctet (Go) ≈ 1 000 Mo (1 milliard d\'octets)</strong> : c\'est l\'ordre de grandeur d\'un film HD, d\'un gros jeu ou de centaines de photos. Une clé USB courante fait 32 Go.',
    analogy: 'Analogie : 1 camion rempli de sable !'
  }
};

document.querySelectorAll('.unit-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.unit-card').forEach(c => c.classList.remove('active'));
    card.classList.add('active');
    const u = card.dataset.unit;
    m1ExploredUnits.add(u);
    const info = unitInfo[u];
    document.getElementById('unitDetail').innerHTML = `<div>${info.html}</div><div style="font-size:0.86rem; color:#cbd5e1;">${info.analogy}</div>`;
    refreshMission1Checklist();
  });
});

const inspectorData = {
  text: {
    weight: '≈ 2 Ko (2 000 octets)',
    title: '1 page de texte brut (≈ 2 000 caractères)',
    desc: 'L\'ordinateur n\'a besoin de mémoriser qu\'un code simple pour chaque lettre, chiffre et espace. Pas de couleurs complexes ni de grille de pixels.',
    why: 'Pourquoi c\'est très léger ? Peu d\'informations différentes à stocker !',
    ratio: 'Poids sur une clé 32 Go : minuscule (16 000 000 pages tiennent sur 32 Go !)',
    bar: 3,
    svg: `<svg viewBox="0 0 260 180" width="260" height="180" aria-label="Schéma texte et caractères">
      <rect x="20" y="15" width="115" height="150" rx="8" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.5"/>
      <line x1="35" y1="40" x2="120" y2="40" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round"/>
      <line x1="35" y1="58" x2="112" y2="58" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>
      <line x1="35" y1="76" x2="118" y2="76" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>
      <line x1="35" y1="94" x2="100" y2="94" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>
      <line x1="35" y1="112" x2="115" y2="112" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>
      <circle cx="190" cy="88" r="52" fill="#ffffff" stroke="#0f766e" stroke-width="3"/>
      <text x="190" y="72" text-anchor="middle" font-size="13" font-weight="700" fill="#0f766e">Sous la loupe</text>
      <text x="190" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="#0f172a">B o n j o u r</text>
      <text x="190" y="116" text-anchor="middle" font-size="11" fill="#475569">1 lettre = 1 octet</text>
      <line x1="120" y1="58" x2="145" y2="70" stroke="#0f766e" stroke-width="2" stroke-dasharray="4 3"/>
    </svg>`
  },
  audio: {
    weight: '≈ 3 Mo (3 000 Ko)',
    title: '1 chanson MP3 de 3 minutes',
    desc: 'Pour enregistrer de la musique, le son est découpé en milliers de petits échantillons chaque seconde afin de reproduire la voix et les instruments.',
    why: '1 chanson pèse déjà autant que 1 500 pages de texte !',
    ratio: 'Poids sur une clé 32 Go : environ 10 600 chansons MP3.',
    bar: 22,
    svg: `<svg viewBox="0 0 260 180" width="260" height="180" aria-label="Schéma onde sonore">
      <rect x="16" y="25" width="228" height="130" rx="12" fill="#f0fdfa" stroke="#0f766e" stroke-width="2.5"/>
      <g fill="#0f766e">
        <rect x="35" y="78" width="8" height="24" rx="4"/><rect x="51" y="58" width="8" height="64" rx="4"/>
        <rect x="67" y="42" width="8" height="96" rx="4"/><rect x="83" y="65" width="8" height="50" rx="4"/>
        <rect x="99" y="50" width="8" height="80" rx="4"/><rect x="115" y="38" width="8" height="104" rx="4"/>
        <rect x="131" y="60" width="8" height="60" rx="4"/><rect x="147" y="46" width="8" height="88" rx="4"/>
        <rect x="163" y="68" width="8" height="44" rx="4"/><rect x="179" y="52" width="8" height="76" rx="4"/>
        <rect x="195" y="72" width="8" height="36" rx="4"/><rect x="211" y="80" width="8" height="20" rx="4"/>
      </g>
      <text x="130" y="146" text-anchor="middle" font-size="11.5" font-weight="700" fill="#115e59">Des milliers de mesures du son / seconde</text>
    </svg>`
  },
  photo: {
    weight: '≈ 5 Mo (compressée) à 25 Mo (brute)',
    title: '1 photo 4K (8,3 millions de pixels !)',
    desc: 'Une photo est une immense mosaïque composée de millions de petits carrés colorés appelés pixels. Pour chaque pixel, il faut mémoriser sa nuance précise de rouge, vert et bleu.',
    why: '1 seule photo 4K compressée ≈ 2 500 pages de texte !',
    ratio: 'Poids sur une clé 32 Go : environ 6 400 photos 4K compressées.',
    bar: 45,
    svg: `<svg viewBox="0 0 260 180" width="260" height="180" aria-label="Schéma photo et pixels">
      <rect x="15" y="25" width="115" height="115" rx="8" fill="#dbeafe" stroke="#d97706" stroke-width="2.5"/>
      <circle cx="48" cy="55" r="14" fill="#fbbf24"/>
      <polygon points="18,138 62,78 102,138" fill="#15803d"/>
      <polygon points="65,138 100,90 128,138" fill="#166534"/>
      <rect x="146" y="25" width="100" height="100" rx="8" fill="#0f172a" stroke="#d97706" stroke-width="2.5"/>
      <g transform="translate(154,33)">
        <rect x="0" y="0" width="20" height="20" fill="#38bdf8"/><rect x="21" y="0" width="20" height="20" fill="#0ea5e9"/>
        <rect x="42" y="0" width="20" height="20" fill="#fbbf24"/><rect x="63" y="0" width="20" height="20" fill="#f59e0b"/>
        <rect x="0" y="21" width="20" height="20" fill="#0ea5e9"/><rect x="21" y="21" width="20" height="20" fill="#22c55e"/>
        <rect x="42" y="21" width="20" height="20" fill="#16a34a"/><rect x="63" y="21" width="20" height="20" fill="#0ea5e9"/>
        <rect x="0" y="42" width="20" height="20" fill="#16a34a"/><rect x="21" y="42" width="20" height="20" fill="#15803d"/>
        <rect x="42" y="42" width="20" height="20" fill="#166534"/><rect x="63" y="42" width="20" height="20" fill="#15803d"/>
        <rect x="0" y="63" width="20" height="20" fill="#15803d"/><rect x="21" y="63" width="20" height="20" fill="#166534"/>
        <rect x="42" y="63" width="20" height="20" fill="#14532d"/><rect x="63" y="63" width="20" height="20" fill="#166534"/>
      </g>
      <text x="196" y="148" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">Millions de pixels</text>
      <line x1="92" y1="78" x2="146" y2="62" stroke="#d97706" stroke-width="2" stroke-dasharray="4 3"/>
    </svg>`
  },
  video: {
    weight: '≈ 350 Mo pour 1 seule minute !',
    title: '1 vidéo 4K (30 images/seconde + audio)',
    desc: 'Une vidéo donne l\'illusion du mouvement en affichant 30 photos complètes chaque seconde ! En 1 minute (60 s), il faut stocker 1 800 images haute définition plus le son.',
    why: '1 minute de vidéo 4K ≈ 175 000 pages de texte !',
    ratio: 'Poids sur une clé 32 Go : seulement ~91 minutes au total !',
    bar: 100,
    svg: `<svg viewBox="0 0 260 180" width="260" height="180" aria-label="Schéma suite d'images vidéo">
      <rect x="18" y="32" width="95" height="68" rx="6" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/>
      <rect x="48" y="46" width="95" height="68" rx="6" fill="#ddd6fe" stroke="#6d28d9" stroke-width="2"/>
      <rect x="78" y="60" width="95" height="68" rx="6" fill="#c4b5fd" stroke="#5b21b6" stroke-width="2.5"/>
      <polygon points="116,80 116,108 142,94" fill="#4c1d95"/>
      <rect x="185" y="44" width="60" height="84" rx="8" fill="#4c1d95"/>
      <text x="215" y="75" text-anchor="middle" font-size="18" font-weight="900" fill="#fde68a">×30</text>
      <text x="215" y="95" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffffff">images</text>
      <text x="215" y="110" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ddd6fe">/ seconde</text>
      <text x="130" y="156" text-anchor="middle" font-size="11.5" font-weight="700" fill="#5b21b6">1 min = 1 800 photos + son !</text>
    </svg>`
  }
};

function renderInspector(key) {
  const d = inspectorData[key];
  document.getElementById('inspectorWeight').textContent = d.weight;
  document.getElementById('inspectorTitle').textContent = d.title;
  document.getElementById('inspectorDesc').textContent = d.desc;
  document.getElementById('inspectorWhy').textContent = d.why;
  document.getElementById('inspectorRatio').textContent = d.ratio;
  document.getElementById('inspectorBar').style.width = d.bar + '%';
  document.getElementById('inspectorSvg').innerHTML = d.svg;
}

document.querySelectorAll('.file-choice-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.file-choice-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.file;
    m1ExploredFiles.add(f);
    renderInspector(f);
    refreshMission1Checklist();
  });
});
renderInspector('text');

// Cadenas 1 : Classement
let orderPicked = [];
const orderLabels = {
  texte: 'Devoir texte (4 Ko)',
  photo: 'Photo HD (1,5 Mo)',
  musique: 'Album 10 chansons (40 Mo)',
  video: 'Film HD 1 h (1,8 Go)'
};

function refreshOrderUI() {
  const slots = document.getElementById('orderSlots');
  if (orderPicked.length === 0) {
    slots.innerHTML = '<span style="color:#64748b; font-size:0.86rem;">Clique sur les 4 fichiers ci-dessus du plus léger au plus lourd...</span>';
  } else {
    slots.innerHTML = orderPicked.map((id, i) => `<span class="slot-chip">${i + 1}. ${orderLabels[id]}</span>`).join(' <span style="font-weight:800; color:#64748b;">&lt;</span> ');
  }
  document.querySelectorAll('.order-item').forEach(btn => {
    const picked = orderPicked.includes(btn.dataset.id);
    btn.classList.toggle('picked', picked);
    btn.disabled = picked;
  });
}

document.querySelectorAll('.order-item').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!orderPicked.includes(btn.dataset.id)) {
      orderPicked.push(btn.dataset.id);
      refreshOrderUI();
    }
  });
});

document.getElementById('resetOrderBtn').addEventListener('click', () => {
  orderPicked = [];
  refreshOrderUI();
  document.getElementById('orderFeedback').className = 'feedback-msg';
});

document.getElementById('checkOrderBtn').addEventListener('click', () => {
  const fb = document.getElementById('orderFeedback');
  if (orderPicked.length < 4) {
    fb.textContent = 'Sélectionne d\'abord les 4 fichiers dans l\'ordre avant de valider !';
    fb.className = 'feedback-msg show ko';
    return;
  }
  const correct = ['texte', 'photo', 'musique', 'video'];
  if (correct.every((v, i) => orderPicked[i] === v)) {
    fb.textContent = 'Bravo ! 4 Ko < 1,5 Mo < 40 Mo < 1,8 Go. Cadenas 1 déverrouillé !';
    fb.className = 'feedback-msg show ok';
    completeLock(1, false);
  } else {
    fb.textContent = 'Pas tout à fait ! Indice : rappelle-toi que Ko < Mo < Go (1 Go = 1 000 Mo). Clique sur « Effacer » et réessaie.';
    fb.className = 'feedback-msg show ko';
  }
});

/* ============================================================================
   MISSION 2 : SIMULATEUR QUALITE PHOTO/VIDEO + CLE USB 32 GO + CADENAS 2
   ============================================================================ */
const USB_MB = 32000;
const photoSpecs = [
  { name: 'SD', label: 'SD (640 × 480)', px: '0,3 million de pixels', jpegMb: 0.15, rawMb: 0.9, grid: 18 },
  { name: 'HD', label: 'HD (1280 × 720)', px: '0,9 million de pixels', jpegMb: 0.6, rawMb: 2.8, grid: 42 },
  { name: 'Full HD', label: 'Full HD (1920 × 1080)', px: '2,1 millions de pixels', jpegMb: 1.5, rawMb: 6.2, grid: 96 },
  { name: '4K', label: '4K / Ultra HD (3840 × 2160)', px: '8,3 millions de pixels', jpegMb: 5.0, rawMb: 25.0, grid: 240 }
];
const videoSpecs = [
  { name: 'SD', label: 'SD (480p)', px: '30 images/s • Basse déf.', mbPerMin: 10, grid: 20 },
  { name: 'HD', label: 'HD (720p)', px: '30 images/s • Bonne déf.', mbPerMin: 30, grid: 48 },
  { name: 'Full HD', label: 'Full HD (1080p)', px: '30 images/s • Haute déf.', mbPerMin: 80, grid: 105 },
  { name: '4K', label: '4K (2160p)', px: '30 images/s • Très haute déf.', mbPerMin: 350, grid: 240 }
];

let simMode = 'photo';
let photoCompressed = true;

function refreshMission2Checklist() {
  const cPhoto = document.getElementById('m2-chk-photo');
  cPhoto.textContent = `${m2TestedPhoto ? '✓' : '○'} Tester la définition ou le format en Mode Photo`;
  cPhoto.classList.toggle('done', m2TestedPhoto);

  const cVid = document.getElementById('m2-chk-video');
  cVid.textContent = `${m2TestedVideo4K ? '✓' : '○'} Passer en Mode Vidéo et régler 4K + durée`;
  cVid.classList.toggle('done', m2TestedVideo4K);

  if (m2TestedPhoto && m2TestedVideo4K && !completedSteps.has(2)) {
    document.getElementById('checkLabBtn').disabled = false;
    document.getElementById('cadenasNotice2').style.display = 'none';
    document.getElementById('cadenasBox2').classList.add('unlocked-ready');
    document.getElementById('cadenasTag2').textContent = '🔑 Défi Cadenas 2 • Prêt à déverrouiller';
  }
}

function formatSize(mb) {
  if (mb < 1) return `${Math.round(mb * 1000).toLocaleString('fr-FR')} Ko`;
  if (mb < 1000) {
    const val = mb < 10 ? mb.toFixed(2).replace('.', ',') : Math.round(mb).toLocaleString('fr-FR');
    return `${val} Mo`;
  }
  return `${(mb / 1000).toFixed(2).replace('.', ',')} Go`;
}

function formatDuration(min) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h} h` : `${h} h ${m < 10 ? '0' + m : m}`;
}

function drawLandscapeScene(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  sky.addColorStop(0, '#0284c7');
  sky.addColorStop(0.65, '#38bdf8');
  sky.addColorStop(1, '#bae6fd');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.65);

  ctx.fillStyle = '#fde047';
  ctx.beginPath(); ctx.arc(w * 0.78, h * 0.22, h * 0.1, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  [[0.22,0.2,0.08],[0.27,0.18,0.1],[0.33,0.21,0.07],[0.55,0.28,0.06],[0.6,0.26,0.075]].forEach(([x,y,r]) => {
    ctx.beginPath(); ctx.arc(w*x, h*y, h*r, 0, Math.PI*2); ctx.fill();
  });

  ctx.fillStyle = '#334155';
  ctx.beginPath(); ctx.moveTo(0, h*0.64); ctx.lineTo(w*0.24, h*0.28); ctx.lineTo(w*0.48, h*0.64); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#475569';
  ctx.beginPath(); ctx.moveTo(w*0.28, h*0.64); ctx.lineTo(w*0.58, h*0.22); ctx.lineTo(w*0.88, h*0.64); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(w*0.58, h*0.22); ctx.lineTo(w*0.515, h*0.32); ctx.lineTo(w*0.56, h*0.30); ctx.lineTo(w*0.60, h*0.33); ctx.lineTo(w*0.645, h*0.31);
  ctx.closePath(); ctx.fill();

  const lake = ctx.createLinearGradient(0, h*0.62, 0, h);
  lake.addColorStop(0, '#0369a1'); lake.addColorStop(1, '#0f172a');
  ctx.fillStyle = lake; ctx.fillRect(0, h*0.62, w, h*0.38);

  ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
  ctx.fillRect(w*0.73, h*0.66, w*0.1, h*0.03);
  ctx.fillRect(w*0.75, h*0.73, w*0.07, h*0.025);
  ctx.fillRect(w*0.76, h*0.80, w*0.05, h*0.02);

  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.moveTo(w*0.34, h*0.74); ctx.lineTo(w*0.48, h*0.74); ctx.lineTo(w*0.45, h*0.80); ctx.lineTo(w*0.36, h*0.80); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(w*0.41, h*0.73); ctx.lineTo(w*0.41, h*0.52); ctx.lineTo(w*0.47, h*0.73); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath(); ctx.moveTo(w*0.40, h*0.73); ctx.lineTo(w*0.40, h*0.57); ctx.lineTo(w*0.35, h*0.73); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#15803d';
  ctx.beginPath(); ctx.moveTo(0, h*0.72); ctx.quadraticCurveTo(w*0.18, h*0.65, w*0.28, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#0f172a'; ctx.fillRect(w*0.06, h*0.78, w*0.14, h*0.11);
  ctx.fillStyle = '#ffffff'; ctx.font = `bold ${Math.max(8, Math.round(h*0.055))}px sans-serif`;
  ctx.fillText('TECH', w*0.075, h*0.855);
}

function drawMainSimulator() {
  const canvas = document.getElementById('simCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const zoom = document.getElementById('zoomToggle').checked;

  let spec, fileMb;
  if (simMode === 'photo') {
    const idx = Number(document.getElementById('photoDefSlider').value);
    spec = photoSpecs[idx];
    fileMb = photoCompressed ? spec.jpegMb : spec.rawMb;
    document.getElementById('photoDefLabel').textContent = spec.label;
    document.getElementById('photoCompLabel').textContent = photoCompressed ? 'JPEG (Compressée)' : 'Brute (Non compressée)';
    document.getElementById('canvasDefBadge').textContent = `PHOTO ${spec.label}`;
    document.getElementById('canvasExtraBadge').textContent = spec.px;
  } else {
    const idx = Number(document.getElementById('videoDefSlider').value);
    const dur = Number(document.getElementById('videoDurSlider').value);
    spec = videoSpecs[idx];
    fileMb = spec.mbPerMin * dur;
    document.getElementById('videoDefLabel').textContent = spec.label;
    document.getElementById('videoDurLabel').textContent = formatDuration(dur);
    document.getElementById('canvasDefBadge').textContent = `VIDÉO ${spec.label} • ${formatDuration(dur)}`;
    document.getElementById('canvasExtraBadge').textContent = spec.px;
    document.getElementById('videoFramesInfo').textContent =
      `Nombre total d'images stockées : ${(dur * 60 * 30).toLocaleString('fr-FR')} images (+ piste audio)`;

    if (idx === 3 && dur >= 60) {
      m2TestedVideo4K = true;
      refreshMission2Checklist();
    }
  }

  const off = document.createElement('canvas');
  const offW = spec.grid;
  const offH = Math.round(offW * (H / W));
  off.width = offW; off.height = offH;
  drawLandscapeScene(off.getContext('2d'), offW, offH);

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, W, H);
  if (zoom) {
    ctx.drawImage(off, offW * 0.28, offH * 0.45, offW * 0.28, offH * 0.36, 0, 0, W, H);
    if (spec.grid <= 48) {
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1;
      const stepX = W / (offW * 0.28), stepY = H / (offH * 0.36);
      for (let x = 0; x < W; x += stepX) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += stepY) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    }
  } else {
    ctx.drawImage(off, 0, 0, W, H);
  }

  if (simMode === 'video' && !zoom) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(W / 2 - 10, H / 2 - 14); ctx.lineTo(W / 2 - 10, H / 2 + 14); ctx.lineTo(W / 2 + 15, H / 2); ctx.closePath(); ctx.fill();
  }

  const pctOfUsb = (fileMb / USB_MB) * 100;
  const copies = Math.floor(USB_MB / fileMb);
  const pagesText = Math.round((fileMb * 1000) / 2);

  document.getElementById('fileSizeBig').textContent = formatSize(fileMb);
  document.getElementById('fileSizeDetail').textContent =
    `Soit environ ${Math.round(fileMb * 1000).toLocaleString('fr-FR')} Ko • ${pctOfUsb < 0.01 ? '< 0,01' : pctOfUsb.toFixed(pctOfUsb < 1 ? 2 : 1).replace('.', ',')} % de la clé USB`;
  document.getElementById('equivTextInfo').innerHTML =
    `Équivalent texte : 1 fichier comme celui-ci ≈ <strong>${pagesText.toLocaleString('fr-FR')} pages</strong> de texte (à 2 Ko/page) !`;

  const usbBox = document.getElementById('usbBox');
  const usbFill = document.getElementById('usbFill');
  const usbPercentLabel = document.getElementById('usbPercentLabel');
  const usbBarText = document.getElementById('usbBarText');
  const usbDots = document.getElementById('usbDots');

  if (fileMb > USB_MB) {
    usbBox.classList.add('overflow');
    document.getElementById('usbCopiesBig').textContent = '0 exemplaire (Trop lourd !)';
    document.getElementById('usbCopiesSub').textContent =
      `Ce fichier (${formatSize(fileMb)}) dépasse les 32 Go de la clé USB ! Il faudrait ${(fileMb / USB_MB).toFixed(1).replace('.', ',')} clés USB.`;
    usbFill.style.width = '100%';
    usbPercentLabel.textContent = `${Math.round(pctOfUsb)} % (Débordement !)`;
    usbBarText.textContent = '⚠️ Espace insuffisant sur 32 Go !';
    usbDots.innerHTML = '<span style="color:#b91c1c; font-weight:800; font-size:0.84rem;">Astuce : baisse la définition (ex: Full HD) ou raccourcis la vidéo pour la faire rentrer.</span>';
  } else {
    usbBox.classList.remove('overflow');
    const unitLabel = simMode === 'photo' ? (copies > 1 ? 'photos' : 'photo') : (copies > 1 ? 'vidéos' : 'vidéo');
    document.getElementById('usbCopiesBig').textContent = `≈ ${copies.toLocaleString('fr-FR')} ${unitLabel}`;
    document.getElementById('usbCopiesSub').textContent = 'tiennent sur une seule clé USB de 32 Go.';
    usbFill.style.width = `${Math.max(2, Math.min(100, pctOfUsb))}%`;
    usbPercentLabel.textContent = `1 fichier = ${pctOfUsb < 0.1 ? '< 0,1' : pctOfUsb.toFixed(1).replace('.', ',')} %`;
    usbBarText.textContent = `1 fichier occupe ${pctOfUsb < 1 ? 'moins de 1 %' : pctOfUsb.toFixed(1).replace('.', ',') + ' %'} de la clé`;

    const dotsToShow = Math.min(copies, 45);
    let dotsHtml = '';
    for (let i = 0; i < dotsToShow; i++) dotsHtml += `<span class="mini-dot ${simMode === 'video' ? 'vid' : ''}"></span>`;
    if (copies > 45) dotsHtml += `<span style="font-size:0.78rem; font-weight:700; color:#475569; margin-left:4px;">+ ${(copies - 45).toLocaleString('fr-FR')} autres...</span>`;
    usbDots.innerHTML = dotsHtml;
  }
}

document.getElementById('modePhotoBtn').addEventListener('click', () => {
  simMode = 'photo';
  document.getElementById('modePhotoBtn').classList.add('active');
  document.getElementById('modeVideoBtn').classList.remove('active');
  document.getElementById('photoControls').style.display = 'block';
  document.getElementById('videoControls').style.display = 'none';
  drawMainSimulator();
});

document.getElementById('modeVideoBtn').addEventListener('click', () => {
  simMode = 'video';
  document.getElementById('modeVideoBtn').classList.add('active');
  document.getElementById('modePhotoBtn').classList.remove('active');
  document.getElementById('photoControls').style.display = 'none';
  document.getElementById('videoControls').style.display = 'block';
  drawMainSimulator();
});

document.getElementById('compJpegBtn').addEventListener('click', () => {
  photoCompressed = true;
  m2TestedPhoto = true;
  document.getElementById('compJpegBtn').classList.add('active');
  document.getElementById('compRawBtn').classList.remove('active');
  drawMainSimulator();
  refreshMission2Checklist();
});

document.getElementById('compRawBtn').addEventListener('click', () => {
  photoCompressed = false;
  m2TestedPhoto = true;
  document.getElementById('compRawBtn').classList.add('active');
  document.getElementById('compJpegBtn').classList.remove('active');
  drawMainSimulator();
  refreshMission2Checklist();
});

document.getElementById('photoDefSlider').addEventListener('input', () => {
  m2TestedPhoto = true;
  drawMainSimulator();
  refreshMission2Checklist();
});

['videoDefSlider', 'videoDurSlider', 'zoomToggle'].forEach(id => {
  document.getElementById(id).addEventListener('input', drawMainSimulator);
});

document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById('videoDurSlider').value = btn.dataset.dur;
    drawMainSimulator();
  });
});

document.getElementById('checkLabBtn').addEventListener('click', () => {
  const checked = document.querySelector('input[name="labChallenge"]:checked');
  const fb = document.getElementById('labFeedback');
  if (!checked) {
    fb.textContent = 'Choisis une réponse après avoir testé dans le simulateur !';
    fb.className = 'feedback-msg show ko';
    return;
  }
  if (checked.value === 'b') {
    fb.textContent = 'Exactement ! Une vidéo 4K consomme environ 350 Mo par minute : en 90 min on arrive déjà à 31,5 Go, et à 100 min (35 Go) elle dépasse les 32 Go ! Cadenas 2 déverrouillé !';
    fb.className = 'feedback-msg show ok';
    completeLock(2, false);
  } else {
    fb.textContent = 'Ce n\'est pas ce que montre le simulateur ! En Mode Vidéo 4K, compare bien 90 min puis 100 min.';
    fb.className = 'feedback-msg show ko';
  }
});

/* ============================================================================
   MISSION 3 : COMPRESSION INTERACTIVE & CADENAS 3
   ============================================================================ */
function refreshMission3Checklist() {
  const cRle = document.getElementById('m3-chk-rle');
  cRle.textContent = `${m3TestedRle ? '✓' : '○'} Tester la compression SANS perte (RLE)`;
  cRle.classList.toggle('done', m3TestedRle);

  const cJpeg = document.getElementById('m3-chk-jpeg');
  cJpeg.textContent = `${m3TestedJpeg ? '✓' : '○'} Faire varier le curseur JPEG (AVEC perte)`;
  cJpeg.classList.toggle('done', m3TestedJpeg);

  if (m3TestedRle && m3TestedJpeg && !completedSteps.has(3)) {
    document.getElementById('checkCompMissionBtn').disabled = false;
    document.getElementById('cadenasNotice3').style.display = 'none';
    document.getElementById('cadenasBox3').classList.add('unlocked-ready');
    document.getElementById('cadenasTag3').textContent = '🔑 Défi Cadenas 3 • Prêt à déverrouiller';
  }
}

let rleCompressed = false;
document.getElementById('toggleRleBtn').addEventListener('click', () => {
  rleCompressed = !rleCompressed;
  m3TestedRle = true;
  const out = document.getElementById('rleOutput');
  const btn = document.getElementById('toggleRleBtn');
  if (rleCompressed) {
    out.innerHTML = 'Compressé (6 infos seulement !) : <strong>6B 4V 2R</strong> → 50 % de place gagnée sans rien perdre !';
    btn.textContent = 'Décompresser (revenir à l\'original)';
  } else {
    out.textContent = 'Non compressé (12 infos) : B B B B B B V V V V R R';
    btn.textContent = 'Compresser sans perte';
  }
  refreshMission3Checklist();
});

const jpegLevels = [
  { q: '10 %', ko: '45 Ko', grid: 18, msg: '<strong>Trop compressé :</strong> fichier minuscule (45 Ko), mais gros blocs visibles et image très floue !' },
  { q: '30 %', ko: '110 Ko', grid: 34, msg: '<strong>Compression forte :</strong> très léger, mais les petits détails deviennent baveux.' },
  { q: '60 %', ko: '240 Ko', grid: 66, msg: '<strong>Compression moyenne :</strong> parfait pour envoyer rapidement sur un téléphone ou un site web.' },
  { q: '85 %', ko: '420 Ko', grid: 120, msg: '<strong>Bon équilibre :</strong> l\'image reste nette à l\'œil nu tout en pesant 6 fois moins lourd qu\'une image brute.' },
  { q: '100 %', ko: '2 400 Ko (2,4 Mo)', grid: 220, msg: '<strong>Quasi aucune compression :</strong> qualité maximale, mais le fichier est très lourd.' }
];

function drawCompressionCanvas() {
  const val = Number(document.getElementById('jpegSlider').value) - 1;
  const lvl = jpegLevels[val];
  document.getElementById('jpegQualityVal').textContent = `Qualité ${lvl.q} • ${lvl.ko}`;
  document.getElementById('jpegExplain').innerHTML = lvl.msg;

  const c = document.getElementById('compCanvas');
  const ctx = c.getContext('2d');
  const off = document.createElement('canvas');
  off.width = lvl.grid;
  off.height = Math.round(lvl.grid * (c.height / c.width));
  drawLandscapeScene(off.getContext('2d'), off.width, off.height);

  ctx.imageSmoothingEnabled = val >= 3;
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.drawImage(off, 0, 0, c.width, c.height);
}

document.getElementById('jpegSlider').addEventListener('input', () => {
  m3TestedJpeg = true;
  drawCompressionCanvas();
  refreshMission3Checklist();
});

document.getElementById('checkCompMissionBtn').addEventListener('click', () => {
  const a = document.getElementById('compMatchA').value;
  const b = document.getElementById('compMatchB').value;
  const fb = document.getElementById('compFeedback');
  if (!a || !b) {
    fb.textContent = 'Choisis une réponse pour les deux situations A et B avant de valider.';
    fb.className = 'feedback-msg show ko';
    return;
  }
  if (a === 'sans' && b === 'avec') {
    fb.textContent = 'Parfait ! Pour un texte important, on utilise une compression SANS perte (ZIP) pour ne rien altérer. Pour des photos web, la compression AVEC perte (JPEG) réduit fortement le poids ! Cadenas 3 déverrouillé !';
    fb.className = 'feedback-msg show ok';
    completeLock(3, false);
  } else {
    fb.textContent = 'Attention ! Pour un texte important, peut-on supprimer des détails ? Et pour des photos de blog, quel format allège le plus les images ?';
    fb.className = 'feedback-msg show ko';
  }
});

/* ============================================================================
   MISSION 4 : QUIZ FINAL MELANGE (FISHER-YATES) & CODE BILAN 41 CARACTERES
   ============================================================================ */
const QUIZ_BANK = [
  {
    id: 0,
    notion: 'Origine du poids d\'une photo',
    type: 'QCM',
    question: 'Pourquoi une photo pèse-t-elle beaucoup plus lourd qu\'une page de texte ?',
    options: [
      'Parce que les couleurs pèsent physiquement plus lourd dans l\'écran.',
      'Parce qu\'une photo doit mémoriser des millions de pixels colorés, alors qu\'une page de texte ne stocke que quelques milliers de caractères.',
      'Parce qu\'un fichier texte n\'est pas enregistré en octets.',
      'Parce que l\'appareil photo ajoute toujours une chanson cachée dans l\'image.'
    ],
    correct: 1,
    explain: 'Le poids dépend de la quantité d\'informations stockées : quelques milliers de caractères pour un texte contre plusieurs millions de pixels colorés pour une photo !'
  },
  {
    id: 1,
    notion: 'Ordres de grandeur (Ko, Mo, Go)',
    type: 'QCM',
    question: 'Quel ordre classe correctement les unités de stockage de la plus petite à la plus grande ?',
    options: [
      'Go < Mo < Ko < octet',
      'octet < Mo < Ko < Go',
      'octet < Ko < Mo < Go',
      'Ko < octet < Go < Mo'
    ],
    correct: 2,
    explain: 'On multiplie par environ 1 000 à chaque palier : 1 octet < 1 Ko (1 000 o) < 1 Mo (1 000 Ko) < 1 Go (1 000 Mo).'
  },
  {
    id: 2,
    notion: 'Définition d\'une image (HD / 4K)',
    type: 'Vrai / Faux',
    question: 'Vrai ou Faux : Passer une photo de la définition HD à la définition 4K augmente le nombre de pixels et donc le poids du fichier.',
    options: ['Vrai', 'Faux'],
    correct: 0,
    explain: 'Vrai ! Une photo 4K contient beaucoup plus de pixels (≈ 8,3 millions) qu\'une photo HD (≈ 0,9 million), ce qui la rend plus nette mais nettement plus lourde.'
  },
  {
    id: 3,
    notion: 'Poids d\'une vidéo',
    type: 'QCM',
    question: 'Pourquoi une vidéo de 1 minute est-elle beaucoup plus lourde qu\'une seule photo de même définition ?',
    options: [
      'Parce qu\'une vidéo enchaîne 30 à 60 images par seconde (soit 1 800 images ou plus en 1 minute) ainsi que la piste audio.',
      'Parce que les pixels d\'une vidéo sont plus grands.',
      'Parce qu\'une vidéo ne peut jamais être compressée.',
      'Parce qu\'une vidéo est toujours enregistrée en texte.'
    ],
    correct: 0,
    explain: 'Une vidéo est une succession rapide de dizaines d\'images chaque seconde, accompagnée du son : plus la durée et la définition augmentent, plus le fichier gonfle !'
  },
  {
    id: 4,
    notion: 'Capacité d\'une clé USB 32 Go',
    type: 'Mise en situation',
    question: 'Tu veux copier sur une clé USB de 32 Go des vidéos qui pèsent chacune 4 Go. Combien de vidéos entières peux-tu stocker au maximum ?',
    options: ['4 vidéos', '8 vidéos', '32 vidéos', '128 vidéos'],
    correct: 1,
    explain: '32 Go divisés par 4 Go par vidéo = 8 vidéos entières maximum sur la clé USB !'
  },
  {
    id: 5,
    notion: 'Compression sans perte (ZIP)',
    type: 'QCM',
    question: 'Que garantit une compression SANS perte (comme une archive ZIP) ?',
    options: [
      'Le fichier devient flou mais s\'ouvre plus vite.',
      'Le fichier est allégé et, une fois décompressé, on retrouve exactement toutes les données d\'origine sans aucune perte.',
      'On supprime la moitié des phrases inutiles dans un texte.',
      'Le fichier ne peut plus être ouvert sur un autre ordinateur.'
    ],
    correct: 1,
    explain: 'La compression sans perte réorganise les répétitions (comme 6B au lieu de B B B B B B) : rien n\'est perdu au retour à l\'original !'
  },
  {
    id: 6,
    notion: 'Compression avec perte (JPEG)',
    type: 'Vrai / Faux',
    question: 'Vrai ou Faux : Si l\'on compresse trop fortement une photo avec perte (format JPEG), son poids baisse mais sa qualité visuelle finit par se dégrader (flou, blocs carrés).',
    options: ['Vrai', 'Faux'],
    correct: 0,
    explain: 'Vrai ! La compression avec perte cherche un compromis : modérée, elle réduit beaucoup le poids sans que l\'œil voie la différence ; trop forte, les défauts apparaissent.'
  },
  {
    id: 7,
    notion: 'Choix raisonné & sobriété numérique',
    type: 'Mise en situation',
    question: 'Tu dois envoyer 15 photos de ton projet de technologie par la messagerie de l\'ENT (qui limite la taille des pièces jointes). Quel réglage est le plus malin ?',
    options: [
      'Envoyer les 15 photos au format brut non compressé en 4K (25 Mo chacune).',
      'Utiliser une définition adaptée (HD ou Full HD) avec compression JPEG pour alléger les fichiers tout en gardant des photos bien lisibles.',
      'Filmer les photos en vidéo 4K pendant 10 minutes.',
      'Renommer les fichiers en .txt pour réduire leur poids.'
    ],
    correct: 1,
    explain: 'Adapter la définition et utiliser la compression JPEG permet d\'envoyer des photos nettes, rapides à charger, conformes à la limite de taille et plus sobres en énergie !'
  }
];

let shuffledQuiz = [];
let fixedResults = new Array(TOTAL_QUESTIONS).fill(null); // index fixe question.id -> 0 ou 1
let answeredCount = 0;

function shuffleArray(arr) {
  return MissionCore.shuffle(arr);
}

function initShuffledQuiz() {
  if (quizLocked) return;
  fixedResults = new Array(TOTAL_QUESTIONS).fill(null);
  answeredCount = 0;

  // Melange Fisher-Yates des questions et des propositions
  shuffledQuiz = shuffleArray(QUIZ_BANK).map(q => {
    const indexedOpts = q.options.map((text, origIdx) => ({
      text,
      isCorrect: origIdx === q.correct
    }));
    return {
      id: q.id,
      notion: q.notion,
      type: q.type,
      question: q.question,
      explain: q.explain,
      options: shuffleArray(indexedOpts)
    };
  });

  const container = document.getElementById('quizContainer');
  container.innerHTML = '';

  shuffledQuiz.forEach((q, displayIdx) => {
    const card = document.createElement('div');
    card.className = 'question-card';
    card.id = `qCard-${displayIdx}`;

    const optsHtml = q.options.map((opt, oIdx) => `
      <button type="button" class="option-btn" data-d="${displayIdx}" data-o="${oIdx}">
        <span style="display:inline-flex; align-items:center; justify-content:center; width:24px; height:24px; border-radius:6px; background:#f1f5f9; font-size:0.8rem; flex-shrink:0;">
          ${String.fromCharCode(65 + oIdx)}
        </span>
        <span>${opt.text}</span>
      </button>
    `).join('');

    card.innerHTML = `
      <div class="q-header">
        <span class="q-num">Question ${displayIdx + 1} / ${TOTAL_QUESTIONS}</span>
        <span class="q-tag">${q.type} • ${q.notion}</span>
      </div>
      <div class="q-title">${q.question}</div>
      <div class="options-list">${optsHtml}</div>
      <div class="q-explain" id="qExplain-${displayIdx}"></div>
    `;
    container.appendChild(card);
  });

  container.querySelectorAll('.option-btn').forEach(btn => {
    btn.addEventListener('click', () => handleQuizAnswer(Number(btn.dataset.d), Number(btn.dataset.o)));
  });

  document.getElementById('reportCard').classList.remove('show');
  document.getElementById('codeChoiceBox').style.display = 'none';
  document.getElementById('codeBilanBox').classList.remove('show');
  updateQuizProgressUI();
}

function handleQuizAnswer(displayIdx, optIdx) {
  if (quizLocked) return;
  const q = shuffledQuiz[displayIdx];
  if (fixedResults[q.id] !== null) return;

  const chosen = q.options[optIdx];
  const isOk = chosen.isCorrect;
  fixedResults[q.id] = isOk ? 1 : 0;
  answeredCount++;

  const card = document.getElementById(`qCard-${displayIdx}`);
  card.classList.add(isOk ? 'answered-ok' : 'answered-ko');

  card.querySelectorAll('.option-btn').forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === optIdx) btn.classList.add(isOk ? 'selected-ok' : 'selected-ko');
    if (!isOk && q.options[idx].isCorrect) btn.classList.add('reveal-ok');
  });

  const exp = document.getElementById(`qExplain-${displayIdx}`);
  exp.innerHTML = `<strong>${isOk ? '✓ Bonne réponse !' : '✗ Pas tout à fait.'}</strong> Pourquoi ? ${q.explain}`;
  exp.classList.add('show');

  updateQuizProgressUI();

  if (answeredCount === TOTAL_QUESTIONS) {
    renderQuizBilan();
  }
}

function updateQuizProgressUI() {
  const score = fixedResults.filter(v => v === 1).length;
  document.getElementById('quizAnsweredCount').textContent = `Questions répondues : ${answeredCount} / ${TOTAL_QUESTIONS}`;
  document.getElementById('quizLiveScore').textContent = `Score actuel : ${score} / ${TOTAL_QUESTIONS}`;
}

function renderQuizBilan() {
  const qScore = fixedResults.filter(v => v === 1).length;
  const pct = Math.round((qScore / TOTAL_QUESTIONS) * 100);
  const info = getMasteryInfo(pct);

  document.getElementById('reportStudentLine').textContent =
    `Identifiant élève : ${currentStudentId || 'PROF'} • Date : ${new Date().toLocaleDateString('fr-FR')}`;
  document.getElementById('finalScoreNum').textContent = `${qScore} / ${TOTAL_QUESTIONS}`;
  document.getElementById('finalScorePct').textContent = `${pct} %`;

  const pill = document.getElementById('masteryPill');
  pill.textContent = info.label;
  pill.style.background = info.bg;
  pill.style.color = info.color;
  document.getElementById('scoreCircle').style.background = info.circle;
  document.getElementById('masteryComment').textContent = info.comment;

  const strengths = [];
  const reviews = [];
  QUIZ_BANK.forEach(q => {
    if (fixedResults[q.id] === 1) strengths.push(`Q${q.id + 1} — ${q.notion}`);
    else reviews.push(`Q${q.id + 1} — ${q.notion}`);
  });

  document.getElementById('strengthsList').innerHTML = strengths.length
    ? strengths.map(t => `<li>${t}</li>`).join('')
    : '<li>Aucune notion validée pour le moment — réessaie après relecture !</li>';

  document.getElementById('reviewList').innerHTML = reviews.length
    ? reviews.map(t => `<li>${t}</li>`).join('')
    : '<li>Aucun point à revoir, c\'est un sans-faute !</li>';

  const rc = document.getElementById('reportCard');
  rc.classList.add('show');

  // Regle de generation du Code Bilan
  if (qScore === TOTAL_QUESTIONS) {
    document.getElementById('codeChoiceBox').style.display = 'none';
    generateAndDisplayBilanCode();
  } else {
    document.getElementById('codeChoiceBox').style.display = 'block';
    document.getElementById('codeBilanBox').classList.remove('show');
  }

  rc.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function generateAndDisplayBilanCode() {
  if (quizLocked && generatedBilanCode) return;
  quizLocked = true;
  completedSteps.add(4);
  updateStepperAndProgress();

  const qScore = fixedResults.filter(v => v === 1).length;
  const pct = Math.round((qScore / TOTAL_QUESTIONS) * 100);
  const info = getMasteryInfo(pct);
  const elapsedMin = startTime ? Math.max(1, Math.min(99, Math.round((Date.now() - startTime) / 60000))) : 1;
  const bitsStr = fixedResults.map(v => (v === 1 ? '1' : '0')).join('');
  const idSafe = (currentStudentId && currentStudentId.length === 4) ? currentStudentId : 'PROF';

  generatedBilanCode = buildBilanCode({
    missionId: MISSION_ID,
    idEleve: idSafe,
    score: qScore,
    nbQ: TOTAL_QUESTIONS,
    dureeMin: elapsedMin,
    bitsStr,
    forcedSet: forcedLocks
  });

  const forcedList = Array.from(forcedLocks).sort((a, b) => a - b).map(n => `C${n}`);
  const missedList = QUIZ_BANK.filter(q => fixedResults[q.id] !== 1).map(q => `Q${q.id + 1}`);

  document.getElementById('codeChoiceBox').style.display = 'none';
  document.getElementById('codeBilanText').textContent = generatedBilanCode;
  document.getElementById('codeMetaLine').textContent =
    `ID : ${idSafe} • Score : ${qScore}/${TOTAL_QUESTIONS} (${pct} %, ${info.code}) • Durée : ${elapsedMin} min • Cadenas forcés : ${forcedList.length ? forcedList.join(', ') : 'Aucun'}`;
  document.getElementById('codeBilanBox').classList.add('show');

  // Log 2 : code (onglet web_codes)
  sendSheetLog({
    type: 'code',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: getPageFileName(),
    userAgent: navigator.userAgent,
    idEleve: idSafe,
    codeBilan: generatedBilanCode,
    score: qScore,
    nbQ: TOTAL_QUESTIONS,
    taux: pct,
    niveau: info.code,
    dureeMin: elapsedMin,
    cadenasForces: forcedList.length ? forcedList.join(', ') : 'Aucun',
    questionsRatees: missedList.length ? missedList.join(', ') : 'Aucune'
  });
}

document.getElementById('retryQuizBtn').addEventListener('click', () => {
  if (quizLocked) return;
  initShuffledQuiz();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  showToast('Nouveau tirage mélangé du quiz prêt !');
});

document.getElementById('confirmGenerateCodeBtn').addEventListener('click', async () => {
  if (quizLocked) return;
  const ok = await UI.confirm({
    title: 'Générer ton Code Bilan ?',
    message: 'Générer ton Code Bilan maintenant verrouillera définitivement le quiz.',
    confirmLabel: 'Générer le code'
  });
  if (ok && !quizLocked) generateAndDisplayBilanCode();
});

document.getElementById('copyCodeBtn').addEventListener('click', () => {
  if (!generatedBilanCode) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(generatedBilanCode)
      .then(() => showToast('Code Bilan copié dans le presse-papiers !'))
      .catch(() => fallbackCopy(generatedBilanCode));
  } else {
    fallbackCopy(generatedBilanCode);
  }
});

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast('Code Bilan copié dans le presse-papiers !');
  } catch (e) {
    showToast('Sélectionne le code manuellement pour le copier.');
  }
  document.body.removeChild(ta);
}

document.getElementById('restartFullMissionBtn').addEventListener('click', () => {
  if (window.confirm('Recommencer toute la mission depuis le début ?')) {
    location.reload();
  }
});

/* ============================================================================
   MODE PROF DISCRET & DECODEUR DE CLASSE UNIVERSEL
   ============================================================================ */
const badgeClasse = document.getElementById('badge-classe');
const btnMpf = document.getElementById('btn-mpf');

ProfMode.bindAccess({
  badge: badgeClasse, trigger: btnMpf,
  input: document.getElementById('prof-pwd-input'), error: document.getElementById('prof-pwd-err'),
  modal: document.getElementById('modal-prof-pwd'), submit: document.getElementById('prof-pwd-submit'),
  cancel: document.getElementById('prof-pwd-cancel'), expected: PROF_PWD,
  isActive: () => profMode, triggerArmedClass: 'armed', trimPassword: true,
  onActivate: () => {
    profMode = true;
    document.getElementById('prof-panel').classList.add('open');
    document.getElementById('prof-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    updateStepperAndProgress();
    showToast('Mode Professeur activé (logs Sheets en pause).');
  }
});

document.getElementById('prof-quit-btn').addEventListener('click', () => {
  profMode = false;
  document.getElementById('prof-panel').classList.remove('open');
  updateStepperAndProgress();
  showToast('Mode Professeur quitté.');
});

document.getElementById('prof-unlock-all-btn').addEventListener('click', () => {
  if (!missionStarted) {
    currentStudentId = 'PROF';
    missionStarted = true;
    startTime = Date.now();
    document.getElementById('start-gate').style.display = 'none';
    document.getElementById('student-id-pill').textContent = 'ID : PROF';
    document.getElementById('hero-status').classList.add('visible');
    document.getElementById('global-progress-wrap').classList.add('visible');
    document.getElementById('stepper-bar').classList.add('visible');
  }
  maxUnlockedStep = TOTAL_STEPS;
  // Activer aussi les boutons de validation des cadenas
  document.getElementById('checkOrderBtn').disabled = false;
  document.getElementById('checkLabBtn').disabled = false;
  document.getElementById('checkCompMissionBtn').disabled = false;
  [1, 2, 3].forEach(n => {
    const notice = document.getElementById(`cadenasNotice${n}`);
    if (notice) notice.style.display = 'none';
  });
  updateStepperAndProgress();
  goStep(currentStep || 1);
  showToast('Les 4 missions sont débloquées !');
});

document.getElementById('prof-reset-btn').addEventListener('click', () => {
  if (window.confirm('Réinitialiser entièrement la page ?')) location.reload();
});

document.getElementById('prof-test-logs-btn').addEventListener('click', (event) => {
  if (!ProfMode.canTestSheets(event.currentTarget)) return;
  const testCode = buildBilanCode({
    missionId: MISSION_ID,
    idEleve: 'TEST',
    score: TOTAL_QUESTIONS,
    nbQ: TOTAL_QUESTIONS,
    dureeMin: 5,
    bitsStr: '1'.repeat(TOTAL_QUESTIONS),
    forcedSet: new Set()
  });

  sendSheetLog({
    _forceTest: true,
    type: 'connexion',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: getPageFileName(),
    userAgent: navigator.userAgent,
    idEleve: 'TEST',
    evenement: 'TEST'
  });

  sendSheetLog({
    _forceTest: true,
    type: 'code',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: getPageFileName(),
    userAgent: navigator.userAgent,
    idEleve: 'TEST',
    codeBilan: testCode,
    score: TOTAL_QUESTIONS,
    nbQ: TOTAL_QUESTIONS,
    taux: 100,
    niveau: 'TBM',
    dureeMin: 5,
    cadenasForces: 'Aucun',
    questionsRatees: 'Aucune'
  });

  window.alert(
    `2 logs TEST envoyés vers Google Sheets !\n\n` +
    `• Onglet web_connexion : ID TEST (${MISSION_ID})\n` +
    `• Onglet web_codes : ${testCode}\n\n` +
    `Vérifiez vos feuilles dans quelques secondes.`
  );
});

/* ---- Decodeur de classe universel ---- */
const CODE_REGEX = /(([3456][A-Z])-([A-Z0-9]{4})-(\d{2})-(\d{2})-(\d{2})-([0-9A-F]{4})-([0-9A-F]{2})-(\d{6})-([A-Z0-9]{4})-([A-Z0-9]{4}))/i;
let lastDecodedRows = [];

function decodeClassLines() {
  const raw = document.getElementById('decoder-input').value;
  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (!lines.length) {
    showToast('Collez au moins un Code Bilan à décoder.');
    return;
  }

  const parsed = [];
  const saltCounts = {};

  lines.forEach((line, idx) => {
    const m = line.match(CODE_REGEX);
    if (!m) {
      parsed.push({
        ligne: idx + 1,
        label: line.slice(0, 32),
        code: '—',
        mission: '—',
        idEleve: '—',
        scoreStr: '—',
        taux: null,
        niveau: '—',
        dureeMin: null,
        forcedStr: '—',
        missedStr: '—',
        horodatage: '—',
        sel4: '',
        valid: false,
        alerts: ['FORMAT INVALIDE'],
        bits: []
      });
      return;
    }

    const fullCode = m[1].toUpperCase();
    const mission = m[2].toUpperCase();
    const idEleve = m[3].toUpperCase();
    const score = parseInt(m[4], 10);
    const nbQ = parseInt(m[5], 10);
    const dureeMin = parseInt(m[6], 10);
    const rep4 = m[7].toUpperCase();
    const forced2 = m[8].toUpperCase();
    const jjhhmm = m[9];
    const sel4 = m[10].toUpperCase();
    const cle4 = m[11].toUpperCase();

    // Extraire un eventuel nom avant le code
    const before = line.slice(0, m.index).replace(/[:\-–|]+$/, '').trim();
    const label = before || idEleve;

    const core = `${mission}-${idEleve}-${m[4]}-${m[5]}-${m[6]}-${rep4}-${forced2}-${jjhhmm}-${sel4}`;
    const sigOk = MissionCore.verifySignature(core, cle4);

    const bits16 = parseInt(rep4, 16).toString(2).padStart(16, '0');
    const bits = bits16.slice(0, nbQ).split('').map(ch => Number(ch));
    const bitSum = bits.reduce((a, b) => a + b, 0);

    const forcedMask = parseInt(forced2, 16);
    const forcedArr = [];
    for (let i = 0; i < 8; i++) {
      if ((forcedMask & (1 << i)) !== 0) forcedArr.push(`C${i + 1}`);
    }

    const missedArr = [];
    for (let i = 0; i < nbQ; i++) {
      if (bits[i] === 0) missedArr.push(`Q${i + 1}`);
    }

    const alerts = [];
    let valid = true;
    if (!sigOk) {
      valid = false;
      alerts.push('SIGNATURE INVALIDE');
    }
    if (nbQ < 1 || nbQ > 16 || score > nbQ || bitSum !== score) {
      valid = false;
      alerts.push('INCOHÉRENCE SCORE/BITS');
    }
    if (dureeMin <= 1) {
      alerts.push('DURÉE <= 1 MIN');
    }
    if (forcedArr.length > 0) {
      alerts.push(`${forcedArr.length} CADENAS FORCÉ(S)`);
    }

    saltCounts[sel4] = (saltCounts[sel4] || 0) + 1;

    const taux = nbQ > 0 ? Math.round((score / nbQ) * 100) : 0;
    const niv = getMasteryInfo(taux).code;
    const horo = `J${jjhhmm.slice(0,2)} ${jjhhmm.slice(2,4)}h${jjhhmm.slice(4,6)}`;

    parsed.push({
      ligne: idx + 1,
      label,
      code: fullCode,
      mission,
      idEleve,
      score,
      nbQ,
      scoreStr: `${score}/${nbQ}`,
      taux,
      niveau: niv,
      dureeMin,
      forcedStr: forcedArr.length ? forcedArr.join(', ') : 'Aucun',
      missedStr: missedArr.length ? missedArr.join(', ') : 'Aucune',
      horodatage: horo,
      sel4,
      valid,
      alerts,
      bits
    });
  });

  // Detection des doublons via sel4
  parsed.forEach(row => {
    if (row.sel4 && saltCounts[row.sel4] > 1) {
      row.alerts.push('COPIE DÉTECTÉE');
    }
  });

  lastDecodedRows = parsed;
  renderDecoderResults(parsed);
}

function renderDecoderResults(rows) {
  const validRows = rows.filter(r => r.valid);
  const avg = validRows.length
    ? Math.round(validRows.reduce((acc, r) => acc + r.taux, 0) / validRows.length)
    : 0;

  document.getElementById('decoder-summary').textContent =
    `${rows.length} ligne(s) analysée(s) • ${validRows.length} code(s) authentique(s) • Moyenne des codes valides : ${avg} %`;

  const tableHtml = `
    <table class="decoder-table">
      <thead>
        <tr>
          <th>Élève / Ligne</th>
          <th>Mission</th>
          <th>ID</th>
          <th>Score</th>
          <th>Niveau</th>
          <th>Durée</th>
          <th>Cadenas forcés</th>
          <th>Questions ratées</th>
          <th>Horodatage</th>
          <th>Vérification</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map(r => {
          let statusHtml = '<span class="pill-ok">VALIDE</span>';
          if (!r.valid) {
            statusHtml = r.alerts.map(a => `<span class="pill-err">${a}</span>`).join(' ');
          } else if (r.alerts.length) {
            statusHtml = r.alerts.map(a => `<span class="${a === 'COPIE DÉTECTÉE' ? 'pill-err' : 'pill-warn'}">${a}</span>`).join(' ');
          }
          return `
            <tr>
              <td><strong>${escapeHtml(r.label)}</strong></td>
              <td>${r.mission}</td>
              <td><code>${r.idEleve}</code></td>
              <td><strong>${r.scoreStr}</strong>${r.taux !== null ? ` (${r.taux}%)` : ''}</td>
              <td>${r.niveau}</td>
              <td>${r.dureeMin !== null ? r.dureeMin + ' min' : '—'}</td>
              <td>${r.forcedStr}</td>
              <td>${r.missedStr}</td>
              <td>${r.horodatage}</td>
              <td>${statusHtml}</td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;

  document.getElementById('decoder-table-wrap').innerHTML = tableHtml;
  document.getElementById('decoder-csv-btn').disabled = (rows.length === 0);

  // Graphique de taux de reussite par notion (codes valides de la mission 5C)
  const sameMissionValid = validRows.filter(r => r.mission === MISSION_ID && r.nbQ === TOTAL_QUESTIONS);
  const chartWrap = document.getElementById('decoder-chart-wrap');
  if (sameMissionValid.length > 0) {
    chartWrap.style.display = 'block';
    const rowsHtml = QUIZ_BANK.map(q => {
      const okCount = sameMissionValid.filter(r => r.bits[q.id] === 1).length;
      const pct = Math.round((okCount / sameMissionValid.length) * 100);
      const barColor = pct >= 75 ? '#16a34a' : (pct >= 50 ? '#d97706' : '#dc2626');
      return `
        <div class="chart-row">
          <span>Q${q.id + 1} • ${q.notion}</span>
          <div class="chart-bar-bg">
            <div class="chart-bar-fg" style="width:${pct}%; background:${barColor};"></div>
          </div>
          <span style="text-align:right;">${pct} %</span>
        </div>
      `;
    }).join('');
    document.getElementById('decoder-chart-rows').innerHTML = rowsHtml;
  } else {
    chartWrap.style.display = 'none';
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

document.getElementById('decoder-run-btn').addEventListener('click', decodeClassLines);

document.getElementById('decoder-sample-btn').addEventListener('click', () => {
  const sharedSalt = randomSel4();
  const c1 = buildBilanCode({
    missionId: MISSION_ID, idEleve: 'LM01', score: 8, nbQ: TOTAL_QUESTIONS,
    dureeMin: 14, bitsStr: '11111111', forcedSet: new Set()
  });
  const c2 = buildBilanCode({
    missionId: MISSION_ID, idEleve: 'TR04', score: 6, nbQ: TOTAL_QUESTIONS,
    dureeMin: 11, bitsStr: '11011011', forcedSet: new Set([2]), sel4: sharedSalt
  });
  const c3 = buildBilanCode({
    missionId: MISSION_ID, idEleve: 'NB09', score: 6, nbQ: TOTAL_QUESTIONS,
    dureeMin: 1, bitsStr: '11011011', forcedSet: new Set([2]), sel4: sharedSalt
  });
  // 4e exemple volontairement falsifie (derniere lettre modifiee)
  const c4Valid = buildBilanCode({
    missionId: MISSION_ID, idEleve: 'AK12', score: 4, nbQ: TOTAL_QUESTIONS,
    dureeMin: 8, bitsStr: '10101010', forcedSet: new Set([1, 3])
  });
  const badLast = c4Valid.endsWith('A') ? 'C' : 'A';
  const c4Fake = c4Valid.slice(0, -1) + badLast;

  document.getElementById('decoder-input').value = [
    `Léa Martin : ${c1}`,
    `Tom Renaud : ${c2}`,
    `Nina Bernard : ${c3}`,
    `Adam Klein (code modifié) : ${c4Fake}`
  ].join('\n');
  decodeClassLines();
});

document.getElementById('decoder-clear-btn').addEventListener('click', () => {
  document.getElementById('decoder-input').value = '';
  document.getElementById('decoder-summary').textContent = '';
  document.getElementById('decoder-table-wrap').innerHTML = '';
  document.getElementById('decoder-chart-wrap').style.display = 'none';
  document.getElementById('decoder-csv-btn').disabled = true;
  lastDecodedRows = [];
});

document.getElementById('decoder-csv-btn').addEventListener('click', () => {
  if (!lastDecodedRows.length) return;
  const headers = ['Eleve', 'Mission', 'ID', 'Score', 'Pourcentage', 'Niveau', 'Duree_min', 'Cadenas_forces', 'Questions_ratees', 'Horodatage', 'Statut', 'Code_Bilan'];
  const csvLines = [headers.join(';')];
  lastDecodedRows.forEach(r => {
    const statut = !r.valid ? r.alerts.join(' / ') : (r.alerts.length ? r.alerts.join(' / ') : 'VALIDE');
    const fields = [
      r.label, r.mission, r.idEleve, r.scoreStr,
      r.taux !== null ? `${r.taux}%` : '',
      r.niveau,
      r.dureeMin !== null ? r.dureeMin : '',
      r.forcedStr, r.missedStr, r.horodatage, statut, r.code
    ].map(v => `"${String(v).replace(/"/g, '""')}"`);
    csvLines.push(fields.join(';'));
  });
  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `resultats_classe_${MISSION_ID}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

/* ============================================================================
   INITIALISATION
   ============================================================================ */
drawMainSimulator();
drawCompressionCanvas();
initShuffledQuiz();
refreshMission1Checklist();
refreshMission2Checklist();
refreshMission3Checklist();

ProfMode.bind({
  unlockSelector: '#prof-unlock-all-btn',
  isActive: () => profMode,
  unlock: () => {
    profMode = true;
    document.getElementById('prof-unlock-all-btn').click();
    [1, 2, 3].forEach((number) => completeLock(number, true));
  },
  quiz: () => {
    quizLocked = false;
    generatedBilanCode = '';
    goStep(TOTAL_STEPS);
    initShuffledQuiz();
    shuffledQuiz.forEach((question, index) => {
      const wrong = question.options.findIndex((option) => !option.isCorrect);
      if (wrong < 0) throw new Error('Une question ne possède pas de réponse fausse.');
      handleQuizAnswer(index, wrong);
    });
  },
  resume: (duration) => { if (missionStarted) startTime += duration; }
});

async function loadImportedMission() {
  try {
    const response = await fetch("./data.json");
    if (!response.ok) throw new Error(`Chargement des données impossible (${response.status}).`);
    const config = await response.json();
    if (!config.id || !config.missionId || !Array.isArray(config.etapes)) {
      throw new Error("Les métadonnées de cette mission sont incomplètes.");
    }
    document.title = config.titre;
    ImportedMission.bind(config);
  } catch (error) {
    console.error("Initialisation de la mission impossible :", error);
    const message = document.getElementById("activity-load-error");
    if (message) {
      message.textContent = "Le chargement de cette activité a échoué. Vérifie ta connexion au portail puis recharge la page.";
      message.hidden = false;
    }
  }
}

loadImportedMission();
