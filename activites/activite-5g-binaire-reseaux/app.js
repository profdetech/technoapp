/* =====================================================================
   CONSTANTES & CONFIGURATION MISSION 5G
===================================================================== */
const MISSION_ID = '5G';
const MISSION_TITLE = 'Mission 5G : Binaire, Réseau Local & Connexion Internet';
const TOTAL_STEPS = 5;
const TOTAL_LOCKS = 4;
const TOTAL_QUESTIONS = 8;
const SAFE_ALPHA = '23456789ACDEFHJKMNPRTVWXY';
const PROF_PWD = 'profdetech';

const LOG_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbwm-XjvASA3tqWjXWfFTK1WFuIf4EEeB1AqVQA9QC1OjGLNwjMxm1OdEWkDR2Gi5uE/exec';
const LOG_SKIP_PROF_MODE = true;

/* =====================================================================
   BANQUE DE 8 QUESTIONS (INDEX FIXE 0..7 POUR DÉCODEUR)
===================================================================== */
const QUIZ_BANK = [
  {
    id: 0,
    notion: 'Langage binaire (bits et octet)',
    q: 'Combien de bits composent un octet dans un système informatique ?',
    choices: [
      { text: '8 bits (une suite de huit 0 ou 1)', ok: true },
      { text: '2 bits uniquement', ok: false },
      { text: '100 bits', ok: false },
      { text: '4 bits exactement', ok: false }
    ],
    explain: 'Par définition, 1 octet est toujours composé de 8 bits (ex. 01000001 pour la lettre A).'
  },
  {
    id: 1,
    notion: 'Conversion binaire (poids 8-4-2-1)',
    q: 'À quel nombre décimal correspond le code binaire 1010 (poids 8, 4, 2, 1) ?',
    choices: [
      { text: '10 (car 8 + 0 + 2 + 0 = 10)', ok: true },
      { text: '5 (car 4 + 1 = 5)', ok: false },
      { text: '12 (car 8 + 4 = 12)', ok: false },
      { text: '1010', ok: false }
    ],
    explain: 'On additionne les poids des bits à 1 : le bit de poids 8 et le bit de poids 2 sont à 1, donc 8 + 2 = 10.'
  },
  {
    id: 2,
    notion: 'Rôle du Switch (commutateur)',
    q: 'Dans un réseau local en étoile, quel est le rôle principal du Switch ?',
    choices: [
      { text: 'Relier les appareils et acheminer les données uniquement vers le bon destinataire', ok: true },
      { text: 'Fournir de l’électricité aux écrans de la salle', ok: false },
      { text: 'Remplacer la connexion Internet sans box ni abonnement', ok: false },
      { text: 'Stockage définitif des photos comme une clé USB', ok: false }
    ],
    explain: 'Le Switch (commutateur) relie les appareils du réseau local et dirige chaque paquet uniquement vers le port du destinataire.'
  },
  {
    id: 3,
    notion: 'Intérêt d’un réseau local (LAN)',
    q: 'Quel avantage permet un réseau informatique local dans une salle de classe ?',
    choices: [
      { text: 'Partager des fichiers et une même imprimante entre plusieurs ordinateurs', ok: true },
      { text: 'Doubler automatiquement la taille de l’écran des PC', ok: false },
      { text: 'Fonctionner sans aucun câble ni aucune onde', ok: false },
      { text: 'Se passer de tout système binaire', ok: false }
    ],
    explain: 'Un réseau local (LAN) sert avant tout à échanger des données et partager des ressources communes (imprimante, serveur, accès Internet).'
  },
  {
    id: 4,
    notion: 'Comparaison Ethernet vs Wi-Fi',
    q: 'Pourquoi privilégier un câble Ethernet (RJ45) plutôt que le Wi-Fi pour un PC fixe ?',
    choices: [
      { text: 'La liaison filaire est plus stable, rapide et insensible aux murs', ok: true },
      { text: 'Le câble Ethernet permet de se déplacer librement dans le jardin', ok: false },
      { text: 'Le Wi-Fi ne peut pas transmettre de données binaires', ok: false },
      { text: 'Le câble Ethernet fonctionne avec des ondes radio', ok: false }
    ],
    explain: 'Le câble Ethernet transporte un signal électrique protégé : il ne subit pas l’atténuation due aux murs et offre une stabilité maximale.'
  },
  {
    id: 5,
    notion: 'Limites du Wi-Fi',
    q: 'Quel facteur dégrade le plus la qualité d’une connexion Wi-Fi dans une maison ?',
    choices: [
      { text: 'Une grande distance et la présence de murs épais', ok: true },
      { text: 'Le fait d’utiliser un smartphone ou une tablette', ok: false },
      { text: 'La couleur du boîtier de l’ordinateur', ok: false },
      { text: 'Le fait d’envoyer des 0 et des 1', ok: false }
    ],
    explain: 'Le Wi-Fi utilise des ondes radio : plus on s’éloigne de la box et plus il y a d’obstacles (murs en béton/pierre), plus le signal faiblit.'
  },
  {
    id: 6,
    notion: 'Box ADSL vs Box Fibre optique',
    q: 'Quelle différence physique existe-t-il entre une Box ADSL historique et une Box Fibre optique ?',
    choices: [
      { text: 'L’ADSL utilise un câble cuivre (signal électrique) alors que la Fibre utilise de la lumière', ok: true },
      { text: 'L’ADSL est beaucoup plus rapide que la Fibre optique', ok: false },
      { text: 'La Fibre optique fonctionne uniquement par satellite', ok: false },
      { text: 'Les deux utilisent exactement le même fil téléphonique en cuivre', ok: false }
    ],
    explain: 'La fibre optique transmet des impulsions lumineuses dans un fil de verre, offrant un débit bien supérieur à l’ancien réseau téléphonique en cuivre (ADSL).'
  },
  {
    id: 7,
    notion: 'Fonctionnement d’une Box 5G',
    q: 'Comment une Box 5G reçoit-elle sa connexion à Internet ?',
    choices: [
      { text: 'Sans fil, grâce aux ondes radio d’une antenne relais mobile et une carte SIM', ok: true },
      { text: 'Uniquement par la prise téléphonique murale en cuivre', ok: false },
      { text: 'En reliant directement 5 câbles Ethernet au toit', ok: false },
      { text: 'Sans aucun fournisseur d’accès ni antenne extérieure', ok: false }
    ],
    explain: 'Une Box 5G capte le réseau mobile 5G via les antennes relais (comme un smartphone) puis redistribue Internet dans la maison en Wi-Fi ou Ethernet.'
  }
];

