/* ==========================================================================
   CONFIGURATION GLOBALE & PROTOCOLE CODE BILAN 41 CARACTÈRES
   ========================================================================== */
const MISSION_ID = '3C';
const MISSION_TITLE = "Mission Robot Maqueen : Chaîne d'information & Chaîne d'énergie";
const TOTAL_STEPS = 5;
const TOTAL_QUESTIONS = 8;
const PROF_PWD = 'profdetech';
const SAFE_ALPHA = '23456789ACDEFHJKMNPRTVWXY';

const LOG_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbwm-XjvASA3tqWjXWfFTK1WFuIf4EEeB1AqVQA9QC1OjGLNwjMxm1OdEWkDR2Gi5uE/exec';
const LOG_SKIP_PROF_MODE = true;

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

function randomSel4() {
  let out = '';
  if (window.crypto && window.crypto.getRandomValues) {
    const arr = new Uint32Array(4);
    window.crypto.getRandomValues(arr);
    for (let i = 0; i < 4; i++) out += SAFE_ALPHA[arr[i] % SAFE_ALPHA.length];
  } else {
    for (let i = 0; i < 4; i++) out += SAFE_ALPHA[Math.floor(Math.random() * SAFE_ALPHA.length)];
  }
  return out;
}

function bitsToHex4(bitsStr) {
  const padded = bitsStr.padEnd(16, '0').slice(0, 16);
  return parseInt(padded, 2).toString(16).toUpperCase().padStart(4, '0');
}

function hex4ToBits(hex4, nbQ) {
  return parseInt(hex4, 16).toString(2).padStart(16, '0').slice(0, nbQ);
}

function forcedSetToHex2(setObj) {
  let mask = 0;
  setObj.forEach(num => {
    if (num >= 1 && num <= 8) mask |= (1 << (num - 1));
  });
  return mask.toString(16).toUpperCase().padStart(2, '0');
}

function hex2ToForcedList(hex2) {
  const mask = parseInt(hex2, 16);
  const res = [];
  for (let i = 0; i < 8; i++) {
    if ((mask & (1 << i)) !== 0) res.push(i + 1);
  }
  return res;
}

function formatJJHHMM(dateObj) {
  const d = dateObj || new Date();
  const jj = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return jj + hh + mm;
}

function computeLevel(pct) {
  if (pct >= 85) return 'TBM';
  if (pct >= 60) return 'MS';
  if (pct >= 35) return 'MF';
  return 'MI';
}

/* ==========================================================================
   JOURNALISATION GOOGLE SHEETS (APPS SCRIPT)
   ========================================================================== */
function sendSheetLog(payload) {
  return MissionCore.sendSheetLog({
    url: LOG_WEBAPP_URL,
    type: payload.type,
    missionId: MISSION_ID,
    title: MISSION_TITLE,
    payload,
    skipProfMode: LOG_SKIP_PROF_MODE,
    profMode: state.profMode,
    stripForceTest: true
  });
}

function testGoogleSheetsLogs() {
  const now = new Date();
  const fakeBits = '11101101';
  const rep4 = bitsToHex4(fakeBits);
  const forced2 = '00';
  const jjhhmm = formatJJHHMM(now);
  const sel4 = randomSel4();
  const core = `${MISSION_ID}-TEST-06-08-05-${rep4}-${forced2}-${jjhhmm}-${sel4}`;
  const codeTest = `${core}-${_sig4(core)}`;

  sendSheetLog({
    _forceTest: true,
    type: 'connexion',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: location.href,
    userAgent: navigator.userAgent,
    idEleve: 'TEST',
    evenement: 'DEMARRAGE'
  });

  sendSheetLog({
    _forceTest: true,
    type: 'code',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: location.href,
    userAgent: navigator.userAgent,
    idEleve: 'TEST',
    codeBilan: codeTest,
    score: 6,
    nbQ: TOTAL_QUESTIONS,
    taux: 75,
    niveau: 'MS',
    dureeMin: 5,
    cadenasForces: 'Aucun',
    questionsRatees: 'Q4, Q7'
  });

  alert("Test envoyé vers Google Sheets !\n\n1) Onglet web_connexion : idEleve = TEST (DEMARRAGE)\n2) Onglet web_codes : " + codeTest + "\n\nVérifiez votre feuille de calcul dans quelques secondes.");
}

/* ==========================================================================
   ÉTAT DE L'APPLICATION
   ========================================================================== */
const state = {
  started: false,
  currentStudentId: '',
  startTime: null,
  currentStep: 1,
  unlockedStep: 1,
  completedSteps: new Set(),
  forcedLocks: new Set(),
  profMode: false,
  mpfArmedTimer: null,
  // Mission 1
  m1Visited: new Set(),
  // Mission 2
  m2LineMode: 'center',
  m2IRMode: 'GO',
  m2TestedObs: false,
  m2TestedLines: new Set(['center']),
  m2TestedIR: false,
  // Mission 3
  m3Bat: 4.5,
  m3Switch: false,
  m3Cmd: 'stop',
  m3TestedCut: false,
  m3TestedFwd: false,
  m3TestedRev: false,
  // Mission 4
  m4CurrentCase: 1,
  m4SolvedCases: new Set(),
  // Mission 5 Quiz
  quizDeck: [],
  quizIndex: 0,
  qScore: 0,
  fixedResults: Array(TOTAL_QUESTIONS).fill(0),
  quizAnsweredCurrent: false,
  bilanLocked: false,
  generatedCode: ''
};

/* ==========================================================================
   UTILITAIRES UI (TOAST, MODALES, NAVIGATION)
   ========================================================================== */
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

function updateProgressUI() {
  const doneCount = state.completedSteps.size;
  const pct = Math.round((doneCount / TOTAL_STEPS) * 100);
  document.getElementById('progress-label').textContent = `${pct} % (${doneCount} / ${TOTAL_STEPS} missions)`;
  document.getElementById('progress-fill').style.width = `${pct}%`;

  for (let i = 1; i <= TOTAL_STEPS; i++) {
    const btn = document.querySelector(`.step-btn[data-step="${i}"]`);
    const ico = document.getElementById(`ico-${i}`);
    btn.classList.remove('unlocked', 'current', 'done');
    if (state.completedSteps.has(i)) {
      btn.classList.add('done');
      ico.textContent = '✓';
    } else if (i <= state.unlockedStep) {
      btn.classList.add('unlocked');
      ico.textContent = String(i);
    } else {
      ico.textContent = '🔒';
    }
    if (i === state.currentStep && state.started) {
      btn.classList.add('current');
    }
  }
  updateHeaderLocks();
}

function updateHeaderLocks() {
  for (let lockNum = 1; lockNum <= 4; lockNum++) {
    const badge = document.getElementById(`header-lock-${lockNum}`);
    const box = document.getElementById(`lock-box-${lockNum}`);
    if (!badge || !box) continue;

    badge.classList.remove('locked', 'ready', 'open', 'forced');

    let status;
    let text;
    if (state.forcedLocks.has(lockNum)) {
      status = 'forced';
      text = `⚠️ Cadenas ${lockNum} forcé`;
    } else if (box.classList.contains('unlocked') || state.completedSteps.has(lockNum)) {
      status = 'open';
      text = `✅ Cadenas ${lockNum} ouvert`;
    } else if (box.classList.contains('ready')) {
      status = 'ready';
      text = `🔓 Cadenas ${lockNum} prêt`;
    } else {
      status = 'locked';
      text = `🔒 Cadenas ${lockNum}`;
    }

    badge.classList.add(status);
    badge.textContent = text;
    badge.setAttribute('aria-label', text);
  }
}