/* =====================================================================
   ÉTAT GLOBAL
===================================================================== */
let currentStudentId = '';
let startTime = 0;
let currentStep = 1;
let maxUnlockedStep = 1;
let completedSteps = new Set();
let forcedLocks = new Set();
let profMode = false;
let mpfArmedTimer = null;

// Mission 1 state
let bits = [0, 0, 0, 0]; // index 0 = poids 1, index 3 = poids 8
let m1Checks = { c1: false, c2: false, c3: false };
let m1AsciiSeen = new Set();

// Mission 2 state
let netConnected = { pc1: false, pc2: false, imp: false, srv: false };
let m2Checks = { c1: false, c2: false, c3: false };

// Mission 3 state
let linkMode = 'eth';
let m3Checks = { c1: false, c2: false, c3: false };

// Mission 4 state
let currentBoxTech = 'adsl';
let m4Checks = { c1: false, c2: false, c3: false };
let dlRunning = false;

// Mission 5 Quiz state
let quizOrder = [];
let quizIdx = 0;
let qScore = 0;
let fixedResults = new Array(TOTAL_QUESTIONS).fill(0);
let quizLocked = false;
let generatedCode = '';

// Prof decoder last rows
let lastDecodedRows = [];

/* =====================================================================
   UTILITAIRES & TOAST
===================================================================== */
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2800);
}

function normalizeId(raw) {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4);
}

function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* =====================================================================
   JOURNALISATION GOOGLE SHEETS (APPS SCRIPT)
===================================================================== */
function sendSheetLog(payload) {
  return MissionCore.sendSheetLog({
    url: LOG_WEBAPP_URL,
    type: payload.type,
    missionId: MISSION_ID,
    title: MISSION_TITLE,
    payload,
    skipProfMode: LOG_SKIP_PROF_MODE,
    profMode,
    stripForceTest: true
  });
}

function testSheetsLogs() {
  const testId = currentStudentId || 'TEST';
  const demoCode = buildBilanCode(testId, TOTAL_QUESTIONS, TOTAL_QUESTIONS, 5, 'FF00', '00');
  sendSheetLog({
    _forceTest: true,
    type: 'connexion',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: window.location.href,
    userAgent: navigator.userAgent,
    idEleve: testId,
    evenement: 'TEST'
  });
  sendSheetLog({
    _forceTest: true,
    type: 'code',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: window.location.href,
    userAgent: navigator.userAgent,
    idEleve: testId,
    codeBilan: demoCode,
    score: TOTAL_QUESTIONS,
    nbQ: TOTAL_QUESTIONS,
    taux: 100,
    niveau: 'TBM',
    dureeMin: 5,
    cadenasForces: 'Aucun',
    questionsRatees: 'Aucune',
    evenement: 'TEST'
  });
  alert('✅ Logs TEST envoyés vers Google Sheets (onglets web_connexion et web_codes).\nCode test : ' + demoCode);
}

/* =====================================================================
   PROTOCOLE CODE BILAN UNIVERSEL (41 CARACTÈRES)
===================================================================== */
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

function bitsToHex4(bitsStr) {
  const padded = (bitsStr + '0000000000000000').slice(0, 16);
  return parseInt(padded, 2).toString(16).toUpperCase().padStart(4, '0');
}

function hex4ToBits(hex4, nbQ) {
  const bin = parseInt(hex4, 16).toString(2).padStart(16, '0');
  return bin.slice(0, nbQ);
}

function forcedSetToHex2(fSet) {
  let mask = 0;
  fSet.forEach(num => {
    if (num >= 1 && num <= 8) mask |= (1 << (num - 1));
  });
  return mask.toString(16).toUpperCase().padStart(2, '0');
}

function hex2ToForcedList(hex2) {
  const mask = parseInt(hex2, 16);
  const res = [];
  for (let i = 1; i <= 8; i++) {
    if (mask & (1 << (i - 1))) res.push(i);
  }
  return res;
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

function pad2(n) {
  return String(n).padStart(2, '0');
}

function buildBilanCode(id4, score, nbQ, dureeMin, rep4, forced2, customDate, customSel) {
  const d = customDate || new Date();
  const jjhhmm = pad2(d.getDate()) + pad2(d.getHours()) + pad2(d.getMinutes());
  const durClamped = Math.max(1, Math.min(99, Math.round(dureeMin)));
  const sel4 = customSel || randomSel4();
  const core = [
    MISSION_ID,
    id4,
    pad2(score),
    pad2(nbQ),
    pad2(durClamped),
    rep4,
    forced2,
    jjhhmm,
    sel4
  ].join('-');
  const cle4 = _sig4(core);
  return core + '-' + cle4;
}

/* =====================================================================
   ÉCRAN DE DÉMARRAGE & NAVIGATION
===================================================================== */
const idInputEl = document.getElementById('student-id-input');
const btnStartEl = document.getElementById('btn-start-mission');
const idStatusEl = document.getElementById('id-status');

idInputEl.addEventListener('input', () => {
  const norm = normalizeId(idInputEl.value);
  if (idInputEl.value !== norm) idInputEl.value = norm;
  idStatusEl.textContent = norm.length + ' / 4 caractères (uniquement A-Z et 0-9)';
  btnStartEl.disabled = (norm.length !== 4);
});

idInputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !btnStartEl.disabled) launchMissionWithId();
});

function launchMissionWithId() {
  const norm = normalizeId(idInputEl.value);
  if (norm.length !== 4) return;
  currentStudentId = norm;
  startTime = Date.now();

  document.getElementById('start-gate').classList.add('hidden');
  document.getElementById('student-pill').textContent = 'ID : ' + currentStudentId;
  document.getElementById('student-pill').classList.remove('hidden');
  document.getElementById('progress-wrap').classList.remove('hidden');
  document.getElementById('stepper-bar').classList.remove('hidden');

  sendSheetLog({
    type: 'connexion',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: window.location.href,
    userAgent: navigator.userAgent,
    idEleve: currentStudentId,
    evenement: 'DEMARRAGE'
  });

  goToStep(1);
  updateProgressUI();
  document.getElementById('modal-obj').classList.remove('hidden');
}

function closeObjModal() {
  document.getElementById('modal-obj').classList.add('hidden');
}

function goToStep(step) {
  if (step > maxUnlockedStep && !profMode) {
    showToast('🔒 Déverrouille d’abord le Cadenas ' + (step - 1) + ' pour accéder à l’étape ' + step + ' !');
    return;
  }
  currentStep = step;
  for (let i = 1; i <= TOTAL_STEPS; i++) {
    document.getElementById('mission-' + i).classList.toggle('hidden', i !== step);
  }
  if (step === 5 && quizOrder.length === 0 && !quizLocked) {
    initQuiz();
  }
  updateProgressUI();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateProgressUI() {
  const doneCount = completedSteps.size;
  const pct = Math.round((doneCount / TOTAL_STEPS) * 100);
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-text').textContent = pct + ' % (' + doneCount + ' / ' + TOTAL_STEPS + ' missions)';

  for (let i = 1; i <= TOTAL_STEPS; i++) {
    const btn = document.querySelector('.step-btn[data-step="' + i + '"]');
    const ico = document.getElementById('step-ico-' + i);
    btn.classList.remove('locked', 'unlocked', 'current', 'done');
    if (completedSteps.has(i)) {
      btn.classList.add('done');
      ico.textContent = '✅';
    } else if (i <= maxUnlockedStep || profMode) {
      btn.classList.add('unlocked');
      ico.textContent = '🔓';
    } else {
      btn.classList.add('locked');
      ico.textContent = '🔒';
    }
    if (i === currentStep) btn.classList.add('current');
  }
}

function unlockLockSuccess(num, isForced) {
  completedSteps.add(num);
  if (isForced) forcedLocks.add(num);
  if (maxUnlockedStep < num + 1) maxUnlockedStep = num + 1;

  const box = document.getElementById('lock-box-' + num);
  box.classList.add('unlocked-state');
  const badge = document.getElementById('lock-badge-' + num);
  badge.className = isForced ? 'tag-warn' : 'tag-ok';
  badge.textContent = isForced ? '⚠️ Débloqué par secours (tracé)' : '✅ Cadenas déverrouillé !';

  const forceBtn = document.getElementById('force-btn-' + num);
  if (forceBtn) forceBtn.disabled = true;

  updateProgressUI();
  showToast('🔓 Cadenas ' + num + ' ouvert ! Tu peux passer à la Mission ' + (num + 1) + '.');
}

function forceLock(num) {
  if (completedSteps.has(num)) return;
  const ok = confirm(
    'Es-tu sûr de vouloir forcer le Cadenas ' + num + ' ?\n' +
    'Ce déblocage de secours sera enregistré dans ton Code Bilan.'
  );
  if (!ok) return;
  const fb = document.getElementById('lock-fb-' + num);
  fb.className = 'feedback-msg ok';
  fb.textContent = '⚠️ Cadenas ' + num + ' forcé. Tu peux maintenant continuer vers la Mission ' + (num + 1) + '.';
  unlockLockSuccess(num, true);
}

/* =====================================================================
   MISSION 1 : SIMULATEUR BINAIRE & CADENAS 1
===================================================================== */
function toggleBit(idx) {
  bits[idx] = bits[idx] ? 0 : 1;
  renderBinarySim();
}

function renderBinarySim() {
  const weights = [1, 2, 4, 8];
  let dec = 0;
  let binStr = '';
  let calcParts = [];
  for (let i = 3; i >= 0; i--) {
    const val = bits[i];
    const card = document.getElementById('bit-btn-' + i);
    const valEl = document.getElementById('bit-val-' + i);
    card.classList.toggle('on', val === 1);
    valEl.textContent = val;
    binStr += val;
    if (val === 1) {
      dec += weights[i];
      calcParts.push(weights[i]);
    } else {
      calcParts.push(0);
    }
  }
  document.getElementById('bin-str-out').textContent = binStr;
  document.getElementById('bin-calc-out').textContent = calcParts.join(' + ');
  document.getElementById('bin-dec-out').textContent = dec;

  // Signal SVG en créneaux
  const xs = [70, 185, 300, 415, 530];
  let d = '';
  for (let k = 0; k < 4; k++) {
    const bitVal = bits[3 - k];
    const y = bitVal ? 30 : 80;
    if (k === 0) d += 'M ' + xs[0] + ' ' + y + ' L ' + xs[1] + ' ' + y;
    else d += ' L ' + xs[k] + ' ' + y + ' L ' + xs[k + 1] + ' ' + y;
  }
  document.getElementById('signal-path').setAttribute('d', d);

  if (dec === 10) setCheck('m1-c1', m1Checks, 'c1', '✅ Nombre 10 (1010) formé !');
  if (dec === 15) setCheck('m1-c2', m1Checks, 'c2', '✅ Nombre 15 (1111) formé !');
  checkM1Ready();
}

function showAscii(ch) {
  const code = ch.charCodeAt(0);
  const bin8 = code.toString(2).padStart(8, '0');
  document.getElementById('ascii-out').innerHTML =
    'Caractère <strong>« ' + ch + ' »</strong> → Code ASCII : <strong>' + code + '</strong> → Octet (8 bits) : <strong style="color:#2563eb;letter-spacing:0.12em;">' + bin8 + '</strong>';
  m1AsciiSeen.add(ch);
  if (m1AsciiSeen.size >= 2) {
    setCheck('m1-c3', m1Checks, 'c3', '✅ 2 octets ASCII observés !');
    checkM1Ready();
  }
}

function setCheck(elId, obj, key, okText) {
  if (obj[key]) return;
  obj[key] = true;
  const el = document.getElementById(elId);
  el.classList.add('ok');
  el.textContent = okText;
}

function checkM1Ready() {
  if (m1Checks.c1 && m1Checks.c2 && m1Checks.c3 && !completedSteps.has(1)) {
    document.getElementById('lock-input-1').disabled = false;
    document.getElementById('lock-btn-1').disabled = false;
    const b = document.getElementById('lock-badge-1');
    b.className = 'tag-ok';
    b.textContent = 'Prêt pour le défi !';
  }
}

function checkLock1() {
  const val = parseInt(document.getElementById('lock-input-1').value, 10);
  const fb = document.getElementById('lock-fb-1');
  if (val === 13) {
    fb.className = 'feedback-msg ok';
    fb.textContent = '🎉 Bravo ! 1101 = 8 + 4 + 0 + 1 = 13. Cadenas 1 ouvert !';
    unlockLockSuccess(1, false);
  } else {
    fb.className = 'feedback-msg err';
    fb.textContent = '❌ Ce n’est pas 1101. Astuce : additionne les poids des bits à 1 (8 + 4 + 0 + 1).';
  }
}

/* =====================================================================
   MISSION 2 : SIMULATEUR RÉSEAU & SWITCH + CADENAS 2
===================================================================== */
const netCoords = {
  pc1: { x: 120, y: 68, label: 'PC 1' },
  pc2: { x: 120, y: 212, label: 'PC 2' },
  imp: { x: 520, y: 68, label: 'Imprimante' },
  srv: { x: 520, y: 212, label: 'Serveur' }
};

function connectDevice(key) {
  if (netConnected[key]) return;
  netConnected[key] = true;
  const cable = document.getElementById('cable-' + key);
  cable.setAttribute('stroke-dasharray', '');
  cable.setAttribute('opacity', '1');
  document.getElementById('rect-' + key).setAttribute('stroke', '#16a34a');
  document.getElementById('lbl-' + key).textContent = '✅ Câblé au Switch';
  document.getElementById('lbl-' + key).setAttribute('fill', '#16a34a');

  const allDone = Object.values(netConnected).every(Boolean);
  if (allDone) {
    setCheck('m2-c1', m2Checks, 'c1', '✅ 4 appareils câblés au Switch');
    document.getElementById('net-log').textContent = '✅ Tous les appareils sont reliés au Switch ! Tu peux maintenant envoyer des paquets.';
    checkM2Ready();
  } else {
    const rest = Object.values(netConnected).filter(v => !v).length;
    document.getElementById('net-log').textContent = '🔌 ' + netCoords[key].label + ' câblé ! Il reste ' + rest + ' appareil(s) à brancher.';
  }
}

function sendNetworkPacket() {
  const src = document.getElementById('net-src').value;
  const dst = document.getElementById('net-dst').value;
  const log = document.getElementById('net-log');
  if (!netConnected[src] || !netConnected[dst]) {
    log.textContent = '⚠️ Impossible : commence par câbler l’expéditeur et le destinataire au Switch !';
    return;
  }
  if (src === dst) {
    log.textContent = '⚠️ Choisis un destinataire différent de l’expéditeur.';
    return;
  }

  const pkt = document.getElementById('net-packet');
  const p1 = netCoords[src];
  const mid = { x: 320, y: 140 };
  const p2 = netCoords[dst];
  pkt.setAttribute('visibility', 'visible');

  let t = 0;
  log.textContent = '📨 Envoi en cours : ' + p1.label + ' → Switch → ' + p2.label + ' (les autres appareils ne reçoivent rien)...';
  const timer = setInterval(() => {
    t += 0.05;
    let cx, cy;
    if (t <= 0.5) {
      const u = t / 0.5;
      cx = p1.x + (mid.x - p1.x) * u;
      cy = p1.y + (mid.y - p1.y) * u;
    } else if (t <= 1) {
      const u = (t - 0.5) / 0.5;
      cx = mid.x + (p2.x - mid.x) * u;
      cy = mid.y + (p2.y - mid.y) * u;
    } else {
      clearInterval(timer);
      pkt.setAttribute('visibility', 'hidden');
      log.textContent = '✅ Paquet reçu par ' + p2.label + ' ! Le Switch a aiguillé les données uniquement vers le bon destinataire.';
      if (src === 'pc1' && dst === 'imp') setCheck('m2-c2', m2Checks, 'c2', '✅ Envoi PC 1 → Imprimante réussi');
      if (src === 'pc2' && dst === 'srv') setCheck('m2-c3', m2Checks, 'c3', '✅ Envoi PC 2 → Serveur réussi');
      checkM2Ready();
      return;
    }
    pkt.setAttribute('cx', cx);
    pkt.setAttribute('cy', cy);
  }, 30);
}

function checkM2Ready() {
  if (m2Checks.c1 && m2Checks.c2 && m2Checks.c3 && !completedSteps.has(2)) {
    document.getElementById('lock-select-2').disabled = false;
    document.getElementById('lock-btn-2').disabled = false;
    const b = document.getElementById('lock-badge-2');
    b.className = 'tag-ok';
    b.textContent = 'Prêt pour le défi !';
  }
}

function checkLock2() {
  const val = document.getElementById('lock-select-2').value;
  const fb = document.getElementById('lock-fb-2');
  if (val === 'b') {
    fb.className = 'feedback-msg ok';
    fb.textContent = '🎉 Exact ! Le Switch relie les équipements et dirige les données vers le bon destinataire.';
    unlockLockSuccess(2, false);
  } else {
    fb.className = 'feedback-msg err';
    fb.textContent = '❌ Réponse incorrecte. Relis le rôle du Switch dans le simulateur.';
  }
}

/* =====================================================================
   MISSION 3 : SIMULATEUR ETHERNET / WI-FI & CADENAS 3
===================================================================== */
function setLinkMode(mode) {
  linkMode = mode;
  document.getElementById('btn-mode-eth').className = mode === 'eth' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
  document.getElementById('btn-mode-wifi').className = mode === 'wifi' ? 'btn btn-violet btn-sm' : 'btn btn-outline btn-sm';
  updateLinkSim();
}

function updateLinkSim() {
  const dist = parseInt(document.getElementById('rng-dist').value, 10);
  const walls = parseInt(document.getElementById('rng-walls').value, 10);
  document.getElementById('lbl-dist').textContent = dist;
  document.getElementById('lbl-walls').textContent = walls;

  // Murs SVG
  document.getElementById('wall-1').setAttribute('visibility', walls >= 1 ? 'visible' : 'hidden');
  document.getElementById('wall-2').setAttribute('visibility', walls >= 2 ? 'visible' : 'hidden');
  document.getElementById('wall-3').setAttribute('visibility', walls >= 3 ? 'visible' : 'hidden');

  const isEth = (linkMode === 'eth');
  document.getElementById('link-eth-line').setAttribute('visibility', isEth ? 'visible' : 'hidden');
  document.getElementById('link-wifi-waves').setAttribute('visibility', isEth ? 'hidden' : 'visible');
  document.getElementById('svg-link-mode').textContent = isEth ? 'Ethernet' : 'Wi-Fi';

  let qual, speed, stab, mob;
  if (isEth) {
    qual = 100;
    speed = 1000;
    stab = 'Excellente';
    mob = 'Faible (câble)';
  } else {
    qual = Math.max(8, Math.round(100 - dist * 2.2 - walls * 18));
    speed = Math.max(12, Math.round((qual / 100) * 600));
    stab = qual >= 70 ? 'Bonne' : (qual >= 40 ? 'Moyenne' : 'Instable');
    mob = 'Totale (sans fil)';
  }

  document.getElementById('m-qual').textContent = qual + ' %';
  document.getElementById('m-speed').textContent = speed + ' Mbit/s';
  document.getElementById('m-stab').textContent = stab;
  document.getElementById('m-mob').textContent = mob;

  const qBar = document.getElementById('bar-qual');
  qBar.style.width = qual + '%';
  qBar.style.background = qual >= 70 ? '#16a34a' : (qual >= 40 ? '#ea580c' : '#dc2626');

  const sBar = document.getElementById('bar-speed');
  sBar.style.width = Math.min(100, Math.round(speed / 10)) + '%';
  sBar.style.background = isEth ? '#2563eb' : '#7c3aed';

  if (isEth && walls >= 2) setCheck('m3-c1', m3Checks, 'c1', '✅ Ethernet testé avec ≥ 2 murs');
  if (!isEth && dist <= 5 && walls === 0) setCheck('m3-c2', m3Checks, 'c2', '✅ Wi-Fi proche testé');
  if (!isEth && dist >= 18 && walls >= 2) setCheck('m3-c3', m3Checks, 'c3', '✅ Wi-Fi loin avec obstacles testé');
  checkM3Ready();
}

function checkM3Ready() {
  if (m3Checks.c1 && m3Checks.c2 && m3Checks.c3 && !completedSteps.has(3)) {
    ['m3-q1', 'm3-q2', 'm3-q3', 'lock-btn-3'].forEach(id => document.getElementById(id).disabled = false);
    const b = document.getElementById('lock-badge-3');
    b.className = 'tag-ok';
    b.textContent = 'Prêt pour le défi !';
  }
}

function checkLock3() {
  const a1 = document.getElementById('m3-q1').value;
  const a2 = document.getElementById('m3-q2').value;
  const a3 = document.getElementById('m3-q3').value;
  const fb = document.getElementById('lock-fb-3');
  if (a1 === 'wifi' && a2 === 'eth' && a3 === 'wifi') {
    fb.className = 'feedback-msg ok';
    fb.textContent = '🎉 Parfait ! Wi-Fi pour les appareils mobiles, Ethernet pour la stabilité maximale sur PC fixe.';
    unlockLockSuccess(3, false);
  } else {
    fb.className = 'feedback-msg err';
    fb.textContent = '❌ Vérifie tes 3 associations : quels appareils ont besoin de mobilité et lequel privilégie la stabilité ?';
  }
}

/* =====================================================================
   MISSION 4 : SIMULATEUR BOX INTERNET & CADENAS 4
===================================================================== */
const boxSpecs = {
  adsl: {
    name: 'Box ADSL',
    faiTitle: 'Central Télécom',
    faiSub: 'Réseau cuivre',
    media: 'Câble cuivre (ligne téléphonique)',
    sig: 'Signal électrique • ~12 Mbit/s',
    color: '#ea580c',
    dash: '',
    label: 'Box ADSL historique (12 Mbit/s)',
    timeInfo: 'Temps réel estimé pour 2 Go : ~22 minutes',
    simMs: 2600
  },
  fibre: {
    name: 'Box Fibre',
    faiTitle: 'NRO Optique',
    faiSub: 'Réseau Fibre',
    media: 'Fibre optique (verre / plastique)',
    sig: 'Impulsions de lumière • ~1000 Mbit/s',
    color: '#16a34a',
    dash: '',
    label: 'Box Fibre optique (1000 Mbit/s)',
    timeInfo: 'Temps réel estimé pour 2 Go : ~16 secondes',
    simMs: 650
  },
  '5g': {
    name: 'Box 5G',
    faiTitle: 'Antenne Relais 5G',
    faiSub: 'Réseau mobile',
    media: 'Ondes radio 5G (sans fil + carte SIM)',
    sig: 'Ondes électromagnétiques • ~300 Mbit/s',
    color: '#7c3aed',
    dash: '8 6',
    label: 'Box 5G (300 Mbit/s)',
    timeInfo: 'Temps réel estimé pour 2 Go : ~55 secondes',
    simMs: 1250
  }
};

function selectBoxTech(tech) {
  if (dlRunning) return;
  currentBoxTech = tech;
  ['adsl', 'fibre', '5g'].forEach(k => {
    document.getElementById('tab-' + k).classList.toggle('active', k === tech);
  });
  const s = boxSpecs[tech];
  document.getElementById('svg-fai-title').textContent = s.faiTitle;
  document.getElementById('svg-fai-sub').textContent = s.faiSub;
  document.getElementById('svg-tech-media').textContent = s.media;
  document.getElementById('svg-tech-sig').textContent = s.sig;
  document.getElementById('svg-box-name').textContent = s.name;
  const line = document.getElementById('svg-tech-line');
  line.setAttribute('stroke', s.color);
  line.setAttribute('stroke-dasharray', s.dash);

  document.getElementById('dl-tech-label').textContent = s.label;
  document.getElementById('dl-time-info').textContent = s.timeInfo;
  document.getElementById('dl-fill').style.width = '0%';
  document.getElementById('dl-status').textContent = 'Prêt à tester ' + s.name + '.';
}

function runDownloadSim() {
  if (dlRunning) return;
  dlRunning = true;
  const tech = currentBoxTech;
  const s = boxSpecs[tech];
  const fill = document.getElementById('dl-fill');
  const status = document.getElementById('dl-status');
  document.getElementById('btn-run-dl').disabled = true;

  let pct = 0;
  const stepMs = 40;
  const inc = 100 / (s.simMs / stepMs);
  status.textContent = 'Téléchargement en cours via ' + s.name + '...';

  const timer = setInterval(() => {
    pct = Math.min(100, pct + inc);
    fill.style.width = pct + '%';
    if (pct >= 100) {
      clearInterval(timer);
      dlRunning = false;
      document.getElementById('btn-run-dl').disabled = false;
      status.textContent = '✅ Terminé avec ' + s.name + ' ! (' + s.timeInfo + ')';
      if (tech === 'adsl') setCheck('m4-c1', m4Checks, 'c1', '✅ Box ADSL testée');
      if (tech === 'fibre') setCheck('m4-c2', m4Checks, 'c2', '✅ Box Fibre testée');
      if (tech === '5g') setCheck('m4-c3', m4Checks, 'c3', '✅ Box 5G testée');
      checkM4Ready();
    }
  }, stepMs);
}

function checkM4Ready() {
  if (m4Checks.c1 && m4Checks.c2 && m4Checks.c3 && !completedSteps.has(4)) {
    ['m4-q1', 'm4-q2', 'm4-q3', 'lock-btn-4'].forEach(id => document.getElementById(id).disabled = false);
    const b = document.getElementById('lock-badge-4');
    b.className = 'tag-ok';
    b.textContent = 'Prêt pour le défi !';
  }
}

function checkLock4() {
  const a1 = document.getElementById('m4-q1').value;
  const a2 = document.getElementById('m4-q2').value;
  const a3 = document.getElementById('m4-q3').value;
  const fb = document.getElementById('lock-fb-4');
  if (a1 === 'cuivre' && a2 === 'fibre' && a3 === 'ondes') {
    fb.className = 'feedback-msg ok';
    fb.textContent = '🎉 Bravo ! Tu distingues parfaitement l’ADSL (cuivre), la Fibre (lumière) et la 5G (ondes radio).';
    unlockLockSuccess(4, false);
  } else {
    fb.className = 'feedback-msg err';
    fb.textContent = '❌ Il y a au moins une erreur. Relis bien les supports physiques des 3 technologies.';
  }
}

/* =====================================================================
   MISSION 5 : QUIZ FINAL MÉLANGÉ & CODE BILAN
===================================================================== */
function initQuiz() {
  if (quizLocked) return;
  quizOrder = shuffleArray(QUIZ_BANK);
  quizIdx = 0;
  qScore = 0;
  fixedResults = new Array(TOTAL_QUESTIONS).fill(0);
  document.getElementById('quiz-area').classList.remove('hidden');
  document.getElementById('bilan-area').classList.add('hidden');
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const item = quizOrder[quizIdx];
  document.getElementById('quiz-counter').textContent = 'Question ' + (quizIdx + 1) + ' / ' + TOTAL_QUESTIONS;
  document.getElementById('quiz-score-live').textContent = 'Score actuel : ' + qScore;
  document.getElementById('quiz-question').textContent = item.q;
  document.getElementById('quiz-explain').classList.add('hidden');
  document.getElementById('btn-quiz-next').classList.add('hidden');

  const choicesWrap = document.getElementById('quiz-choices');
  choicesWrap.innerHTML = '';
  const shuffledChoices = shuffleArray(item.choices);
  shuffledChoices.forEach((ch) => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = ch.text;
    btn.onclick = () => answerQuiz(btn, ch.ok, item);
    choicesWrap.appendChild(btn);
  });
}