function goToStep(n) {
  if (!state.started) {
    showToast("Saisis d'abord ton identifiant élève à 4 caractères.");
    return;
  }
  if (n > state.unlockedStep && !state.profMode) {
    showToast(`🔒 Déverrouille d'abord le Cadenas ${n - 1} pour accéder à la Mission ${n} !`);
    return;
  }
  state.currentStep = n;
  for (let i = 1; i <= TOTAL_STEPS; i++) {
    document.getElementById(`step-${i}`).classList.toggle('hidden', i !== n);
  }
  updateProgressUI();
  if (n === 5 && state.quizDeck.length === 0 && !state.bilanLocked) {
    initQuizAttempt();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ==========================================================================
   IDENTIFICATION ÉLÈVE (#start-gate)
   ========================================================================== */
const idInput = document.getElementById('student-id-input');
const startBtn = document.getElementById('btn-start-mission');
const idHint = document.getElementById('id-hint');

function normalizeId(raw) {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4);
}

idInput.addEventListener('input', () => {
  const clean = normalizeId(idInput.value);
  idInput.value = clean;
  idHint.textContent = `${clean.length} / 4 caractères saisis`;
  startBtn.disabled = clean.length !== 4;
});

idInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !startBtn.disabled) launchMissionWithId();
});

function launchMissionWithId(studentId = '') {
  const clean = normalizeId(studentId || idInput.value);
  if (clean.length !== 4) return;
  state.currentStudentId = clean;
  state.startTime = Date.now();
  state.started = true;

  document.getElementById('start-gate').classList.add('hidden');
  document.getElementById('hero-status').classList.remove('hidden');
  document.getElementById('progress-wrap').classList.remove('hidden');
  document.getElementById('id-pill-text').textContent = `ID : ${state.currentStudentId}`;

  sendSheetLog({
    type: 'connexion',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: location.href,
    userAgent: navigator.userAgent,
    idEleve: state.currentStudentId,
    evenement: 'DEMARRAGE'
  });

  goToStep(1);
  openModal('modal-objectifs');
}

/* ==========================================================================
   MISSION 1 : ANATOMIE DU ROBOT MAQUEEN
   ========================================================================== */
const MAQUEEN_PARTS = {
  sr04: {
    name: 'Capteur à ultrasons (HC-SR04 / SR04P)',
    chain: "Chaîne d'information — ACQUÉRIR",
    pill: 'pill-info',
    desc: "Émet des ultrasons et mesure le temps de retour de l'écho pour calculer la distance d'un obstacle devant le robot (2 cm à 400 cm).",
    tip: "Il transforme une grandeur physique (distance) en signal électrique envoyé à la carte micro:bit."
  },
  leds: {
    name: '2 LEDs rouges avant & Buzzer piézoélectrique',
    chain: "Chaîne d'information — COMMUNIQUER",
    pill: 'pill-green',
    desc: "Les 2 LEDs rouges éclairent ou clignotent comme des phares/clignotants, et le buzzer émet des signaux sonores ou des mélodies.",
    tip: "Ce sont des interfaces Homme-Machine (IHM) qui informent l'utilisateur de l'état du robot."
  },
  microbit: {
    name: 'Carte programmable BBC micro:bit',
    chain: "Chaîne d'information — TRAITER (et COMMUNIQUER)",
    pill: 'pill-purple',
    desc: "C'est le cerveau du robot. Son microcontrôleur exécute le programme (MakeCode / Python), compare les valeurs des capteurs et envoie les ordres.",
    tip: "Elle embarque aussi une matrice 5×5 LEDs et une liaison radio/Bluetooth pour communiquer."
  },
  power: {
    name: 'Coupleur 3 piles AAA (4,5 V) + Interrupteur ON/OFF',
    chain: "Chaîne d'énergie — ALIMENTER & DISTRIBUER",
    pill: 'pill-energy',
    desc: "Les 3 piles AAA en série fournissent 4,5 V d'énergie électrique. L'interrupteur général et le circuit pilote moteur (pont en H sur la carte) distribuent cette énergie.",
    tip: "Sans piles chargées ou avec l'interrupteur sur OFF, aucune énergie ne circule dans le robot."
  },
  line: {
    name: '2 Capteurs suiveurs de ligne infrarouges (Line-L & Line-R)',
    chain: "Chaîne d'information — ACQUÉRIR",
    pill: 'pill-info',
    desc: "Placés sous l'avant du châssis (broches P13 et P14), ils détectent la réflexion de la lumière infrarouge pour distinguer une ligne noire (valeur 0) d'un fond blanc (valeur 1).",
    tip: "Ils permettent au robot de suivre automatiquement une piste tracée au sol."
  },
  motors_rgb: {
    name: '2 Motoréducteurs N20 + Roues & 4 LEDs RGB (NeoPixel)',
    chain: "Chaîne d'énergie — CONVERTIR & TRANSMETTRE (+ RGB : Communiquer)",
    pill: 'pill-energy',
    desc: "Les 2 moteurs électriques (M1 gauche, M2 droite) convertissent l'électricité en rotation. Leurs engrenages métalliques (réduction 1:150) et les roues transmettent ce mouvement au sol.",
    tip: "Autour des moteurs, 4 LEDs RGB multicolores éclairent sous le robot (fonction Communiquer)."
  }
};

function setMaqueenView(view) {
  document.getElementById('svg-maqueen-top').classList.toggle('hidden', view !== 'top');
  document.getElementById('svg-maqueen-bottom').classList.toggle('hidden', view !== 'bottom');
  document.getElementById('m1-chips-top').classList.toggle('hidden', view !== 'top');
  document.getElementById('m1-chips-bottom').classList.toggle('hidden', view !== 'bottom');
  document.getElementById('btn-view-top').classList.toggle('active', view === 'top');
  document.getElementById('btn-view-bottom').classList.toggle('active', view === 'bottom');
}

function inspectPart(key) {
  const p = MAQUEEN_PARTS[key];
  if (!p) return;
  state.m1Visited.add(key);

  const hsMap = { sr04: 'hs-sr04', leds: 'hs-leds', microbit: 'hs-microbit', power: 'hs-power', line: 'hs-line', motors_rgb: 'hs-motors-rgb' };
  const el = document.getElementById(hsMap[key]);
  if (el) el.classList.add('visited');
  const chip = document.getElementById(`chip-${key}`);
  if (chip) chip.classList.add('visited');

  document.getElementById('m1-part-info').innerHTML = `
    <span class="pill ${p.pill}">${p.chain}</span>
    <h3 style="margin:10px 0 8px;">${p.name}</h3>
    <p style="font-size:0.93rem;margin:0 0 10px;">${p.desc}</p>
    <div style="background:#f8fafc;border-left:4px solid var(--blue);padding:9px 12px;border-radius:6px;font-size:0.86rem;color:#334155;">
      <strong>À retenir :</strong> ${p.tip}
    </div>
  `;

  const topKeys = ['sr04', 'leds', 'microbit', 'power'];
  const botKeys = ['line', 'motors_rgb'];
  const topDone = topKeys.filter(k => state.m1Visited.has(k)).length;
  const botDone = botKeys.filter(k => state.m1Visited.has(k)).length;

  const chkTop = document.getElementById('m1-chk-top');
  chkTop.classList.toggle('ok', topDone === 4);
  chkTop.innerHTML = `${topDone === 4 ? '✅' : '⬜'} Inspecter les 4 composants (vue de dessus) : <strong id="m1-top-count">${topDone}/4</strong>`;

  const chkBot = document.getElementById('m1-chk-bot');
  chkBot.classList.toggle('ok', botDone === 2);
  chkBot.innerHTML = `${botDone === 2 ? '✅' : '⬜'} Basculer dessous &amp; inspecter les 2 composants : <strong id="m1-bot-count">${botDone}/2</strong>`;

  if (topDone === 4 && botDone === 2) {
    enableLockForm(1);
  }
}