function answerQuiz(clickedBtn, isOk, item) {
  const allBtns = document.querySelectorAll('#quiz-choices .choice-btn');
  allBtns.forEach(b => b.disabled = true);

  if (isOk) {
    clickedBtn.classList.add('correct');
    qScore++;
    fixedResults[item.id] = 1;
  } else {
    clickedBtn.classList.add('wrong');
    fixedResults[item.id] = 0;
    allBtns.forEach(b => {
      const match = item.choices.find(c => c.text === b.textContent);
      if (match && match.ok) b.classList.add('correct');
    });
  }

  document.getElementById('quiz-score-live').textContent = 'Score actuel : ' + qScore;
  const exp = document.getElementById('quiz-explain');
  exp.innerHTML = '<strong>Pourquoi ?</strong> ' + item.explain;
  exp.classList.remove('hidden');

  const nextBtn = document.getElementById('btn-quiz-next');
  nextBtn.textContent = (quizIdx === TOTAL_QUESTIONS - 1) ? 'Voir mon bilan 🏆' : 'Question suivante ➡️';
  nextBtn.classList.remove('hidden');
}

function nextQuizQuestion() {
  quizIdx++;
  if (quizIdx < TOTAL_QUESTIONS) {
    renderQuizQuestion();
  } else {
    showBilan();
  }
}