function enableLockForm(lockNum) {
  const box = document.getElementById(`lock-box-${lockNum}`);
  if (box.classList.contains('unlocked')) return;
  box.classList.add('ready');
  document.getElementById(`lock-hint-${lockNum}`).classList.add('hidden');
  document.getElementById(`lock-form-${lockNum}`).classList.remove('hidden');
  updateHeaderLocks();
}

function unlockMissionLock(lockNum, forced = false) {
  const box = document.getElementById(`lock-box-${lockNum}`);
  box.classList.remove('ready');
  box.classList.add('unlocked');
  document.getElementById(`lock-hint-${lockNum}`).classList.add('hidden');
  document.getElementById(`lock-form-${lockNum}`).classList.add('hidden');
  document.getElementById(`btn-force-${lockNum}`).classList.add('hidden');

  const pill = document.getElementById(`m${lockNum}-status-pill`);
  pill.className = 'pill pill-green';
  pill.textContent = forced ? `Cadenas ${lockNum} forcé` : `Cadenas ${lockNum} ouvert ✓`;

  state.completedSteps.add(lockNum);
  if (state.unlockedStep < lockNum + 1) state.unlockedStep = lockNum + 1;
  updateProgressUI();

  const fb = document.getElementById(`lock-fb-${lockNum}`);
  const nextLabel = lockNum < 4 ? `Passer à la Mission ${lockNum + 1} →` : `Accéder au Quiz final (Mission 5) →`;
  fb.innerHTML = `
    <div class="feedback-msg ${forced ? 'warn' : 'ok'}" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
      <span>${forced ? `⚠️ Cadenas ${lockNum} forcé (enregistré dans le Code Bilan).` : `🎉 Bravo ! Cadenas ${lockNum} déverrouillé !`}</span>
      <button class="btn btn-success btn-sm" onclick="goToStep(${lockNum + 1})">${nextLabel}</button>
    </div>
  `;
}

function checkLock1() {
  const a1 = document.getElementById('l1-q1').value;
  const a2 = document.getElementById('l1-q2').value;
  const a3 = document.getElementById('l1-q3').value;
  const a4 = document.getElementById('l1-q4').value;
  const fb = document.getElementById('lock-fb-1');
  if (!a1 || !a2 || !a3 || !a4) {
    fb.innerHTML = `<div class="feedback-msg err">Complète les 4 menus déroulants avant de valider.</div>`;
    return;
  }
  if (a1 === 'info' && a2 === 'energie' && a3 === 'info' && a4 === 'energie') {
    unlockMissionLock(1, false);
  } else {
    fb.innerHTML = `<div class="feedback-msg err">Ce n'est pas tout à fait exact. Rappel : capteurs + micro:bit = Chaîne d'information ; piles + moteurs/roues = Chaîne d'énergie.</div>`;
  }
}

/* ==========================================================================
   MISSION 2 : SIMULATEUR CHAÎNE D'INFORMATION
   ========================================================================== */
function setM2Line(mode) {
  state.m2LineMode = mode;
  state.m2TestedLines.add(mode);
  ['center', 'left', 'right'].forEach(m => {
    document.getElementById(`m2-ln-${m}`).classList.toggle('active', m === mode);
  });
  updateM2Sim();
}

function setM2IR(mode) {
  state.m2IRMode = mode;
  state.m2TestedIR = true;
  updateM2Sim();
}

function updateM2Sim() {
  const dist = parseInt(document.getElementById('m2-dist-slider').value, 10);
  document.getElementById('m2-dist-val').textContent = `${dist} cm`;
  if (dist < 15) state.m2TestedObs = true;

  const lineMap = {
    center: { txt: 'Ligne : [0 , 0]', dec: 'Avancer droit', ord: 'ORDRE : M1=150 | M2=150', led: '#22c55e', ledTxt: 'LEDs : Vertes' },
    left:   { txt: 'Ligne : [0 , 1]', dec: 'Tourner gauche', ord: 'ORDRE : M1=40 | M2=160', led: '#eab308', ledTxt: 'LED G : Clignote' },
    right:  { txt: 'Ligne : [1 , 0]', dec: 'Tourner droite', ord: 'ORDRE : M1=160 | M2=40', led: '#eab308', ledTxt: 'LED D : Clignote' }
  };

  let l1 = 'VOIE LIBRE';
  let l2 = lineMap[state.m2LineMode].dec;
  let ord = lineMap[state.m2LineMode].ord;
  let ledL = lineMap[state.m2LineMode].led;
  let ledR = lineMap[state.m2LineMode].led;
  let ledTxt = lineMap[state.m2LineMode].ledTxt;
  let buzTxt = 'Buzzer : Muet';

  if (state.m2IRMode === 'STOP') {
    l1 = 'ARRÊT IR';
    l2 = 'Stop télécommande';
    ord = 'ORDRE : M1=0 | M2=0 (STOP)';
    ledL = '#64748b'; ledR = '#64748b';
    ledTxt = 'LEDs : Éteintes';
    buzTxt = 'Buzzer : Bip court';
  } else if (dist < 15) {
    l1 = 'OBSTACLE !';
    l2 = `d = ${dist} cm < 15`;
    ord = 'ORDRE : M1=0 | M2=0 (STOP)';
    ledL = '#ef4444'; ledR = '#ef4444';
    ledTxt = 'LEDs : Rouges !';
    buzTxt = 'Buzzer : ALERTE !';
  } else if (state.m2LineMode === 'left') {
    ledR = '#334155';
  } else if (state.m2LineMode === 'right') {
    ledL = '#334155';
  }

  document.getElementById('svg-acq-dist').textContent = `Ultrason : ${dist} cm`;
  document.getElementById('svg-acq-line').textContent = lineMap[state.m2LineMode].txt;
  document.getElementById('svg-acq-ir').textContent = `IR : ${state.m2IRMode}`;
  document.getElementById('svg-tra-l1').textContent = l1;
  document.getElementById('svg-tra-l2').textContent = l2;
  document.getElementById('svg-led-l').setAttribute('fill', ledL);
  document.getElementById('svg-led-r').setAttribute('fill', ledR);
  document.getElementById('svg-com-ihm').textContent = ledTxt;
  document.getElementById('svg-com-buz').textContent = buzTxt;
  document.getElementById('svg-ordre-out').textContent = ord;

  // Checklist M2
  if (state.m2TestedObs) {
    const c = document.getElementById('m2-chk-obs');
    c.classList.add('ok');
    c.textContent = '✅ Alerte obstacle déclenchée (< 15 cm)';
  }
  const lineCnt = Math.min(2, state.m2TestedLines.size);
  const chkLine = document.getElementById('m2-chk-line');
  chkLine.classList.toggle('ok', lineCnt >= 2);
  chkLine.innerHTML = `${lineCnt >= 2 ? '✅' : '⬜'} Tester au moins 2 positions de suivi de ligne (<strong id="m2-line-cnt">${lineCnt}/2</strong>)`;
  if (state.m2TestedIR) {
    const c = document.getElementById('m2-chk-ir');
    c.classList.add('ok');
    c.textContent = '✅ Commande télécommande IR testée';
  }

  if (state.m2TestedObs && lineCnt >= 2 && state.m2TestedIR) {
    enableLockForm(2);
  }
}

function checkLock2() {
  const acq = document.getElementById('l2-acq').value;
  const tra = document.getElementById('l2-tra').value;
  const com = document.getElementById('l2-com').value;
  const fb = document.getElementById('lock-fb-2');
  if (!acq || !tra || !com) {
    fb.innerHTML = `<div class="feedback-msg err">Sélectionne une réponse pour chacun des 3 blocs.</div>`;
    return;
  }
  if (acq === 'capteurs' && tra === 'microbit' && com === 'ihm') {
    unlockMissionLock(2, false);
  } else {
    fb.innerHTML = `<div class="feedback-msg err">Erreur dans l'association. Vérifie : Acquérir = capteurs, Traiter = micro:bit, Communiquer = LEDs/buzzer/pistes.</div>`;
  }
}

/* ==========================================================================
   MISSION 3 : SIMULATEUR CHAÎNE D'ÉNERGIE
   ========================================================================== */
function setM3Bat(v) {
  state.m3Bat = v;
  document.getElementById('m3-bat-ok').classList.toggle('active', v > 0);
  document.getElementById('m3-bat-empty').classList.toggle('active', v === 0);
  if (v === 0) state.m3TestedCut = true;
  updateM3Sim();
}

function setM3Switch(on) {
  state.m3Switch = on;
  document.getElementById('m3-sw-on').classList.toggle('active', on);
  document.getElementById('m3-sw-off').classList.toggle('active', !on);
  if (!on) state.m3TestedCut = true;
  updateM3Sim();
}

function setM3Cmd(cmd) {
  state.m3Cmd = cmd;
  ['stop', 'mid', 'full', 'rev'].forEach(c => {
    document.getElementById(`m3-cmd-${c}`).classList.toggle('active', c === cmd);
  });
  updateM3Sim();
}

function updateM3Sim(isInit = false) {
  const hasBat = state.m3Bat > 0;
  const hasPowerAtBridge = hasBat && state.m3Switch;
  const isRunning = hasPowerAtBridge && state.m3Cmd !== 'stop';

  const cmdMeta = {
    stop: { ord: 'ORDRE : Arrêt (PWM 0%)', pwm: '0%', rpm: 0, dir: 0, action: 'Robot immobile' },
    mid:  { ord: 'ORDRE : Avant (PWM 50%)', pwm: '50%', rpm: 66, dir: 1, action: 'Le robot avance à vitesse modérée (66 tr/min)' },
    full: { ord: 'ORDRE : Avant (PWM 100%)', pwm: '100%', rpm: 133, dir: 1, action: 'Le robot avance à pleine vitesse (133 tr/min)' },
    rev:  { ord: 'ORDRE : Arrière (Pont en H inversé)', pwm: '75% (-)', rpm: 100, dir: -1, action: 'Le robot recule (polarité inversée par le pont en H)' }
  }[state.m3Cmd];

  document.getElementById('svg-e-volt').textContent = hasBat ? '4,5 V' : '0 V (Vide)';
  document.getElementById('svg-e-sw').textContent = state.m3Switch ? 'Switch : ON' : 'Switch : OFF';
  document.getElementById('svg-e-ordre').textContent = cmdMeta.ord;
  document.getElementById('svg-e-pwm').textContent = `Élec. modulée : ${hasPowerAtBridge ? cmdMeta.pwm : '0%'}`;

  const setFlow = (lineId, headId, active, color) => {
    const l = document.getElementById(lineId);
    const h = document.getElementById(headId);
    l.setAttribute('stroke', active ? color : '#cbd5e1');
    h.setAttribute('fill', active ? color : '#cbd5e1');
    l.classList.toggle('flow-active', active);
  };

  setFlow('e-arrow-1', 'e-head-1', hasBat, '#ea580c');
  setFlow('e-arrow-2', 'e-head-2', isRunning, '#2563eb');
  setFlow('e-arrow-3', 'e-head-3', isRunning, '#16a34a');

  document.getElementById('svg-e-mot').textContent = isRunning ? `${cmdMeta.rpm} tr/min` : '0 tr/min';
  document.getElementById('e-loss-line').setAttribute('stroke', isRunning ? '#dc2626' : '#cbd5e1');
  document.getElementById('svg-e-loss').textContent = isRunning
    ? 'Pertes thermiques (échauffement moteur)'
    : 'Pertes thermiques (chaleur) : nulles';

  const wheel = document.getElementById('svg-wheel-group');
  if (isRunning) {
    const dur = cmdMeta.rpm >= 130 ? '0.6s' : '1.2s';
    wheel.style.animation = `${cmdMeta.dir > 0 ? 'spinCW' : 'spinCCW'} ${dur} linear infinite`;
    document.getElementById('svg-e-wheel').textContent = cmdMeta.dir > 0 ? 'Roues : Avant ▶' : 'Roues : Arrière ◀';
    document.getElementById('svg-e-action').textContent = `Action sur la matière d'œuvre : ${cmdMeta.action}`;
  } else {
    wheel.style.animation = 'none';
    document.getElementById('svg-e-wheel').textContent = 'Roues : Arrêt';
    let why = 'Robot immobile';
    if (!hasBat) why = 'Coupure : piles déchargées (bloc Alimenter)';
    else if (!state.m3Switch) why = 'Coupure : interrupteur OFF (bloc Distribuer)';
    document.getElementById('svg-e-action').textContent = `Action sur la matière d'œuvre : ${why}`;
  }

  // Checklist M3
  if (!isInit) {
    if (!hasPowerAtBridge) state.m3TestedCut = true;
    if (isRunning && cmdMeta.dir > 0) state.m3TestedFwd = true;
    if (isRunning && cmdMeta.dir < 0) state.m3TestedRev = true;
  }

  if (state.m3TestedCut) {
    const c = document.getElementById('m3-chk-cut');
    c.classList.add('ok');
    c.textContent = "✅ Coupure d'énergie observée";
  }
  if (state.m3TestedFwd) {
    const c = document.getElementById('m3-chk-fwd');
    c.classList.add('ok');
    c.textContent = '✅ Rotation avant observée';
  }
  if (state.m3TestedRev) {
    const c = document.getElementById('m3-chk-rev');
    c.classList.add('ok');
    c.textContent = '✅ Inversion de sens (marche arrière) testée';
  }

  if (state.m3TestedCut && state.m3TestedFwd && state.m3TestedRev) {
    enableLockForm(3);
  }
}

function checkLock3() {
  const ali = document.getElementById('l3-ali').value;
  const dis = document.getElementById('l3-dis').value;
  const con = document.getElementById('l3-con').value;
  const tra = document.getElementById('l3-tra').value;
  const ctype = document.getElementById('l3-conv-type').value;
  const fb = document.getElementById('lock-fb-3');

  if (!ali || !dis || !con || !tra || !ctype) {
    fb.innerHTML = `<div class="feedback-msg err">Complète les 5 réponses avant de valider.</div>`;
    return;
  }
  if (ali === 'piles' && dis === 'pont' && con === 'moteurs' && tra === 'roues' && ctype === 'em') {
    unlockMissionLock(3, false);
  } else {
    fb.innerHTML = `<div class="feedback-msg err">Vérifie l'ordre de la chaîne d'énergie : Piles (Alimenter) → Interrupteur/Pont en H (Distribuer) → Moteurs (Convertir : Élec → Méca) → Engrenages/Roues (Transmettre).</div>`;
  }
}

/* ==========================================================================
   MISSION 4 : DIAGNOSTIC DE PANNES DNB
   ========================================================================== */