function getLevelFromPct(pct) {
  if (pct >= 85) return 'TBM';
  if (pct >= 60) return 'MS';
  if (pct >= 35) return 'MF';
  return 'MI';
}

function showBilan() {
  document.getElementById('quiz-area').classList.add('hidden');
  document.getElementById('bilan-area').classList.remove('hidden');

  const pct = Math.round((qScore / TOTAL_QUESTIONS) * 100);
  const level = getLevelFromPct(pct);

  document.getElementById('bilan-score').textContent = qScore + ' / ' + TOTAL_QUESTIONS;
  document.getElementById('bilan-pct').textContent = pct + ' %';
  document.getElementById('bilan-level').textContent = level;

  const listOk = document.getElementById('list-ok');
  const listRev = document.getElementById('list-rev');
  listOk.innerHTML = '';
  listRev.innerHTML = '';

  QUIZ_BANK.forEach((q) => {
    const li = document.createElement('li');
    li.textContent = 'Q' + (q.id + 1) + ' — ' + q.notion;
    if (fixedResults[q.id] === 1) listOk.appendChild(li);
    else listRev.appendChild(li);
  });

  if (!listOk.children.length) listOk.innerHTML = '<li>Aucune notion validée pour le moment.</li>';
  if (!listRev.children.length) listRev.innerHTML = '<li>Aucune ! Tout est parfaitement maîtrisé.</li>';

  if (qScore === TOTAL_QUESTIONS) {
    document.getElementById('bilan-choice-box').classList.add('hidden');
    generateAndDisplayBilanCode();
  } else {
    document.getElementById('bilan-choice-box').classList.remove('hidden');
    document.getElementById('code-bilan-panel').classList.add('hidden');
  }
}