const DIAG_CASES = {
  1: {
    title: 'Panne n°1 — Le robot fonce dans les obstacles',
    text: "Symptôme : Les piles sont pleines, la carte micro:bit exécute bien le programme et fait avancer le robot, les LEDs s'allument. Pourtant, lorsqu'on place un mur à 8 cm devant lui, le robot ne freine jamais car la distance mesurée reste bloquée à 0.",
    answer: 'acq',
    explain: "Bravo ! Le bloc ACQUÉRIR est en cause : le capteur à ultrasons (HC-SR04) est mal enfiché ou défectueux."
  },
  2: {
    title: 'Panne n°2 — Le moteur tourne dans le vide',
    text: "Symptôme : Le robot reçoit bien l'ordre d'avancer. On entend nettement le moteur électrique droit tourner à l'intérieur, mais la roue droite reste immobile et le robot tourne sur place.",
    answer: 'trm',
    explain: "Exact ! Le bloc CONVERTIR (moteur) fonctionne, c'est donc le bloc TRANSMETTRE (axe, engrenage du réducteur ou roue déboîtée) qui est défaillant."
  },
  3: {
    title: 'Panne n°3 — Aucune tension envoyée au moteur gauche',
    text: "Symptôme : Le capteur détecte la piste, les piles délivrent bien 4,5 V, l'interrupteur est sur ON et la micro:bit envoie l'ordre d'avancer. Un test direct sur piles prouve que le moteur gauche fonctionne, mais sur la carte Maqueen il ne reçoit aucune électricité.",
    answer: 'dis',
    explain: "Parfait ! Le bloc DISTRIBUER (circuit pilote moteur / pont en H sur la carte) ne transmet plus le courant électrique au moteur malgré l'ordre reçu."
  }
};

function selectDiagCase(num) {
  state.m4CurrentCase = num;
  [1, 2, 3].forEach(i => {
    document.getElementById(`diag-tab-${i}`).classList.toggle('active', i === num);
  });
  const c = DIAG_CASES[num];
  const solved = state.m4SolvedCases.has(num);
  document.getElementById('diag-scenario-box').innerHTML = `
    <strong>${c.title} ${solved ? '✅ (Résolu)' : ''}</strong><br>${c.text}
  `;
  document.getElementById('diag-fb').innerHTML = solved
    ? `<div class="feedback-msg ok">${c.explain}</div>`
    : '';

  // Reset highlight SVG
  ['acq','tra','com','ali','dis','con','trm'].forEach(k => {
    const r = document.getElementById(`m4-svg-${k}`);
    if (r) r.setAttribute('stroke-width', '2');
  });
  if (solved) {
    const r = document.getElementById(`m4-svg-${c.answer}`);
    if (r) r.setAttribute('stroke-width', '4.5');
  }
}

function answerDiag(blockKey) {
  const num = state.m4CurrentCase;
  const c = DIAG_CASES[num];
  const fb = document.getElementById('diag-fb');

  if (blockKey === c.answer) {
    state.m4SolvedCases.add(num);
    document.getElementById(`m4-chk-${num}`).classList.add('ok');
    document.getElementById(`m4-chk-${num}`).textContent = `✅ Panne n°${num} résolue`;
    document.getElementById(`diag-tab-${num}`).textContent = `✅ Panne n°${num}`;
    selectDiagCase(num);

    if (state.m4SolvedCases.size === 3) {
      enableLockForm(4);
      showToast('🎉 Les 3 diagnostics sont réussis ! Défi Cadenas 4 débloqué.');
    }
  } else {
    fb.innerHTML = `<div class="feedback-msg err">Ce n'est pas ce bloc. Relis attentivement ce qui fonctionne encore dans le symptôme !</div>`;
  }
}

function checkLock4() {
  const l1 = document.getElementById('l4-link').value;
  const l2 = document.getElementById('l4-goal').value;
  const fb = document.getElementById('lock-fb-4');
  if (!l1 || !l2) {
    fb.innerHTML = `<div class="feedback-msg err">Réponds aux deux questions de synthèse.</div>`;
    return;
  }
  if (l1 === 'ordres' && l2 === 'move') {
    unlockMissionLock(4, false);
  } else {
    fb.innerHTML = `<div class="feedback-msg err">Vérifie le schéma au-dessus : Communiquer envoie des ORDRES à Distribuer pour déplacer le robot de façon autonome.</div>`;
  }
}

/* ==========================================================================
   FORÇAGE DE CADENAS (SECOURS TRACÉ DANS LE CODE BILAN)
   ========================================================================== */
function forceLock(lockNum) {
  const ok = confirm(
    `Tu es sur le point de forcer le Cadenas ${lockNum}.\n\n` +
    `⚠️ Attention : ce forçage sera enregistré dans ton Code Bilan et visible par ton professeur.\n\n` +
    `Veux-tu vraiment forcer le Cadenas ${lockNum} ?`
  );
  if (!ok) return;
  state.forcedLocks.add(lockNum);
  unlockMissionLock(lockNum, true);
}

/* ==========================================================================
   MISSION 5 : QUIZ FINAL MÉLANGÉ (8 QUESTIONS) & CODE BILAN 41 CARACTÈRES
   ========================================================================== */