function restartQuiz() {
  if (quizLocked) return;
  initQuiz();
}

function confirmGenerateCode() {
  const ok = confirm(
    'Attention : générer ton Code Bilan verrouille définitivement le quiz pour cette session.\n' +
    'Souhaites-tu valider ton score de ' + qScore + ' / ' + TOTAL_QUESTIONS + ' ?'
  );
  if (!ok) return;
  document.getElementById('bilan-choice-box').classList.add('hidden');
  generateAndDisplayBilanCode();
}

function generateAndDisplayBilanCode() {
  quizLocked = true;
  completedSteps.add(5);
  updateProgressUI();

  const elapsedMin = Math.max(1, Math.min(99, Math.round((Date.now() - startTime) / 60000)));
  const rep4 = bitsToHex4(fixedResults.join(''));
  const forced2 = forcedSetToHex2(forcedLocks);
  generatedCode = buildBilanCode(currentStudentId, qScore, TOTAL_QUESTIONS, elapsedMin, rep4, forced2);

  document.getElementById('code-bilan-value').textContent = generatedCode;
  document.getElementById('code-bilan-panel').classList.remove('hidden');

  const pct = Math.round((qScore / TOTAL_QUESTIONS) * 100);
  const level = getLevelFromPct(pct);
  const forcedArr = Array.from(forcedLocks).sort((a, b) => a - b);
  const missedArr = [];
  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
    if (fixedResults[i] === 0) missedArr.push('Q' + (i + 1));
  }

  sendSheetLog({
    type: 'code',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: window.location.href,
    userAgent: navigator.userAgent,
    idEleve: currentStudentId,
    codeBilan: generatedCode,
    score: qScore,
    nbQ: TOTAL_QUESTIONS,
    taux: pct,
    niveau: level,
    dureeMin: elapsedMin,
    cadenasForces: forcedArr.length ? forcedArr.map(n => 'C' + n).join(', ') : 'Aucun',
    questionsRatees: missedArr.length ? missedArr.join(', ') : 'Aucune'
  });
}

function copyBilanCode() {
  if (!generatedCode) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(generatedCode)
      .then(() => showToast('📋 Code Bilan copié dans le presse-papiers !'))
      .catch(() => fallbackCopy(generatedCode));
  } else {
    fallbackCopy(generatedCode);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); showToast('📋 Code Bilan copié !'); }
  catch (e) { showToast('Sélectionne et copie le code manuellement.'); }
  document.body.removeChild(ta);
}

function restartWholeMission() {
  if (confirm('Recommencer toute la mission depuis le début ?')) {
    window.location.reload();
  }
}

/* =====================================================================
   MODE PROF DISCRET & DÉCODEUR DE CLASSE
===================================================================== */
document.getElementById('badge-classe').addEventListener('click', () => {
  const btn = document.getElementById('btn-mpf');
  btn.disabled = false;
  btn.classList.add('armed');
  clearTimeout(mpfArmedTimer);
  mpfArmedTimer = setTimeout(() => {
    btn.disabled = true;
    btn.classList.remove('armed');
  }, 5000);
});

function openProfModal() {
  document.getElementById('prof-pwd-input').value = '';
  document.getElementById('prof-pwd-err').textContent = '';
  document.getElementById('modal-prof-pwd').classList.remove('hidden');
  setTimeout(() => document.getElementById('prof-pwd-input').focus(), 50);
}

function closeProfModal() {
  document.getElementById('modal-prof-pwd').classList.add('hidden');
}

function submitProfPwd() {
  const val = document.getElementById('prof-pwd-input').value;
  if (val === PROF_PWD) {
    profMode = true;
    closeProfModal();
    document.getElementById('prof-panel').classList.remove('hidden');
    showToast('🛠️ Mode Professeur activé');
    updateProgressUI();
  } else {
    document.getElementById('prof-pwd-err').textContent = 'Mot de passe incorrect.';
  }
}

function exitProfMode() {
  profMode = false;
  document.getElementById('prof-panel').classList.add('hidden');
  updateProgressUI();
  showToast('Mode Professeur quitté.');
}

function profUnlockAll() {
  if (!currentStudentId) {
    currentStudentId = 'PROF';
    startTime = Date.now();
    document.getElementById('start-gate').classList.add('hidden');
    document.getElementById('student-pill').textContent = 'ID : PROF';
    document.getElementById('student-pill').classList.remove('hidden');
    document.getElementById('progress-wrap').classList.remove('hidden');
    document.getElementById('stepper-bar').classList.remove('hidden');
  }
  maxUnlockedStep = TOTAL_STEPS;
  for (let i = 1; i <= TOTAL_LOCKS; i++) {
    completedSteps.add(i);
    const box = document.getElementById('lock-box-' + i);
    if (box) box.classList.add('unlocked-state');
  }
  updateProgressUI();
  goToStep(1);
  showToast('🔓 Les 5 missions sont débloquées.');
}

function runImportedQuizDemo() {
  profMode = true;
  if (!currentStudentId) profUnlockAll();
  quizLocked = false;
  goToStep(TOTAL_STEPS);
  initQuiz();
  qScore = 0;
  fixedResults = new Array(TOTAL_QUESTIONS).fill(0);
  showBilan();
}

window.getImportedCompletedLocks = () =>
  Array.from(completedSteps).filter((number) => number <= TOTAL_LOCKS).sort((a, b) => a - b);

document.addEventListener('mission-prof-mode-change', (event) => {
  profMode = Boolean(event.detail?.active);
  updateProgressUI();
});

function profResetAll() {
  window.location.reload();
}

function fillDemoCodes() {
  const now = new Date();
  const c1 = buildBilanCode('LEOD', 8, TOTAL_QUESTIONS, 14, bitsToHex4('11111111'), '00', now, 'A7K3');
  const c2 = buildBilanCode('EMMA', 6, TOTAL_QUESTIONS, 11, bitsToHex4('11011011'), forcedSetToHex2(new Set([2])), now, 'M9P4');
  // Copie détectée (même sel4 A7K3 que c1)
  const c3 = buildBilanCode('LUCB', 8, TOTAL_QUESTIONS, 1, bitsToHex4('11111111'), '00', now, 'A7K3');
  // Falsifié (signature modifiée)
  const c4 = c2.slice(0, -1) + (c2.endsWith('X') ? 'Y' : 'X');

  document.getElementById('prof-codes-input').value =
    'Dupont Léo : ' + c1 + '\n' +
    'Martin Emma : ' + c2 + '\n' +
    'Bernard Lucas : ' + c3 + '\n' +
    'Durand Inès : ' + c4;
  decodeClassCodes();
}