const QUIZ_BANK = [
  {
    id: 0,
    notion: 'Acquérir (capteur ultrasons)',
    question: "Sur le robot DFRobot Maqueen, quel composant assure la fonction ACQUÉRIR pour détecter un obstacle à distance ?",
    options: [
      { text: "Le capteur à ultrasons (HC-SR04) situé à l'avant", correct: true },
      { text: "Les deux moteurs électriques à courant continu M1 et M2", correct: false },
      { text: "Le coupleur de 3 piles AAA (4,5 V)", correct: false },
      { text: "Le buzzer piézoélectrique intégré", correct: false }
    ],
    why: "Le capteur à ultrasons mesure la distance d'un obstacle et envoie un signal électrique à la carte micro:bit : c'est le bloc ACQUÉRIR."
  },
  {
    id: 1,
    notion: 'Traiter (carte micro:bit)',
    question: "Quel élément du robot Maqueen assure la fonction TRAITER en exécutant le programme et en prenant les décisions ?",
    options: [
      { text: "La carte programmable micro:bit", correct: true },
      { text: "Les capteurs infrarouges suiveurs de ligne", correct: false },
      { text: "Les engrenages réducteurs métalliques", correct: false },
      { text: "L'interrupteur général ON/OFF", correct: false }
    ],
    why: "La carte micro:bit contient le microcontrôleur qui exécute l'algorithme (conditions SI... ALORS...) : elle assure la fonction TRAITER."
  },
  {
    id: 2,
    notion: 'Communiquer (IHM : LEDs / buzzer)',
    question: "Parmi ces composants du robot Maqueen, lesquels assurent la fonction COMMUNIQUER vers l'utilisateur ?",
    options: [
      { text: "Les LEDs rouges, les 4 LEDs RGB (NeoPixel) et le buzzer", correct: true },
      { text: "Les 3 piles AAA et les pneus des roues", correct: false },
      { text: "Les capteurs suiveurs de ligne Line-L et Line-R", correct: false },
      { text: "Les réducteurs à engrenages 1:150", correct: false }
    ],
    why: "Les LEDs (signaux lumineux) et le buzzer (signaux sonores) informent l'utilisateur de l'état du robot : ils appartiennent au bloc COMMUNIQUER."
  },
  {
    id: 3,
    notion: 'Alimenter (3 piles AAA 4,5 V)',
    question: "Quelle fonction technique de la chaîne d'énergie est assurée par les 3 piles AAA (4,5 V) placées sur le Maqueen ?",
    options: [
      { text: "Alimenter", correct: true },
      { text: "Distribuer", correct: false },
      { text: "Convertir", correct: false },
      { text: "Transmettre", correct: false }
    ],
    why: "Les 3 piles AAA fournissent l'énergie électrique nécessaire au fonctionnement du robot : c'est la fonction ALIMENTER."
  },
  {
    id: 4,
    notion: 'Distribuer (interrupteur & pont en H)',
    question: "Quel ensemble de la chaîne d'énergie reçoit les ordres de la micro:bit pour moduler l'électricité envoyée aux moteurs (vitesse et sens) ?",
    options: [
      { text: "L'interrupteur ON/OFF et le pilote moteur (pont en H)", correct: true },
      { text: "Le capteur à ultrasons HC-SR04", correct: false },
      { text: "Les roues motrices et la bille folle avant", correct: false },
      { text: "La matrice 5×5 LEDs de la carte micro:bit", correct: false }
    ],
    why: "Le circuit pilote moteur (pont en H) et l'interrupteur laissent passer, coupent ou inversent le courant électrique vers les moteurs : c'est la fonction DISTRIBUER."
  },
  {
    id: 5,
    notion: 'Convertir (moteurs : élec. → méca.)',
    question: "Quelle conversion d'énergie réalisent les deux moteurs électriques (M1 et M2) du robot Maqueen ?",
    options: [
      { text: "Énergie électrique → Énergie mécanique de rotation (+ pertes thermiques)", correct: true },
      { text: "Énergie mécanique → Énergie électrique", correct: false },
      { text: "Énergie lumineuse → Énergie chimique", correct: false },
      { text: "Énergie thermique → Énergie électrique", correct: false }
    ],
    why: "Les moteurs sont des actionneurs qui convertissent l'énergie électrique reçue en énergie mécanique de rotation (avec un léger échauffement par pertes thermiques)."
  },
  {
    id: 6,
    notion: 'Transmettre (engrenages & roues)',
    question: "Sur le robot Maqueen, quels éléments mécaniques assurent la fonction TRANSMETTRE jusqu'au sol ?",
    options: [
      { text: "Les réducteurs à engrenages, les axes et les roues motrices", correct: true },
      { text: "Les 3 piles AAA et le connecteur d'alimentation", correct: false },
      { text: "Le récepteur infrarouge et les suiveurs de ligne", correct: false },
      { text: "Les pistes du circuit imprimé entre capteurs et micro:bit", correct: false }
    ],
    why: "Les engrenages réducteurs adaptent la vitesse et augmentent le couple, puis les axes et les roues transmettent ce mouvement au sol pour faire avancer le robot."
  },
  {
    id: 7,
    notion: 'Lien Info ↔ Énergie (Ordres)',
    question: "Comment la chaîne d'information commande-t-elle la chaîne d'énergie sur le schéma fonctionnel du Maqueen ?",
    options: [
      { text: "Le bloc Communiquer envoie des ordres au bloc Distribuer", correct: true },
      { text: "Le bloc Alimenter envoie des piles au bloc Acquérir", correct: false },
      { text: "Le bloc Transmettre envoie des données au bloc Traiter", correct: false },
      { text: "Les deux chaînes ne sont jamais reliées entre elles", correct: false }
    ],
    why: "C'est le flux d'ORDRES issu du bloc COMMUNIQUER qui pilote le pré-actionneur du bloc DISTRIBUER (pont en H)."
  }
];

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function initQuizAttempt() {
  if (state.bilanLocked) return;
  state.quizDeck = shuffleArray(QUIZ_BANK).map(q => ({
    id: q.id,
    notion: q.notion,
    question: q.question,
    why: q.why,
    options: shuffleArray(q.options)
  }));
  state.quizIndex = 0;
  state.qScore = 0;
  state.fixedResults = Array(TOTAL_QUESTIONS).fill(0);
  state.quizAnsweredCurrent = false;

  document.getElementById('quiz-area').classList.remove('hidden');
  document.getElementById('bilan-area').classList.add('hidden');
  document.getElementById('m5-status-pill').textContent = 'Quiz en cours';
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const q = state.quizDeck[state.quizIndex];
  state.quizAnsweredCurrent = false;
  document.getElementById('quiz-counter').textContent = `Question ${state.quizIndex + 1} / ${TOTAL_QUESTIONS}`;
  document.getElementById('quiz-live-score').textContent = `Score provisoire : ${state.qScore} / ${TOTAL_QUESTIONS}`;
  document.getElementById('quiz-question-text').textContent = q.question;

  const optsDiv = document.getElementById('quiz-options');
  optsDiv.innerHTML = '';
  q.options.forEach((opt, idx) => {
    const b = document.createElement('button');
    b.className = 'q-opt';
    b.textContent = opt.text;
    b.onclick = () => selectQuizOption(idx, b);
    optsDiv.appendChild(b);
  });

  const exp = document.getElementById('quiz-explain');
  exp.classList.add('hidden');
  exp.innerHTML = '';

  const nextBtn = document.getElementById('btn-quiz-next');
  nextBtn.classList.add('hidden');
  nextBtn.textContent = state.quizIndex === TOTAL_QUESTIONS - 1 ? 'Voir mon bilan →' : 'Question suivante →';
}

function selectQuizOption(optIdx, btnEl) {
  if (state.quizAnsweredCurrent) return;
  state.quizAnsweredCurrent = true;

  const q = state.quizDeck[state.quizIndex];
  const chosen = q.options[optIdx];
  const allBtns = document.querySelectorAll('#quiz-options .q-opt');
  allBtns.forEach((b, i) => {
    b.disabled = true;
    if (q.options[i].correct) b.classList.add('correct');
  });

  if (chosen.correct) {
    state.qScore++;
    state.fixedResults[q.id] = 1;
  } else {
    btnEl.classList.add('wrong');
    state.fixedResults[q.id] = 0;
  }

  document.getElementById('quiz-live-score').textContent = `Score provisoire : ${state.qScore} / ${TOTAL_QUESTIONS}`;

  const exp = document.getElementById('quiz-explain');
  exp.className = `feedback-msg ${chosen.correct ? 'ok' : 'err'}`;
  exp.innerHTML = `<strong>${chosen.correct ? '✅ Bonne réponse !' : '❌ Pas tout à fait.'} Pourquoi ?</strong> ${q.why}`;
  exp.classList.remove('hidden');

  document.getElementById('btn-quiz-next').classList.remove('hidden');
}

function nextQuizQuestion() {
  if (state.quizIndex < TOTAL_QUESTIONS - 1) {
    state.quizIndex++;
    renderQuizQuestion();
  } else {
    showQuizBilan();
  }
}

function showQuizBilan() {
  document.getElementById('quiz-area').classList.add('hidden');
  document.getElementById('bilan-area').classList.remove('hidden');

  const pct = Math.round((state.qScore / TOTAL_QUESTIONS) * 100);
  const niv = computeLevel(pct);
  const nivLabels = {
    TBM: 'TBM — Très bonne maîtrise',
    MS:  'MS — Maîtrise satisfaisante',
    MF:  'MF — Maîtrise fragile',
    MI:  'MI — Maîtrise insuffisante'
  };

  document.getElementById('bilan-title').textContent = `Score : ${state.qScore} / ${TOTAL_QUESTIONS} (${pct} %)`;
  document.getElementById('bilan-subtitle').textContent =
    state.forcedLocks.size > 0
      ? `Identifiant : ${state.currentStudentId} • Cadenas forcés : ${Array.from(state.forcedLocks).sort().join(', ')}`
      : `Identifiant : ${state.currentStudentId} • Aucun cadenas forcé`;

  const nivEl = document.getElementById('bilan-niveau');
  nivEl.className = `niveau-badge niv-${niv}`;
  nivEl.textContent = nivLabels[niv];

  const okList = document.getElementById('notions-ok-list');
  const koList = document.getElementById('notions-ko-list');
  okList.innerHTML = '';
  koList.innerHTML = '';

  QUIZ_BANK.forEach((q, idx) => {
    const li = document.createElement('li');
    li.textContent = `Q${idx + 1} — ${q.notion}`;
    if (state.fixedResults[idx] === 1) okList.appendChild(li);
    else koList.appendChild(li);
  });

  if (!okList.children.length) okList.innerHTML = '<li style="color:var(--muted);">Aucune notion validée pour le moment.</li>';
  if (!koList.children.length) koList.innerHTML = '<li style="color:#166534;">Aucune ! Tout est parfaitement maîtrisé.</li>';

  if (state.qScore === TOTAL_QUESTIONS) {
    document.getElementById('bilan-choice-box').classList.add('hidden');
    generateAndDisplayBilanCode();
  } else {
    document.getElementById('bilan-choice-box').classList.remove('hidden');
    document.getElementById('code-bilan-box').classList.add('hidden');
    document.getElementById('m5-status-pill').textContent = 'Choix bilan / nouvelle tentative';
  }
}

function restartQuiz() {
  if (state.bilanLocked) return;
  initQuizAttempt();
}

function confirmAndGenerateBilan() {
  const ok = confirm(
    "Es-tu sûr de vouloir générer ton Code Bilan maintenant ?\n\n" +
    "Une fois le code généré, le quiz est définitivement verrouillé pour cette session."
  );
  if (!ok) return;
  generateAndDisplayBilanCode();
}

function generateAndDisplayBilanCode() {
  if (state.bilanLocked) return;
  state.bilanLocked = true;

  const elapsedMs = state.startTime ? (Date.now() - state.startTime) : 60000;
  const dureeMin = Math.max(1, Math.min(99, Math.round(elapsedMs / 60000)));
  const scoreStr = String(state.qScore).padStart(2, '0');
  const nbqStr = String(TOTAL_QUESTIONS).padStart(2, '0');
  const dureeStr = String(dureeMin).padStart(2, '0');
  const rep4 = bitsToHex4(state.fixedResults.join(''));
  const forced2 = forcedSetToHex2(state.forcedLocks);
  const jjhhmm = formatJJHHMM(new Date());
  const sel4 = randomSel4();

  const core = `${MISSION_ID}-${state.currentStudentId}-${scoreStr}-${nbqStr}-${dureeStr}-${rep4}-${forced2}-${jjhhmm}-${sel4}`;
  const cle4 = _sig4(core);
  const fullCode = `${core}-${cle4}`;

  state.generatedCode = fullCode;
  state.completedSteps.add(5);
  updateProgressUI();

  document.getElementById('bilan-choice-box').classList.add('hidden');
  document.getElementById('code-bilan-box').classList.remove('hidden');
  document.getElementById('code-bilan-value').textContent = fullCode;
  document.getElementById('m5-status-pill').textContent = 'Mission terminée ✓';

  const pct = Math.round((state.qScore / TOTAL_QUESTIONS) * 100);
  const niv = computeLevel(pct);
  const forcedArr = Array.from(state.forcedLocks).sort((a, b) => a - b);
  const failedQs = [];
  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
    if (state.fixedResults[i] === 0) failedQs.push(`Q${i + 1}`);
  }

  sendSheetLog({
    type: 'code',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: location.href,
    userAgent: navigator.userAgent,
    idEleve: state.currentStudentId,
    codeBilan: fullCode,
    score: state.qScore,
    nbQ: TOTAL_QUESTIONS,
    taux: pct,
    niveau: niv,
    dureeMin: dureeMin,
    cadenasForces: forcedArr.length ? forcedArr.map(n => `C${n}`).join(', ') : 'Aucun',
    questionsRatees: failedQs.length ? failedQs.join(', ') : 'Aucune'
  });
}

function copyBilanCode() {
  if (!state.generatedCode) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(state.generatedCode)
      .then(() => showToast('📋 Code Bilan copié dans le presse-papiers !'))
      .catch(() => fallbackCopy(state.generatedCode));
  } else {
    fallbackCopy(state.generatedCode);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  showToast('📋 Code Bilan copié !');
}

function restartWholeMission() {
  if (confirm("Recommencer toute la mission depuis l'écran d'identification ?")) {
    location.reload();
  }
}

/* ==========================================================================
   MODE PROF DISCRET & DÉCODEUR DE CLASSE
   ========================================================================== */
const badgeClasse = document.getElementById('badge-classe');
const btnMpf = document.getElementById('btn-mpf');

badgeClasse.addEventListener('click', () => {
  btnMpf.disabled = false;
  btnMpf.classList.add('armed');
  badgeClasse.classList.add('armed');
  clearTimeout(state.mpfArmedTimer);
  state.mpfArmedTimer = setTimeout(() => {
    if (!state.profMode) {
      btnMpf.disabled = true;
      btnMpf.classList.remove('armed');
      badgeClasse.classList.remove('armed');
    }
  }, 5000);
});

function openProfModal() {
  if (btnMpf.disabled) return;
  document.getElementById('prof-pwd-input').value = '';
  document.getElementById('prof-pwd-err').classList.add('hidden');
  openModal('modal-prof-pwd');
  setTimeout(() => document.getElementById('prof-pwd-input').focus(), 60);
}

document.getElementById('prof-pwd-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitProfPwd();
});

function submitProfPwd() {
  const val = document.getElementById('prof-pwd-input').value.trim();
  if (val === PROF_PWD) {
    closeModal('modal-prof-pwd');
    state.profMode = true;
    document.getElementById('prof-panel').classList.remove('hidden');
    showToast('🔓 Mode Professeur activé (logs Sheets mis en pause)');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    document.getElementById('prof-pwd-err').classList.remove('hidden');
  }
}

function exitProfMode() {
  state.profMode = false;
  document.getElementById('prof-panel').classList.add('hidden');
  btnMpf.disabled = true;
  btnMpf.classList.remove('armed');
  badgeClasse.classList.remove('armed');
  showToast('Mode Professeur fermé.');
}

function profUnlockAll() {
  if (!state.started) {
    state.currentStudentId = 'PROF';
    state.startTime = Date.now();
    state.started = true;
    document.getElementById('start-gate').classList.add('hidden');
    document.getElementById('hero-status').classList.remove('hidden');
    document.getElementById('progress-wrap').classList.remove('hidden');
    document.getElementById('id-pill-text').textContent = 'ID : PROF';
  }
  state.unlockedStep = TOTAL_STEPS;
  for (let i = 1; i <= 4; i++) {
    enableLockForm(i);
    state.completedSteps.add(i);
  }
  updateProgressUI();
  goToStep(1);
  showToast('🔓 Les 5 missions et formulaires de cadenas sont débloqués.');
}

function runImportedQuizDemo() {
  state.profMode = true;
  if (!state.started) profUnlockAll();
  state.bilanLocked = false;
  state.quizDone = true;
  state.fixedResults = new Array(TOTAL_QUESTIONS).fill(0);
  state.qScore = 0;
  goToStep(TOTAL_STEPS);
  showQuizBilan();
}

window.getImportedCompletedLocks = () =>
  Array.from(state.completedSteps).filter((number) => number <= 4).sort((a, b) => a - b);

document.addEventListener('mission-prof-mode-change', (event) => {
  state.profMode = Boolean(event.detail?.active);
  updateProgressUI();
});

function profResetAll() {
  if (confirm("Réinitialiser complètement l'application ?")) {
    location.reload();
  }
}

const CODE_REGEX = /(([3456][A-Z])-([A-Z0-9]{4})-(\d{2})-(\d{2})-(\d{2})-([0-9A-F]{4})-([0-9A-F]{2})-(\d{6})-([A-Z0-9]{4})-([A-Z0-9]{4}))/i;
let lastDecodedRows = [];

function buildSampleCode(id, bitsStr, forcedArr, dureeMin, jjhhmm, sel4Override) {
  const nbQ = bitsStr.length;
  const sc = bitsStr.split('').filter(b => b === '1').length;
  const rep4 = bitsToHex4(bitsStr);
  const fSet = new Set(forcedArr);
  const f2 = forcedSetToHex2(fSet);
  const sel4 = sel4Override || randomSel4();
  const core = `${MISSION_ID}-${id}-${String(sc).padStart(2,'0')}-${String(nbQ).padStart(2,'0')}-${String(dureeMin).padStart(2,'0')}-${rep4}-${f2}-${jjhhmm}-${sel4}`;
  return `${core}-${_sig4(core)}`;
}