function decodeClassCodes() {
  const raw = document.getElementById('prof-codes-input').value.trim();
  const out = document.getElementById('prof-decode-output');
  if (!raw) {
    out.innerHTML = '<p style="color:var(--muted);">Aucun code à décoder.</p>';
    document.getElementById('btn-export-csv').disabled = true;
    return;
  }

  const lines = raw.split(/\r?\n/).filter(l => l.trim().length > 0);
  const regex = /(([3456][A-Z])-([A-Z0-9]{4})-(\d{2})-(\d{2})-(\d{2})-([0-9A-F]{4})-([0-9A-F]{2})-(\d{6})-([A-Z0-9]{4})-([A-Z0-9]{4}))/i;

  const selCount = {};
  const parsed = [];

  lines.forEach((line, idx) => {
    const m = line.match(regex);
    if (!m) {
      parsed.push({ valid: false, rawLine: line, nom: line.slice(0, 24), reason: 'Format invalide' });
      return;
    }
    const full = m[1].toUpperCase();
    const mission = m[2].toUpperCase();
    const idEleve = m[3].toUpperCase();
    const score = parseInt(m[4], 10);
    const nbQ = parseInt(m[5], 10);
    const duree = parseInt(m[6], 10);
    const rep4 = m[7].toUpperCase();
    const forced2 = m[8].toUpperCase();
    const jjhhmm = m[9];
    const sel4 = m[10].toUpperCase();
    const cle4 = m[11].toUpperCase();

    const prefix = line.slice(0, m.index).replace(/[:\-–|]+$/, '').trim();
    const nom = prefix || ('Élève #' + (idx + 1));

    const core = [mission, idEleve, m[4], m[5], m[6], rep4, forced2, jjhhmm, sel4].join('-');
    const expectedSig = _sig4(core);
    const bitsStr = hex4ToBits(rep4, nbQ);
    const bitSum = bitsStr.split('').filter(b => b === '1').length;

    const sigOk = (cle4 === expectedSig);
    const sumOk = (bitSum === score);
    const valid = sigOk && sumOk;

    if (valid) selCount[sel4] = (selCount[sel4] || 0) + 1;

    const forcedList = hex2ToForcedList(forced2);
    const missed = [];
    for (let i = 0; i < nbQ; i++) {
      if (bitsStr[i] === '0') missed.push('Q' + (i + 1));
    }

    const pct = nbQ > 0 ? Math.round((score / nbQ) * 100) : 0;
    parsed.push({
      valid,
      sigOk,
      sumOk,
      nom,
      mission,
      idEleve,
      score,
      nbQ,
      pct,
      niveau: getLevelFromPct(pct),
      duree,
      forcedList,
      missed,
      bitsStr,
      jjhhmm,
      sel4,
      full
    });
  });

  // Calcul stats par notion (sur les codes valides de cette mission)
  const notionHits = new Array(TOTAL_QUESTIONS).fill(0);
  let validForStats = 0;

  let html = '<div class="prof-table-wrap"><table class="prof-table"><thead><tr>' +
    '<th>Nom / Ligne</th><th>Mission</th><th>ID</th><th>Score</th><th>Niveau</th><th>Durée</th><th>Cadenas forcés</th><th>Questions ratées</th><th>Statut</th>' +
    '</tr></thead><tbody>';

  lastDecodedRows = [];

  parsed.forEach(r => {
    if (!r.full) {
      html += '<tr><td>' + escapeHtml(r.nom) + '</td><td colspan="7">' + escapeHtml(r.rawLine) + '</td><td><span class="tag-err">' + r.reason + '</span></td></tr>';
      return;
    }

    const alerts = [];
    if (!r.sigOk) alerts.push('SIGNATURE INVALIDE');
    if (!r.sumOk) alerts.push('SCORE INCOHÉRENT');
    if (r.valid && selCount[r.sel4] > 1) alerts.push('COPIE DÉTECTÉE');
    if (r.valid && r.duree <= 1) alerts.push('DURÉE ≤ 1 MIN');

    if (r.valid && r.mission === MISSION_ID && r.nbQ === TOTAL_QUESTIONS) {
      validForStats++;
      for (let i = 0; i < TOTAL_QUESTIONS; i++) {
        if (r.bitsStr[i] === '1') notionHits[i]++;
      }
    }

    const statutHtml = alerts.length === 0
      ? '<span class="tag-ok">VALIDE</span>'
      : alerts.map(a => '<span class="' + (a.includes('INVALIDE') || a.includes('INCOHÉRENT') || a.includes('COPIE') ? 'tag-err' : 'tag-warn') + '">' + a + '</span>').join(' ');

    const forcedTxt = r.forcedList.length ? r.forcedList.map(n => 'C' + n).join(', ') : 'Aucun';
    const missedTxt = r.missed.length ? r.missed.join(', ') : 'Aucune';

    html += '<tr>' +
      '<td><strong>' + escapeHtml(r.nom) + '</strong></td>' +
      '<td>' + r.mission + '</td>' +
      '<td><code>' + r.idEleve + '</code></td>' +
      '<td>' + r.score + '/' + r.nbQ + ' (' + r.pct + '%)</td>' +
      '<td><strong>' + r.niveau + '</strong></td>' +
      '<td>' + r.duree + ' min</td>' +
      '<td>' + forcedTxt + '</td>' +
      '<td>' + missedTxt + '</td>' +
      '<td>' + statutHtml + '</td>' +
      '</tr>';

    lastDecodedRows.push({
      nom: r.nom,
      mission: r.mission,
      idEleve: r.idEleve,
      score: r.score,
      nbQ: r.nbQ,
      pct: r.pct,
      niveau: r.niveau,
      duree: r.duree,
      forcedTxt,
      missedTxt,
      statut: alerts.length ? alerts.join(' / ') : 'VALIDE',
      code: r.full
    });
  });

  html += '</tbody></table></div>';

  if (validForStats > 0) {
    html += '<h4 style="margin:18px 0 10px;color:#4c1d95;">📈 Taux de réussite de la classe par notion (' + validForStats + ' code(s) valide(s) 5G)</h4>';
    QUIZ_BANK.forEach((q, idx) => {
      const rate = Math.round((notionHits[idx] / validForStats) * 100);
      html += '<div class="chart-bar-row">' +
        '<div><strong>Q' + (idx + 1) + '</strong> — ' + escapeHtml(q.notion) + '</div>' +
        '<div class="chart-track"><div class="chart-fill" style="width:' + rate + '%"></div></div>' +
        '<div style="text-align:right;font-weight:700;">' + rate + ' %</div>' +
        '</div>';
    });
  }

  out.innerHTML = html;
  document.getElementById('btn-export-csv').disabled = (lastDecodedRows.length === 0);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function exportCSV() {
  if (!lastDecodedRows.length) return;
  const headers = ['Nom', 'Mission', 'ID_Eleve', 'Score', 'NbQ', 'Taux_%', 'Niveau', 'Duree_min', 'Cadenas_forces', 'Questions_ratees', 'Statut', 'Code_Bilan'];
  const lines = [headers.join(';')];
  lastDecodedRows.forEach(r => {
    const row = [r.nom, r.mission, r.idEleve, r.score, r.nbQ, r.pct, r.niveau, r.duree, r.forcedTxt, r.missedTxt, r.statut, r.code]
      .map(v => '"' + String(v).replace(/"/g, '""') + '"');
    lines.push(row.join(';'));
  });
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'bilan_classe_' + MISSION_ID + '.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* Initialisation visuelle des simulateurs */
renderBinarySim();
updateLinkSim();
selectBoxTech('adsl');