function fillProfSampleCodes() {
  const ts = formatJJHHMM(new Date());
  const sharedSel = 'K7M9';
  const c1 = buildSampleCode('AL3C', '11111111', [], 11, ts, sharedSel);
  const c2 = buildSampleCode('BN3C', '11011011', [2], 8, ts, 'P4R2');
  const c3 = buildSampleCode('CH3C', '11111111', [], 11, ts, sharedSel); // même sel4 -> COPIE DETECTEE
  const c4 = buildSampleCode('DM3C', '10010100', [1, 3], 1, ts, 'W8V3');  // durée <= 1 min

  document.getElementById('prof-codes-input').value =
    `Alice Martin : ${c1}\n` +
    `Bilal Ndiaye : ${c2}\n` +
    `Chloé Huet : ${c3}\n` +
    `Damien Moreau : ${c4}`;
  decodeClassCodes();
}

function decodeClassCodes() {
  const raw = document.getElementById('prof-codes-input').value.trim();
  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (!lines.length) {
    showToast('Collez au moins un Code Bilan à décoder.');
    return;
  }

  const parsed = [];
  const selCounts = {};

  lines.forEach((line, idx) => {
    const m = line.match(CODE_REGEX);
    if (!m) {
      parsed.push({ label: line.slice(0, 30), valid: false, status: 'Format invalide' });
      return;
    }
    const full = m[1].toUpperCase();
    const labelPart = line.replace(m[1], '').replace(/[:\-–|]+$/, '').trim() || `Élève ${idx + 1}`;
    const [_, __, mis, id, scStr, nbqStr, durStr, rep4, f2, ts, sel4, cle4] = m;
    const core = `${mis}-${id}-${scStr}-${nbqStr}-${durStr}-${rep4}-${f2}-${ts}-${sel4}`.toUpperCase();
    const expectedCle = _sig4(core);

    const score = parseInt(scStr, 10);
    const nbQ = parseInt(nbqStr, 10);
    const duree = parseInt(durStr, 10);
    const bits = hex4ToBits(rep4.toUpperCase(), nbQ);
    const sumBits = bits.split('').filter(b => b === '1').length;
    const forced = hex2ToForcedList(f2.toUpperCase());

    const flags = [];
    let valid = true;
    if (cle4.toUpperCase() !== expectedCle) {
      valid = false;
      flags.push('❌ SIGNATURE INVALIDE');
    }
    if (sumBits !== score) {
      valid = false;
      flags.push('❌ INCOHÉRENCE SCORE/BITS');
    }
    if (duree <= 1) {
      flags.push('⚠️ Durée ≤ 1 min');
    }

    if (valid) {
      selCounts[sel4.toUpperCase()] = (selCounts[sel4.toUpperCase()] || 0) + 1;
    }

    const failed = [];
    for (let i = 0; i < nbQ; i++) {
      if (bits[i] === '0') failed.push(`Q${i + 1}`);
    }
    const pct = nbQ > 0 ? Math.round((score / nbQ) * 100) : 0;

    parsed.push({
      label: labelPart,
      full,
      mis: mis.toUpperCase(),
      id: id.toUpperCase(),
      score,
      nbQ,
      pct,
      niv: computeLevel(pct),
      duree,
      forced,
      failed,
      bits,
      sel4: sel4.toUpperCase(),
      valid,
      flags
    });
  });

  // Détection des copies via sel4
  parsed.forEach(r => {
    if (r.valid && selCounts[r.sel4] > 1) {
      r.flags.push('🚨 COPIE DÉTECTÉE (sel identique)');
    }
  });

  lastDecodedRows = parsed;
  const tbody = document.getElementById('prof-table-body');
  tbody.innerHTML = '';

  const notionTotals = Array(TOTAL_QUESTIONS).fill(0);
  const notionHits = Array(TOTAL_QUESTIONS).fill(0);

  parsed.forEach(r => {
    const tr = document.createElement('tr');
    if (!r.full) {
      tr.innerHTML = `<td>${escapeHtml(r.label)}</td><td colspan="8" style="color:var(--red);font-weight:700;">${r.status}</td>`;
    } else {
      const statusText = r.flags.length ? r.flags.join(' • ') : '✅ Valide';
      const statusStyle = !r.valid || r.flags.some(f => f.includes('COPIE'))
        ? 'color:#b91c1c;font-weight:700;'
        : (r.flags.length ? 'color:#b45309;font-weight:700;' : 'color:#15803d;font-weight:700;');

      tr.innerHTML = `
        <td><strong>${escapeHtml(r.label)}</strong></td>
        <td>${r.mis}</td>
        <td><code>${r.id}</code></td>
        <td><strong>${r.score}/${r.nbQ}</strong> (${r.pct}%)</td>
        <td><span class="pill ${r.niv === 'TBM' ? 'pill-green' : r.niv === 'MS' ? 'pill-info' : r.niv === 'MF' ? 'pill-energy' : 'pill-red'}">${r.niv}</span></td>
        <td>${r.duree} min</td>
        <td>${r.forced.length ? r.forced.map(n => 'C' + n).join(', ') : 'Aucun'}</td>
        <td>${r.failed.length ? r.failed.join(', ') : 'Aucune'}</td>
        <td style="${statusStyle}">${statusText}</td>
      `;

      if (r.valid && r.nbQ === TOTAL_QUESTIONS) {
        for (let i = 0; i < TOTAL_QUESTIONS; i++) {
          notionTotals[i]++;
          if (r.bits[i] === '1') notionHits[i]++;
        }
      }
    }
    tbody.appendChild(tr);
  });

  // Graphique des notions
  const chartDiv = document.getElementById('prof-notions-chart');
  chartDiv.innerHTML = '';
  QUIZ_BANK.forEach((q, idx) => {
    const tot = notionTotals[idx];
    const rate = tot > 0 ? Math.round((notionHits[idx] / tot) * 100) : 0;
    const row = document.createElement('div');
    row.className = 'chart-row';
    row.innerHTML = `
      <span><strong>Q${idx + 1}.</strong> ${q.notion}</span>
      <div class="chart-bar-bg"><div class="chart-bar-fill" style="width:${rate}%"></div></div>
      <strong>${tot > 0 ? rate + ' %' : '—'}</strong>
    `;
    chartDiv.appendChild(row);
  });

  document.getElementById('prof-decode-output').classList.remove('hidden');
  document.getElementById('btn-export-csv').disabled = parsed.length === 0;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, s => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[s]));
}

function exportProfCsv() {
  if (!lastDecodedRows.length) return;
  const header = ['Eleve','Mission','ID','Score','NbQuestions','TauxPct','Niveau','DureeMin','CadenasForces','QuestionsRatees','Integrite','CodeBilan'];
  const rows = [header.join(';')];
  lastDecodedRows.forEach(r => {
    if (!r.full) {
      rows.push([`"${r.label.replace(/"/g,'""')}"`,'','','','','','','','','',`"${r.status}"`,''].join(';'));
    } else {
      const integ = r.flags.length ? r.flags.join(' / ') : 'Valide';
      rows.push([
        `"${r.label.replace(/"/g,'""')}"`,
        r.mis,
        r.id,
        r.score,
        r.nbQ,
        r.pct,
        r.niv,
        r.duree,
        r.forced.length ? r.forced.map(n => 'C' + n).join(',') : 'Aucun',
        r.failed.length ? r.failed.join(',') : 'Aucune',
        `"${integ}"`,
        r.full
      ].join(';'));
    }
  });
  const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${MISSION_ID}_bilan_classe_maqueen.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* Initialisation des simulateurs */
updateM2Sim();
updateM3Sim(true);
selectDiagCase(1);
