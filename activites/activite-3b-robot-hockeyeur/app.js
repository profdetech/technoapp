/* ============================================================================
   CONFIGURATION GLOBALE — MISSION 3B (ROBOT HOCKEYEUR)
   ============================================================================ */
const MISSION_ID = '3B';
const MISSION_TITLE = 'Mission 3B : Piloter le Robot Hockeyeur (Joystick, Radio micro:bit & Maqueen)';
const TOTAL_STEPS = 5;
const TOTAL_LOCKS = 4;
const TOTAL_QUESTIONS = 10;
const PROF_PWD = 'profdetech';
const SAFE_ALPHA = '23456789ACDEFHJKMNPRTVWXY'; // 25 chars sans ambiguïté

const LOG_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbwm-XjvASA3tqWjXWfFTK1WFuIf4EEeB1AqVQA9QC1OjGLNwjMxm1OdEWkDR2Gi5uE/exec';
const LOG_SKIP_PROF_MODE = true;

/* État global */
let currentStudentId = '';
let startTime = 0;
let missionStarted = false;
let currentStep = 1;
let maxUnlockedStep = 1;
let completedSteps = new Set();
let forcedLocks = new Set();
let profMode = false;
let mpfArmTimer = null;
let pendingForceLock = null;
let quizLocked = false;
let lastGeneratedCode = '';
let lastDecodedRows = [];

/* ============================================================================
   SIGNATURE ANTI-FALSIFICATION & ENCODAGE CODE BILAN (41 CARACTÈRES)
   ============================================================================ */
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

function forcedSetToHex2(setObj) {
  let mask = 0;
  setObj.forEach(num => {
    if (num >= 1 && num <= 8) mask |= (1 << (num - 1));
  });
  return mask.toString(16).toUpperCase().padStart(2, '0');
}

function hex2ToForcedList(hex2) {
  const mask = parseInt(hex2, 16);
  const arr = [];
  for (let i = 0; i < 8; i++) {
    if (mask & (1 << i)) arr.push(i + 1);
  }
  return arr;
}

function randomSel4() {
  let out = '';
  if (window.crypto && window.crypto.getRandomValues) {
    const buf = new Uint32Array(4);
    window.crypto.getRandomValues(buf);
    for (let i = 0; i < 4; i++) out += SAFE_ALPHA[buf[i] % SAFE_ALPHA.length];
  } else {
    for (let i = 0; i < 4; i++) out += SAFE_ALPHA[Math.floor(Math.random() * SAFE_ALPHA.length)];
  }
  return out;
}

function getLevelInfo(pct) {
  if (pct >= 85) return { code: 'TBM', label: 'Très Bonne Maîtrise (TBM)', cls: 'tag-green' };
  if (pct >= 60) return { code: 'MS', label: 'Maîtrise Satisfaisante (MS)', cls: 'tag-blue' };
  if (pct >= 35) return { code: 'MF', label: 'Maîtrise Fragile (MF)', cls: 'tag-orange' };
  return { code: 'MI', label: 'Maîtrise Insuffisante (MI)', cls: 'tag-red' };
}

function pad2(n) { return String(n).padStart(2, '0'); }

/* ============================================================================
   JOURNALISATION GOOGLE SHEETS (APPS SCRIPT)
   ============================================================================ */
function sendSheetsLog(payload) {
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
  const now = new Date();
  const jjhhmm = pad2(now.getDate()) + pad2(now.getHours()) + pad2(now.getMinutes());
  const sel4 = randomSel4();
  const rep4 = bitsToHex4('1111111111');
  const core = `${MISSION_ID}-TEST-10-10-05-${rep4}-00-${jjhhmm}-${sel4}`;
  const testCode = `${core}-${_sig4(core)}`;
  sendSheetsLog({
    _forceTest: true,
    type: 'connexion',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: location.pathname.split('/').pop() || '3B_mission_robot_hockeyeur_3eme.html',
    userAgent: navigator.userAgent,
    idEleve: 'TEST',
    evenement: 'TEST'
  });
  sendSheetsLog({
    _forceTest: true,
    type: 'code',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: location.pathname.split('/').pop() || '3B_mission_robot_hockeyeur_3eme.html',
    userAgent: navigator.userAgent,
    idEleve: 'TEST',
    codeBilan: testCode,
    score: 10,
    nbQ: TOTAL_QUESTIONS,
    taux: 100,
    niveau: 'TBM',
    dureeMin: 5,
    cadenasForces: 'Aucun',
    questionsRatees: 'Aucune'
  });
  alert('Logs TEST envoyés vers Google Sheets (onglets web_connexion et web_codes).\nCode test généré : ' + testCode);
}

/* ============================================================================
   UTILITAIRES UI (TOAST, MODALES, STEPPER)
   ============================================================================ */
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

/* Identification 4 caractères */
const idInput = document.getElementById('student-id-input');
idInput.addEventListener('input', () => {
  const clean = idInput.value
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  idInput.value = clean;
  document.getElementById('id-status').textContent = `${clean.length} / 4 caractères (A–Z et 0–9 uniquement)`;
  document.getElementById('btn-start-mission').disabled = (clean.length !== 4);
});
idInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && idInput.value.length === 4) launchMissionWithId();
});

function launchMissionWithId() {
  const val = idInput.value.trim();
  if (val.length !== 4) return;
  currentStudentId = val;
  startTime = Date.now();
  missionStarted = true;

  document.getElementById('start-gate').style.display = 'none';
  document.getElementById('stepper-bar').style.display = 'grid';
  document.getElementById('global-progress-wrap').style.display = 'block';
  const pill = document.getElementById('student-pill');
  pill.textContent = 'ID : ' + currentStudentId;
  pill.style.display = 'inline-block';
  document.getElementById('btn-show-obj').style.display = 'inline-flex';

  sendSheetsLog({
    type: 'connexion',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: location.pathname.split('/').pop() || '3B_mission_robot_hockeyeur_3eme.html',
    userAgent: navigator.userAgent,
    idEleve: currentStudentId,
    evenement: 'DEMARRAGE'
  });

  goToStep(1);
  updateProgressUI();
  openModal('modal-obj');
}

function goToStep(step) {
  if (!missionStarted && !profMode) return;
  if (step > maxUnlockedStep && !profMode) {
    showToast(`🔒 Déverrouille d'abord la Mission ${step - 1} pour accéder à la Mission ${step} !`);
    return;
  }
  currentStep = step;
  for (let i = 1; i <= TOTAL_STEPS; i++) {
    document.getElementById('mission-' + i).classList.toggle('active', i === step);
  }
  updateStepperUI();
  if (step === 5 && !quizInitialized) initQuiz();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateStepperUI() {
  for (let i = 1; i <= TOTAL_STEPS; i++) {
    const btn = document.querySelector(`.step-btn[data-step="${i}"]`);
    const ico = document.getElementById('step-ico-' + i);
    btn.classList.remove('locked', 'unlocked', 'current', 'done');
    if (completedSteps.has(i)) {
      btn.classList.add('done');
      ico.textContent = '✓';
    } else if (i === currentStep) {
      btn.classList.add('current');
      ico.textContent = String(i);
    } else if (i <= maxUnlockedStep || profMode) {
      btn.classList.add('unlocked');
      ico.textContent = String(i);
    } else {
      btn.classList.add('locked');
      ico.textContent = '🔒';
    }
  }
}

function updateProgressUI() {
  const doneCount = completedSteps.size;
  const pct = Math.round((doneCount / TOTAL_STEPS) * 100);
  document.getElementById('global-progress-txt').textContent = `${pct} % (${doneCount} / ${TOTAL_STEPS} missions)`;
  document.getElementById('global-progress-fill').style.width = pct + '%';
  updateStepperUI();
}

function markChk(id) {
  const el = document.getElementById(id);
  if (!el || el.classList.contains('done')) return;
  el.classList.add('done');
  el.textContent = el.textContent.replace('⬜', '✅');
}

/* ============================================================================
   MISSION 1 : SIMULATEUR JOYSTICK ANALOGIQUE
   ============================================================================ */
const m1State = {
  dirs: new Set(),
  testedDead: false,
  testedSW: false,
  swDown: false,
  x: 512,
  y: 512
};

function updateJoystickUI(xVal, yVal) {
  const x = Math.max(0, Math.min(1023, Math.round(xVal)));
  const y = Math.max(0, Math.min(1023, Math.round(yVal)));
  m1State.x = x;
  m1State.y = y;

  // Map 0..1023 to SVG coords (center 120, radius max 72)
  const dx = ((x - 512) / 512) * 72;
  const dy = -((y - 512) / 512) * 72;
  const cx = 120 + dx;
  const cy = 120 + dy;

  document.getElementById('joy-shaft').setAttribute('x2', cx.toFixed(1));
  document.getElementById('joy-shaft').setAttribute('y2', cy.toFixed(1));
  document.getElementById('joy-knob').setAttribute('cx', cx.toFixed(1));
  document.getElementById('joy-knob').setAttribute('cy', cy.toFixed(1));
  document.getElementById('joy-knob-inner').setAttribute('cx', cx.toFixed(1));
  document.getElementById('joy-knob-inner').setAttribute('cy', cy.toFixed(1));

  document.getElementById('val-x').textContent = x;
  document.getElementById('val-y').textContent = y;
  document.getElementById('volt-x').textContent = ((x / 1023) * 3.3).toFixed(2).replace('.', ',') + ' V';
  document.getElementById('volt-y').textContent = ((y / 1023) * 3.3).toFixed(2).replace('.', ',') + ' V';
  document.getElementById('bar-x').style.width = ((x / 1023) * 100).toFixed(1) + '%';
  document.getElementById('bar-y').style.width = ((y / 1023) * 100).toFixed(1) + '%';

  let dir = 'STOP';
  if (y > 700) dir = 'AV';
  else if (y < 300) dir = 'AR';
  else if (x < 300) dir = 'G';
  else if (x > 700) dir = 'D';

  const badge = document.getElementById('joy-dir-badge');
  if (dir === 'STOP') {
    badge.textContent = 'Direction : STOP (Zone morte)';
    badge.className = 'tag tag-orange';
    if (m1State.dirs.size > 0) {
      m1State.testedDead = true;
      markChk('chk-1-dead');
    }
  } else {
    const names = { AV: '⬆️ AVANT ("AV")', AR: '⬇️ ARRIÈRE ("AR")', G: '⬅️ GAUCHE ("G")', D: '➡️ DROITE ("D")' };
    badge.textContent = 'Direction : ' + names[dir];
    badge.className = 'tag tag-green';
    m1State.dirs.add(dir);
    const dt = document.getElementById('dir-tag-' + dir);
    if (dt) { dt.style.background = '#dcfce7'; dt.style.color = '#15803d'; }
    if (m1State.dirs.size === 4) markChk('chk-1-dir');
  }
  checkLockReady(1);
}

function setJoyPreset(x, y) { updateJoystickUI(x, y); }

function pressJoySW(down) {
  m1State.swDown = down;
  const el = document.getElementById('val-sw');
  if (down) {
    el.textContent = '1 (Appuyé — TIR !)';
    el.style.color = 'var(--orange)';
    m1State.testedSW = true;
    markChk('chk-1-sw');
    checkLockReady(1);
  } else {
    el.textContent = '0 (Relâché)';
    el.style.color = 'var(--ink)';
  }
}
function triggerJoySWClick() {
  pressJoySW(true);
  setTimeout(() => pressJoySW(false), 450);
}

// Pointer drag on joystick SVG
(function initJoyDrag() {
  const svg = document.getElementById('joy-svg');
  let dragging = false;
  function handlePt(e) {
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 240;
    const py = ((e.clientY - rect.top) / rect.height) * 240;
    let dx = px - 120;
    let dy = py - 120;
    const dist = Math.hypot(dx, dy);
    if (dist > 72) { dx = (dx / dist) * 72; dy = (dy / dist) * 72; }
    const xVal = Math.round(512 + (dx / 72) * 511);
    const yVal = Math.round(512 - (dy / 72) * 511);
    updateJoystickUI(xVal, yVal);
  }
  svg.addEventListener('pointerdown', (e) => {
    dragging = true;
    svg.setPointerCapture(e.pointerId);
    handlePt(e);
  });
  svg.addEventListener('pointermove', (e) => { if (dragging) handlePt(e); });
  svg.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    // Spring back near center with tiny realistic analog offset (508..516)
    const jitterX = 508 + Math.floor(Math.random() * 9);
    const jitterY = 508 + Math.floor(Math.random() * 9);
    updateJoystickUI(jitterX, jitterY);
  });
})();

/* ============================================================================
   MISSION 2 : SIMULATEUR RADIO MICRO:BIT
   ============================================================================ */
const m2State = { mismatch: false, interf: false, ok: false };
const LED_PATTERNS = {
  IDLE: [0,0,0,0,0, 0,0,0,0,0, 0,0,1,0,0, 0,0,0,0,0, 0,0,0,0,0],
  AV:   [0,0,1,0,0, 0,1,1,1,0, 1,0,1,0,1, 0,0,1,0,0, 0,0,1,0,0],
  AR:   [0,0,1,0,0, 0,0,1,0,0, 1,0,1,0,1, 0,1,1,1,0, 0,0,1,0,0],
  G:    [0,0,1,0,0, 0,1,0,0,0, 1,1,1,1,1, 0,1,0,0,0, 0,0,1,0,0],
  D:    [0,0,1,0,0, 0,0,0,1,0, 1,1,1,1,1, 0,0,0,1,0, 0,0,1,0,0],
  STOP: [0,0,0,0,0, 0,1,1,1,0, 0,1,1,1,0, 0,1,1,1,0, 0,0,0,0,0],
  TIR:  [1,0,1,0,1, 0,1,1,1,0, 1,1,1,1,1, 0,1,1,1,0, 1,0,1,0,1],
  ERR:  [1,0,0,0,1, 0,1,0,1,0, 0,0,1,0,0, 0,1,0,1,0, 1,0,0,0,1]
};

function buildLedMatrix(elId) {
  const el = document.getElementById(elId);
  el.innerHTML = '';
  for (let i = 0; i < 25; i++) {
    const d = document.createElement('div');
    d.className = 'led-dot';
    el.appendChild(d);
  }
}
function renderMatrix(elId, patKey, colorCls) {
  const dots = document.getElementById(elId).children;
  const pat = LED_PATTERNS[patKey] || LED_PATTERNS.IDLE;
  for (let i = 0; i < 25; i++) {
    dots[i].className = 'led-dot' + (pat[i] ? (' ' + (colorCls || 'on')) : '');
  }
}
buildLedMatrix('led-tx');
buildLedMatrix('led-rx');
renderMatrix('led-tx', 'IDLE', 'on');
renderMatrix('led-rx', 'IDLE', 'on-green');

function updateRadioPreview() {
  const gTx = document.getElementById('tx-group').value;
  const gRx = document.getElementById('rx-group').value;
  const txt = document.getElementById('wave-status-txt');
  if (gTx !== gRx) {
    txt.textContent = `G${gTx} ≠ G${gRx}`;
    txt.setAttribute('fill', '#dc2626');
  } else if (gTx === '12') {
    txt.textContent = 'G12 : CONFLIT !';
    txt.setAttribute('fill', '#ea580c');
  } else {
    txt.textContent = `G${gTx} synchro`;
    txt.setAttribute('fill', '#16a34a');
  }
}

function sendRadioCmd(cmd) {
  const gTx = document.getElementById('tx-group').value;
  const gRx = document.getElementById('rx-group').value;
  const log = document.getElementById('radio-log');
  const rxDisp = document.getElementById('rx-cmd-display');
  const w1 = document.getElementById('wave-1');
  const txt = document.getElementById('wave-status-txt');

  renderMatrix('led-tx', cmd, 'on');

  if (gTx !== gRx) {
    w1.setAttribute('stroke', '#ef4444');
    txt.textContent = `ÉCHEC (G${gTx}≠G${gRx})`;
    txt.setAttribute('fill', '#dc2626');
    renderMatrix('led-rx', 'IDLE', 'on-green');
    rxDisp.textContent = 'Aucun (groupe différent !)';
    rxDisp.style.color = '#f87171';
    log.innerHTML = `&gt; [Émetteur G${gTx}] envoie "${cmd}"...<br>&gt; ❌ [Récepteur G${gRx}] N'A RIEN REÇU : les deux micro:bit ne sont pas sur le même groupe radio !`;
    m2State.mismatch = true;
    markChk('chk-2-mismatch');
  } else if (gTx === '12') {
    w1.setAttribute('stroke', '#f59e0b');
    txt.textContent = 'INTERFÉRENCE !';
    txt.setAttribute('fill', '#ea580c');
    renderMatrix('led-rx', 'ERR', 'on-orange');
    rxDisp.textContent = `"${cmd}" + "AR" (piraté !)`;
    rxDisp.style.color = '#fbbf24';
    log.innerHTML = `&gt; [Émetteur G12] envoie "${cmd}"...<br>&gt; ⚠️ COLLISION sur le groupe 12 ! L'équipe adverse émet aussi sur G12 : ton robot reçoit des ordres contradictoires et part dans le mur !`;
    m2State.interf = true;
    markChk('chk-2-interf');
  } else {
    w1.setAttribute('stroke', '#22c55e');
    txt.textContent = `REÇU "${cmd}"`;
    txt.setAttribute('fill', '#16a34a');
    renderMatrix('led-rx', cmd, 'on-green');
    rxDisp.textContent = `"${cmd}" exécuté par Maqueen`;
    rxDisp.style.color = '#4ade80';
    log.innerHTML = `&gt; [Émetteur G${gTx}] envoie "${cmd}"...<br>&gt; ✅ [Récepteur G${gRx}] Ordre "${cmd}" reçu proprement sans aucune interférence !`;
    m2State.ok = true;
    markChk('chk-2-ok');
  }
  checkLockReady(2);
}

/* ============================================================================
   MISSION 3 : ATELIER PROGRAMME TELECOMMANDE
   ============================================================================ */
const m3State = { ran: false, passed: false };

function evalStudentProgram(x, y) {
  const rules = [
    { axis: document.getElementById('c1-axis').value, op: document.getElementById('c1-op').value, out: 'AV' },
    { axis: document.getElementById('c2-axis').value, op: document.getElementById('c2-op').value, out: 'AR' },
    { axis: document.getElementById('c3-axis').value, op: document.getElementById('c3-op').value, out: 'G' },
    { axis: document.getElementById('c4-axis').value, op: document.getElementById('c4-op').value, out: 'D' }
  ];
  for (const r of rules) {
    const val = (r.axis === 'x') ? x : y;
    if (r.op === '<' && val < 300) return r.out;
    if (r.op === '>' && val > 700) return r.out;
  }
  return document.getElementById('c5-else').value;
}

function runCodeBenchmark() {
  const cases = [
    { x: 512, y: 920, exp: 'AV' },
    { x: 512, y: 110, exp: 'AR' },
    { x: 120, y: 512, exp: 'G' },
    { x: 910, y: 512, exp: 'D' },
    { x: 505, y: 528, exp: 'STOP' }
  ];
  let ok = 0;
  cases.forEach((c, idx) => {
    const got = evalStudentProgram(c.x, c.y);
    document.getElementById('t-out-' + idx).innerHTML = `<code>"${got}"</code>`;
    const st = document.getElementById('t-st-' + idx);
    if (got === c.exp) {
      ok++;
      st.textContent = '✅ OK';
      st.style.color = '#15803d';
    } else {
      st.textContent = '❌ Erreur';
      st.style.color = '#dc2626';
    }
  });
  m3State.ran = true;
  markChk('chk-3-run');

  const sum = document.getElementById('code-test-summary');
  if (ok === 5) {
    m3State.passed = true;
    markChk('chk-3-pass');
    sum.innerHTML = '🎉 <strong>5 / 5 réussis !</strong> Ton programme de télécommande est parfaitement fonctionnel (4 directions + zone morte STOP). Tu peux maintenant valider le Cadenas 3 !';
    sum.style.background = '#f0fdf4';
    sum.style.borderColor = '#86efac';
  } else {
    sum.innerHTML = `⚠️ <strong>${ok} / 5 réussis.</strong> Vérifie quel axe correspond à chaque direction : <strong>Y (P2)</strong> gère Avant (&gt;700) / Arrière (&lt;300), et <strong>X (P1)</strong> gère Gauche (&lt;300) / Droite (&gt;700), avec <strong>"STOP"</strong> dans le Sinon.`;
    sum.style.background = '#fff7ed';
    sum.style.borderColor = '#fdba74';
  }
  checkLockReady(3);
}

/* ============================================================================
   MISSION 4 : SIMULATEUR PATINOIRE DFROBOT MAQUEEN
   ============================================================================ */
const m4State = { straight: false, pivot: false, curve: false, goal: false, goalsCount: 0 };
const maq = { x: 105, y: 162, angle: 0, m1: 0, m2: 0, trail: [] };
const puck = { x: 275, y: 122, vx: 0, vy: 0 };
let rinkLastTs = null;

function onMotorChange() {
  const d1 = parseInt(document.getElementById('m1-dir').value, 10);
  const s1 = parseInt(document.getElementById('m1-spd').value, 10);
  const d2 = parseInt(document.getElementById('m2-dir').value, 10);
  const s2 = parseInt(document.getElementById('m2-spd').value, 10);
  document.getElementById('m1-spd-lbl').textContent = s1;
  document.getElementById('m2-spd-lbl').textContent = s2;
  maq.m1 = d1 * s1;
  maq.m2 = d2 * s2;

  const badge = document.getElementById('maq-maneuver-badge');
  if (s1 === 0 && s2 === 0) {
    badge.textContent = 'Mouvement : Arrêt (0 / 0)';
    badge.className = 'tag tag-blue';
  } else if (maq.m1 === maq.m2 && maq.m1 > 0) {
    badge.textContent = 'Mouvement : Avancer tout droit';
    badge.className = 'tag tag-green';
    m4State.straight = true;
    markChk('chk-4-straight');
  } else if (maq.m1 === maq.m2 && maq.m1 < 0) {
    badge.textContent = 'Mouvement : Marche arrière droite';
    badge.className = 'tag tag-blue';
  } else if (maq.m1 * maq.m2 < 0) {
    badge.textContent = maq.m1 < 0 ? 'Mouvement : Pivot sur place à GAUCHE' : 'Mouvement : Pivot sur place à DROITE';
    badge.className = 'tag tag-violet';
    m4State.pivot = true;
    markChk('chk-4-pivot');
  } else {
    badge.textContent = Math.abs(maq.m1) > Math.abs(maq.m2) ? 'Mouvement : Virage en courbe à DROITE' : 'Mouvement : Virage en courbe à GAUCHE';
    badge.className = 'tag tag-orange';
    m4State.curve = true;
    markChk('chk-4-curve');
  }
  checkLockReady(4);
}

function setMaqueenPreset(d1, s1, d2, s2) {
  document.getElementById('m1-dir').value = String(d1);
  document.getElementById('m1-spd').value = String(s1);
  document.getElementById('m2-dir').value = String(d2);
  document.getElementById('m2-spd').value = String(s2);
  onMotorChange();
}

function stopMaqueen() { setMaqueenPreset(1, 0, 1, 0); }

function resetRink() {
  maq.x = 105; maq.y = 162; maq.angle = 0; maq.trail = [];
  puck.x = 275; puck.y = 122; puck.vx = 0; puck.vy = 0;
  stopMaqueen();
  renderRink();
}

function renderRink() {
  const deg = (maq.angle * 180) / Math.PI;
  document.getElementById('maqueen-robot').setAttribute('transform', `translate(${maq.x.toFixed(1)}, ${maq.y.toFixed(1)}) rotate(${deg.toFixed(1)})`);
  document.getElementById('hockey-puck').setAttribute('cx', puck.x.toFixed(1));
  document.getElementById('hockey-puck').setAttribute('cy', puck.y.toFixed(1));
  document.getElementById('hockey-puck-shine').setAttribute('cx', (puck.x - 3).toFixed(1));
  document.getElementById('hockey-puck-shine').setAttribute('cy', (puck.y - 3).toFixed(1));
  document.getElementById('maq-trail').setAttribute('points', maq.trail.map(p => `${p[0].toFixed(0)},${p[1].toFixed(0)}`).join(' '));
}

function stepRink(ts) {
  if (rinkLastTs === null) rinkLastTs = ts;
  const dt = Math.min(0.05, (ts - rinkLastTs) / 1000);
  rinkLastTs = ts;

  if (currentStep === 4) {
    // Differential drive kinematics
    const vL = (maq.m1 / 255) * 115; // px/s
    const vR = (maq.m2 / 255) * 115;
    const v = (vL + vR) / 2;
    const wheelBase = 38;
    const omega = (vL - vR) / wheelBase; // +angle is clockwise (SVG Y down)

    maq.angle += omega * dt;
    maq.x += Math.cos(maq.angle) * v * dt;
    maq.y += Math.sin(maq.angle) * v * dt;

    // Keep robot inside rink walls
    maq.x = Math.max(36, Math.min(416, maq.x));
    maq.y = Math.max(36, Math.min(244, maq.y));

    if (Math.abs(v) > 2) {
      const last = maq.trail[maq.trail.length - 1];
      if (!last || Math.hypot(maq.x - last[0], maq.y - last[1]) > 7) {
        maq.trail.push([maq.x, maq.y]);
        if (maq.trail.length > 90) maq.trail.shift();
      }
    }

    // Robot front scoop pushes puck
    const scoopX = maq.x + Math.cos(maq.angle) * 24;
    const scoopY = maq.y + Math.sin(maq.angle) * 24;
    const dist = Math.hypot(puck.x - scoopX, puck.y - scoopY);
    if (dist < 24 && dist > 0.01) {
      const nx = (puck.x - scoopX) / dist;
      const ny = (puck.y - scoopY) / dist;
      puck.x = scoopX + nx * 24.5;
      puck.y = scoopY + ny * 24.5;
      const pushSpeed = Math.max(70, Math.abs(v) * 1.45);
      puck.vx = nx * pushSpeed;
      puck.vy = ny * pushSpeed;
    }

    // Puck physics & friction on ice
    puck.x += puck.vx * dt;
    puck.y += puck.vy * dt;
    puck.vx *= Math.pow(0.28, dt);
    puck.vy *= Math.pow(0.28, dt);

    // Goal detection (x > 426 and y in [96..184])
    if (puck.x >= 426 && puck.y >= 96 && puck.y <= 184) {
      m4State.goalsCount++;
      m4State.goal = true;
      document.getElementById('goal-counter').textContent = m4State.goalsCount;
      markChk('chk-4-goal');
      checkLockReady(4);
      showToast('🥅 BUUUUT ! Super tir du robot Maqueen !');
      puck.x = 275; puck.y = 122; puck.vx = 0; puck.vy = 0;
      maq.x = 105; maq.y = 162; maq.angle = 0; maq.trail = [];
      stopMaqueen();
    } else {
      // Wall bounces
      if (puck.x < 22) { puck.x = 22; puck.vx = Math.abs(puck.vx) * 0.7; }
      if (puck.x > 438) { puck.x = 438; puck.vx = -Math.abs(puck.vx) * 0.7; }
      if (puck.y < 22) { puck.y = 22; puck.vy = Math.abs(puck.vy) * 0.7; }
      if (puck.y > 258) { puck.y = 258; puck.vy = -Math.abs(puck.vy) * 0.7; }
    }
    renderRink();
  }
  requestAnimationFrame(stepRink);
}
requestAnimationFrame(stepRink);

/* ============================================================================
   GESTION DES CADENAS 1 À 4 & FORÇAGE
   ============================================================================ */
const lockAnswers = {
  1: { expected: ['512', 'stable', 'num'], chosen: [null, null, null] },
  2: { expected: ['unique', 'rien'], chosen: [null, null] },
  3: { expected: ['one', 'ev'], chosen: [null, null] },
  4: { expected: ['pivg', 'courbed', '255'], chosen: [null, null, null] }
};

function isChecklistDone(lockNum) {
  if (lockNum === 1) return m1State.dirs.size === 4 && m1State.testedDead && m1State.testedSW;
  if (lockNum === 2) return m2State.mismatch && m2State.interf && m2State.ok;
  if (lockNum === 3) return m3State.ran && m3State.passed;
  if (lockNum === 4) return m4State.straight && m4State.pivot && m4State.curve && m4State.goal;
  return false;
}

function checkLockReady(lockNum) {
  if (completedSteps.has(lockNum)) return;
  const ready = isChecklistDone(lockNum);
  const btn = document.getElementById('btn-verify-' + lockNum);
  const hint = document.getElementById('lock-hint-' + lockNum);
  if (ready) {
    btn.disabled = false;
    hint.textContent = '✅ Manipulations terminées : réponds aux questions !';
    hint.className = 'tag tag-green';
  }
}

function selectLockOpt(lockNum, qIdx, val, btnEl) {
  lockAnswers[lockNum].chosen[qIdx] = val;
  const parent = btnEl.parentElement;
  Array.from(parent.children).forEach(b => b.classList.remove('selected'));
  btnEl.classList.add('selected');
}

function verifyLock(lockNum) {
  const cfg = lockAnswers[lockNum];
  const fb = document.getElementById('lock-fb-' + lockNum);
  if (cfg.chosen.includes(null)) {
    fb.textContent = '⚠️ Sélectionne une réponse pour chaque question avant de valider.';
    fb.style.color = 'var(--orange)';
    return;
  }
  const allGood = cfg.expected.every((v, i) => cfg.chosen[i] === v);
  if (!allGood) {
    fb.textContent = '❌ Au moins une réponse est incorrecte. Relis les cartes de cours au-dessus et réessaie !';
    fb.style.color = 'var(--red)';
    return;
  }
  unlockMissionStep(lockNum, false);
}

function askForceLock(lockNum) {
  if (completedSteps.has(lockNum)) return;
  pendingForceLock = lockNum;
  document.getElementById('force-lock-num').textContent = lockNum;
  openModal('modal-force');
}

function confirmForceLock() {
  closeModal('modal-force');
  if (pendingForceLock !== null) {
    forcedLocks.add(pendingForceLock);
    unlockMissionStep(pendingForceLock, true);
    pendingForceLock = null;
  }
}

function unlockMissionStep(lockNum, wasForced) {
  completedSteps.add(lockNum);
  if (maxUnlockedStep < lockNum + 1) maxUnlockedStep = lockNum + 1;

  const status = document.getElementById('status-m' + lockNum);
  status.textContent = wasForced ? `⚠️ Cadenas ${lockNum} forcé` : `🔓 Cadenas ${lockNum} déverrouillé`;
  status.className = wasForced ? 'tag tag-orange' : 'tag tag-green';

  const card = document.getElementById('lock-card-' + lockNum);
  card.classList.add('unlocked-state');

  const fb = document.getElementById('lock-fb-' + lockNum);
  fb.innerHTML = wasForced
    ? `⚠️ Cadenas ${lockNum} forcé (enregistré dans le Code Bilan). <button type="button" class="btn btn-green btn-sm" style="margin-left:8px;" onclick="goToStep(${lockNum + 1})">Passer à la Mission ${lockNum + 1} ➡️</button>`
    : `🎉 Bravo ! Cadenas ${lockNum} ouvert ! <button type="button" class="btn btn-green btn-sm" style="margin-left:8px;" onclick="goToStep(${lockNum + 1})">Passer à la Mission ${lockNum + 1} ➡️</button>`;
  fb.style.color = wasForced ? '#9a3412' : '#15803d';

  document.getElementById('btn-verify-' + lockNum).disabled = true;
  document.getElementById('btn-force-' + lockNum).style.display = 'none';
  updateProgressUI();
}

/* ============================================================================
   MISSION 5 : QUIZ FINAL MÉLANGÉ (10 QUESTIONS FIXES) & CODE BILAN
   ============================================================================ */
const QUIZ_BANK = [
  {
    id: 0,
    notion: 'Joystick : 2 potentiomètres (0–1023)',
    q: 'Que contient un module joystick analogique 2 axes pour mesurer les déplacements gauche/droite et avant/arrière ?',
    choices: [
      { txt: 'Deux potentiomètres fournissant chacun une valeur analogique de 0 à 1023', ok: true },
      { txt: 'Deux moteurs électriques alimentés en 230 V', ok: false },
      { txt: 'Un capteur ultrason et une caméra infrarouge', ok: false },
      { txt: 'Un seul interrupteur marche/arrêt', ok: false }
    ],
    why: 'Chaque axe (X et Y) est relié à un potentiomètre dont la tension (0 à 3,3 V) est convertie par le CAN 10 bits de la micro:bit en un nombre de 0 à 1023.'
  },
  {
    id: 1,
    notion: 'Point milieu & Zone morte',
    q: 'Au repos (stick relâché au centre), la broche analogique lit environ 512. Pourquoi programme-t-on une zone morte (ex : 300 à 700) ?',
    choices: [
      { txt: 'Pour éviter que le robot ne bouge ou tremble tout seul à cause des petites variations autour de 512', ok: true },
      { txt: 'Pour empêcher la micro:bit d’envoyer des ondes radio', ok: false },
      { txt: 'Pour inverser le sens des deux moteurs Maqueen', ok: false },
      { txt: 'Pour réduire l’autonomie des piles de moitié', ok: false }
    ],
    why: 'Un joystick mécanique ne revient jamais exactement à 512,0. La zone morte absorbe ces petites tolérances et assure un arrêt franc ("STOP").'
  },
  {
    id: 2,
    notion: 'Signal analogique vs numérique (SW)',
    q: 'Sur un joystick, quelle différence existe entre les broches VRx/VRy et la broche SW (clic sur le stick) ?',
    choices: [
      { txt: 'VRx et VRy sont des signaux analogiques (0–1023), alors que SW est un signal numérique (0 ou 1)', ok: true },
      { txt: 'VRx et VRy sont numériques (0 ou 1), alors que SW est analogique (0–1023)', ok: false },
      { txt: 'Toutes les broches du joystick sont des sorties moteurs', ok: false },
      { txt: 'SW sert uniquement à alimenter la carte en 3,3 V', ok: false }
    ],
    why: 'Les potentiomètres X/Y délivrent une tension continue variable (analogique), tandis que le bouton-poussoir SW n’a que deux états : appuyé ou relâché (numérique).'
  },
  {
    id: 3,
    notion: 'Alimentation & câblage micro:bit',
    q: 'À quelle tension la carte micro:bit alimente-t-elle le joystick analogique via ses broches 3V et GND ?',
    choices: [
      { txt: '3,3 V (courant continu)', ok: true },
      { txt: '12 V (batterie de voiture)', ok: false },
      { txt: '230 V (secteur)', ok: false },
      { txt: '0 V (pas besoin d’alimentation)', ok: false }
    ],
    why: 'La logique interne et le régulateur de la carte micro:bit fonctionnent sous 3,3 V : appliquer une tension supérieure risquerait d’endommager les entrées.'
  },
  {
    id: 4,
    notion: 'Radio micro:bit : même groupe',
    q: 'Quelle condition est indispensable pour que la carte micro:bit de la télécommande communique par radio avec celle du robot Maqueen ?',
    choices: [
      { txt: 'Les deux cartes doivent être configurées sur le même numéro de groupe radio (entre 0 et 255)', ok: true },
      { txt: 'Les deux cartes doivent être reliées par un câble USB de 10 mètres', ok: false },
      { txt: 'L’émetteur doit être sur le groupe 1 et le récepteur sur le groupe 2', ok: false },
      { txt: 'Il faut activer le Wi-Fi du collège sur la micro:bit', ok: false }
    ],
    why: 'Les micro:bit dialoguent directement en radio 2,4 GHz sans Wi-Fi, à condition de partager exactement le même numéro de groupe.'
  },
  {
    id: 5,
    notion: 'Éviter les interférences en match',
    q: 'Pendant un match de robots hockeyeurs, ton robot tourne tout seul alors que tu ne touches pas ton joystick. Quelle est la cause la plus probable ?',
    choices: [
      { txt: 'Une autre équipe dans la salle utilise le même numéro de groupe radio que toi', ok: true },
      { txt: 'La patinoire est trop froide pour les ondes radio', ok: false },
      { txt: 'Les roues du Maqueen ont inversé leur polarité magnétique', ok: false },
      { txt: 'Le câble du bouton SW est trop court', ok: false }
    ],
    why: 'Si deux équipes partagent le même groupe radio, leurs trames se mélangent : il faut attribuer un numéro de groupe unique à chaque binôme.'
  },
  {
    id: 6,
    notion: 'Algorithme Si / Sinon si / Sinon',
    q: 'Dans la boucle « toujours » de la télécommande, pourquoi utilise-t-on un bloc « Si ... Sinon si ... Sinon » avec « STOP » dans le Sinon ?',
    choices: [
      { txt: 'Pour n’envoyer qu’une seule direction prioritaire à la fois et envoyer "STOP" automatiquement dans la zone morte', ok: true },
      { txt: 'Pour envoyer toutes les directions en même temps au robot', ok: false },
      { txt: 'Pour que le programme s’arrête définitivement après 1 seconde', ok: false },
      { txt: 'Pour éviter de lire les broches P1 et P2', ok: false }
    ],
    why: 'Une structure exclusive garantit qu’un seul ordre est transmis par cycle ; dès qu’aucun seuil (<300 ou >700) n’est franchi, la branche Sinon envoie "STOP".'
  },
  {
    id: 7,
    notion: 'Maqueen : pivot sur place',
    q: 'Pour que le robot Maqueen pivote rapidement sur place vers la DROITE (pour contrer un tir), comment commander ses moteurs M1 (gauche) et M2 (droit) ?',
    choices: [
      { txt: 'M1 en Avant (150) et M2 en Arrière (150)', ok: true },
      { txt: 'M1 en Arrière (150) et M2 en Avant (150)', ok: false },
      { txt: 'M1 en Avant (150) et M2 en Avant (150)', ok: false },
      { txt: 'M1 à 0 et M2 à 0', ok: false }
    ],
    why: 'En propulsion différentielle, faire tourner la roue gauche vers l’avant et la roue droite vers l’arrière à la même vitesse fait pivoter le châssis sur place vers la droite.'
  },
  {
    id: 8,
    notion: 'Maqueen : virage en courbe différentiel',
    q: 'Ton robot avance avec M1 (gauche) en Avant à 80 et M2 (droit) en Avant à 220. Quel mouvement réalise-t-il ?',
    choices: [
      { txt: 'Un virage en courbe vers la gauche (la roue droite parcourt plus de distance)', ok: true },
      { txt: 'Un virage en courbe vers la droite', ok: false },
      { txt: 'Une marche arrière parfaitement droite', ok: false },
      { txt: 'Un arrêt complet immédiat', ok: false }
    ],
    why: 'Lorsque les deux roues tournent vers l’avant mais que la roue droite (M2) tourne plus vite que la gauche (M1), le robot décrit une courbe vers la gauche.'
  },
  {
    id: 9,
    notion: 'Chaîne d’information & d’énergie',
    q: 'Dans la chaîne d’information et d’énergie du robot hockeyeur, quel est le rôle exact des 2 motoréducteurs du Maqueen ?',
    choices: [
      { txt: 'Convertir l’énergie électrique des piles en énergie mécanique de rotation des roues', ok: true },
      { txt: 'Acquérir la position du joystick de l’utilisateur', ok: false },
      { txt: 'Émettre des ondes radio 2,4 GHz vers la télécommande', ok: false },
      { txt: 'Stocker le programme MakeCode en mémoire flash', ok: false }
    ],
    why: 'Les moteurs sont les actionneurs de la fonction « Convertir » de la chaîne d’énergie : ils transforment l’énergie électrique en énergie mécanique pour déplacer le robot.'
  }
];

let quizInitialized = false;
let quizOrder = [];
let quizCursor = 0;
let fixedResults = new Array(TOTAL_QUESTIONS).fill(0);
let qScore = 0;

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function initQuiz() {
  quizInitialized = true;
  quizOrder = shuffleArray(QUIZ_BANK.map((q, idx) => ({
    ...q,
    shuffledChoices: shuffleArray(q.choices)
  })));
  quizCursor = 0;
  fixedResults = new Array(TOTAL_QUESTIONS).fill(0);
  qScore = 0;
  document.getElementById('quiz-zone').style.display = 'block';
  document.getElementById('bilan-zone').style.display = 'none';
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const item = quizOrder[quizCursor];
  document.getElementById('quiz-q-counter').textContent = `Question ${quizCursor + 1} / ${TOTAL_QUESTIONS}`;
  document.getElementById('quiz-score-live').textContent = `Score actuel : ${qScore}`;
  document.getElementById('quiz-bar').style.width = ((quizCursor / TOTAL_QUESTIONS) * 100) + '%';
  document.getElementById('quiz-notion-badge').textContent = item.notion;
  document.getElementById('quiz-q-text').textContent = item.q;

  const box = document.getElementById('quiz-choices');
  box.innerHTML = '';
  item.shuffledChoices.forEach((ch) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-choice';
    btn.textContent = ch.txt;
    btn.onclick = () => answerQuiz(btn, ch.ok, item);
    box.appendChild(btn);
  });

  const why = document.getElementById('quiz-why');
  why.style.display = 'none';
  why.className = 'quiz-why';
  document.getElementById('btn-quiz-next').style.display = 'none';
}

function answerQuiz(clickedBtn, isOk, item) {
  const btns = document.querySelectorAll('#quiz-choices .quiz-choice');
  btns.forEach((b, i) => {
    b.disabled = true;
    if (item.shuffledChoices[i].ok) b.classList.add('correct');
  });
  const why = document.getElementById('quiz-why');
  if (isOk) {
    qScore++;
    fixedResults[item.id] = 1;
    why.className = 'quiz-why ok';
    why.innerHTML = `<strong>✅ Bonne réponse !</strong> <em>Pourquoi ?</em> ${item.why}`;
  } else {
    clickedBtn.classList.add('wrong');
    fixedResults[item.id] = 0;
    why.className = 'quiz-why ko';
    why.innerHTML = `<strong>❌ Mauvaise réponse.</strong> <em>Pourquoi ?</em> ${item.why}`;
  }
  why.style.display = 'block';
  document.getElementById('quiz-score-live').textContent = `Score actuel : ${qScore}`;
  const nextBtn = document.getElementById('btn-quiz-next');
  nextBtn.textContent = (quizCursor + 1 < TOTAL_QUESTIONS) ? 'Question suivante ➡️' : 'Voir mon bilan 🏆';
  nextBtn.style.display = 'inline-flex';
}

function nextQuizQuestion() {
  quizCursor++;
  if (quizCursor < TOTAL_QUESTIONS) {
    renderQuizQuestion();
  } else {
    showQuizBilan();
  }
}

function showQuizBilan() {
  document.getElementById('quiz-zone').style.display = 'none';
  document.getElementById('bilan-zone').style.display = 'block';

  const pct = Math.round((qScore / TOTAL_QUESTIONS) * 100);
  const lvl = getLevelInfo(pct);
  document.getElementById('bilan-score-txt').textContent = `${qScore} / ${TOTAL_QUESTIONS} (${pct} %)`;
  const badge = document.getElementById('bilan-level-badge');
  badge.textContent = lvl.label;
  badge.className = 'tag ' + lvl.cls;

  const okList = document.getElementById('bilan-ok-list');
  const koList = document.getElementById('bilan-ko-list');
  okList.innerHTML = '';
  koList.innerHTML = '';

  QUIZ_BANK.forEach((q) => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="tag ${fixedResults[q.id] ? 'tag-green' : 'tag-red'}">Q${q.id + 1} · ${q.notion}</span>`;
    if (fixedResults[q.id]) okList.appendChild(li);
    else koList.appendChild(li);
  });
  if (!okList.children.length) okList.innerHTML = '<li style="font-size:0.84rem;color:var(--muted);">Aucune notion validée pour le moment.</li>';
  if (!koList.children.length) koList.innerHTML = '<li style="font-size:0.84rem;color:#15803d;font-weight:700;">Aucune ! Parcours sans faute 🎉</li>';

  if (qScore === TOTAL_QUESTIONS) {
    document.getElementById('bilan-choice-box').style.display = 'none';
    generateAndDisplayBilanCode();
  } else {
    document.getElementById('bilan-choice-box').style.display = 'block';
    document.getElementById('bilan-code-area').style.display = 'none';
  }
}

function restartQuiz() {
  if (quizLocked) return;
  initQuiz();
}

function confirmGenerateCode() {
  document.getElementById('bilan-choice-box').style.display = 'none';
  generateAndDisplayBilanCode();
}

function generateAndDisplayBilanCode() {
  quizLocked = true;
  completedSteps.add(5);
  updateProgressUI();

  const id4 = (currentStudentId && currentStudentId.length === 4) ? currentStudentId : 'PROF';
  const score2 = pad2(qScore);
  const nbq2 = pad2(TOTAL_QUESTIONS);
  const elapsedMin = startTime ? Math.round((Date.now() - startTime) / 60000) : 1;
  const dureeNum = Math.max(1, Math.min(99, elapsedMin));
  const duree2 = pad2(dureeNum);
  const rep4 = bitsToHex4(fixedResults.join(''));
  const forced2 = forcedSetToHex2(forcedLocks);
  const now = new Date();
  const jjhhmm = pad2(now.getDate()) + pad2(now.getHours()) + pad2(now.getMinutes());
  const sel4 = randomSel4();

  const core = `${MISSION_ID}-${id4}-${score2}-${nbq2}-${duree2}-${rep4}-${forced2}-${jjhhmm}-${sel4}`;
  const cle4 = _sig4(core);
  const fullCode = `${core}-${cle4}`;
  lastGeneratedCode = fullCode;

  document.getElementById('code-bilan-display').textContent = fullCode;
  document.getElementById('bilan-code-area').style.display = 'block';
  document.getElementById('status-m5').textContent = '✅ Code Bilan généré';
  document.getElementById('status-m5').className = 'tag tag-green';

  const pct = Math.round((qScore / TOTAL_QUESTIONS) * 100);
  const lvl = getLevelInfo(pct);
  const forcedArr = Array.from(forcedLocks).sort((a, b) => a - b);
  const failedQs = QUIZ_BANK.filter(q => fixedResults[q.id] === 0).map(q => 'Q' + (q.id + 1));

  sendSheetsLog({
    type: 'code',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: location.pathname.split('/').pop() || '3B_mission_robot_hockeyeur_3eme.html',
    userAgent: navigator.userAgent,
    idEleve: id4,
    codeBilan: fullCode,
    score: qScore,
    nbQ: TOTAL_QUESTIONS,
    taux: pct,
    niveau: lvl.code,
    dureeMin: dureeNum,
    cadenasForces: forcedArr.length ? forcedArr.map(n => 'C' + n).join(',') : 'Aucun',
    questionsRatees: failedQs.length ? failedQs.join(',') : 'Aucune'
  });
}

function copyBilanCode() {
  if (!lastGeneratedCode) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(lastGeneratedCode).then(() => {
      showToast('📋 Code Bilan copié dans le presse-papiers !');
    }).catch(() => fallbackCopy(lastGeneratedCode));
  } else {
    fallbackCopy(lastGeneratedCode);
  }
}
function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); showToast('📋 Code Bilan copié !'); }
  catch (e) { showToast('Sélectionne le code ci-dessus pour le copier.'); }
  document.body.removeChild(ta);
}
function fullRestartMission() { location.reload(); }

/* ============================================================================
   MODE PROF DISCRET & DÉCODEUR DE CLASSE UNIVERSEL
   ============================================================================ */
document.getElementById('badge-classe').addEventListener('click', () => {
  const mpf = document.getElementById('btn-mpf');
  mpf.disabled = false;
  mpf.classList.add('armed');
  clearTimeout(mpfArmTimer);
  mpfArmTimer = setTimeout(() => {
    mpf.disabled = true;
    mpf.classList.remove('armed');
  }, 5000);
});

function openProfPasswordModal() {
  const mpf = document.getElementById('btn-mpf');
  if (mpf.disabled) return;
  document.getElementById('prof-pwd-input').value = '';
  document.getElementById('prof-pwd-err').textContent = '';
  openModal('modal-prof-pwd');
  setTimeout(() => document.getElementById('prof-pwd-input').focus(), 80);
}

function checkProfPwd() {
  const val = document.getElementById('prof-pwd-input').value.trim();
  if (val === PROF_PWD) {
    closeModal('modal-prof-pwd');
    profMode = true;
    document.getElementById('prof-panel').style.display = 'block';
    updateStepperUI();
    showToast('🎓 Mode Prof activé');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    document.getElementById('prof-pwd-err').textContent = 'Mot de passe incorrect.';
  }
}

function exitProfMode() {
  profMode = false;
  document.getElementById('prof-panel').style.display = 'none';
  updateStepperUI();
  showToast('Mode Prof désactivé (logs Sheets de nouveau actifs)');
}

function profUnlockAll() {
  if (!missionStarted) {
    currentStudentId = 'PROF';
    startTime = Date.now();
    missionStarted = true;
    document.getElementById('start-gate').style.display = 'none';
    document.getElementById('stepper-bar').style.display = 'grid';
    document.getElementById('global-progress-wrap').style.display = 'block';
    const pill = document.getElementById('student-pill');
    pill.textContent = 'ID : PROF';
    pill.style.display = 'inline-block';
    document.getElementById('btn-show-obj').style.display = 'inline-flex';
  }
  maxUnlockedStep = TOTAL_STEPS;
  for (let i = 1; i <= TOTAL_LOCKS; i++) {
    completedSteps.add(i);
    document.getElementById('btn-verify-' + i).disabled = false;
  }
  updateProgressUI();
  goToStep(currentStep || 1);
  showToast('🔓 Les 5 missions sont débloquées !');
}

function runImportedQuizDemo() {
  profMode = true;
  if (!missionStarted) profUnlockAll();
  quizLocked = false;
  goToStep(TOTAL_STEPS);
  initQuiz();
  qScore = 0;
  fixedResults = new Array(TOTAL_QUESTIONS).fill(0);
  showQuizBilan();
}

window.getImportedCompletedLocks = () =>
  Array.from(completedSteps).filter((number) => number <= TOTAL_LOCKS).sort((a, b) => a - b);

document.addEventListener('mission-prof-mode-change', (event) => {
  profMode = Boolean(event.detail?.active);
  updateStepperUI();
});

function profResetCourse() { location.reload(); }

function clearProfDecoder() {
  document.getElementById('prof-codes-input').value = '';
  document.getElementById('prof-decode-output').innerHTML = '';
  document.getElementById('btn-export-csv').disabled = true;
  lastDecodedRows = [];
}

function fillProfExamples() {
  const now = new Date();
  const jjhhmm = pad2(now.getDate()) + pad2(now.getHours()) + pad2(now.getMinutes());
  function makeSample(id, bits, duree, forcedMask, sel) {
    const score = bits.split('').filter(b => b === '1').length;
    const rep4 = bitsToHex4(bits);
    const f2 = forcedMask.toString(16).toUpperCase().padStart(2, '0');
    const core = `${MISSION_ID}-${id}-${pad2(score)}-${pad2(TOTAL_QUESTIONS)}-${pad2(duree)}-${rep4}-${f2}-${jjhhmm}-${sel}`;
    return `${core}-${_sig4(core)}`;
  }
  const sharedSel = 'K7MN';
  const lines = [
    'Camille Dupont : ' + makeSample('CD3B', '1111111111', 16, 0x00, 'P4RT'),
    'Léo Martin : '     + makeSample('LM3B', '1110110111', 12, 0x04, sharedSel),
    'Enzo Bernard : '   + makeSample('EB3B', '1110110111', 1,  0x04, sharedSel),
    'Inès Leroy : '     + makeSample('IL3B', '1011011010', 14, 0x02, 'V9WX').slice(0, 39) + 'ZZ'
  ];
  document.getElementById('prof-codes-input').value = lines.join('\n');
  decodeClassCodes();
}

function decodeClassCodes() {
  const raw = document.getElementById('prof-codes-input').value;
  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const regex = /(([3456][A-Z])-([A-Z0-9]{4})-(\d{2})-(\d{2})-(\d{2})-([0-9A-F]{4})-([0-9A-F]{2})-(\d{6})-([A-Z0-9]{4})-([A-Z0-9]{4}))/i;

  const selCounts = {};
  const parsed = [];

  lines.forEach((line, idx) => {
    const m = line.match(regex);
    if (!m) {
      parsed.push({ lineNum: idx + 1, rawLine: line, invalidFormat: true });
      return;
    }
    const full = m[1].toUpperCase();
    const label = line.slice(0, m.index).replace(/[:\-–—\s]+$/, '').trim() || `Élève ${idx + 1}`;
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

    const core = `${mission}-${idEleve}-${m[4]}-${m[5]}-${m[6]}-${rep4}-${forced2}-${jjhhmm}-${sel4}`;
    const sigOk = (_sig4(core) === cle4);
    const bits = hex4ToBits(rep4, nbQ);
    const bitSum = bits.split('').filter(b => b === '1').length;
    const scoreOk = (bitSum === score);
    const forcedList = hex2ToForcedList(forced2);
    const failedQs = [];
    for (let q = 0; q < nbQ; q++) {
      if (bits[q] === '0') failedQs.push('Q' + (q + 1));
    }

    selCounts[sel4] = (selCounts[sel4] || 0) + 1;
    const pct = nbQ > 0 ? Math.round((score / nbQ) * 100) : 0;
    const lvl = getLevelInfo(pct);

    parsed.push({
      label, full, mission, idEleve, score, nbQ, pct, lvl, duree,
      bits, forcedList, failedQs, jjhhmm, sel4, sigOk, scoreOk, invalidFormat: false
    });
  });

  lastDecodedRows = [];
  const notionHits = new Array(TOTAL_QUESTIONS).fill(0);
  let validMissionCount = 0;

  let html = '<div class="decode-table-wrap"><table class="decode-table"><thead><tr>'
    + '<th>Élève / Ligne</th><th>Mission</th><th>ID</th><th>Score</th><th>Niveau</th><th>Durée</th><th>Cadenas forcés</th><th>Questions ratées</th><th>Contrôles</th>'
    + '</tr></thead><tbody>';

  parsed.forEach((r) => {
    if (r.invalidFormat) {
      html += `<tr style="background:#fef2f2;"><td colspan="9">❌ Ligne ${r.lineNum} : format non reconnu (<code>${escapeHtml(r.rawLine)}</code>)</td></tr>`;
      return;
    }
    const alerts = [];
    if (!r.sigOk) alerts.push('<span class="tag tag-red">SIGNATURE INVALIDE</span>');
    if (!r.scoreOk) alerts.push('<span class="tag tag-red">SCORE INCOHÉRENT</span>');
    if (selCounts[r.sel4] > 1) alerts.push('<span class="tag tag-red">COPIE DÉTECTÉE</span>');
    if (r.duree <= 1) alerts.push('<span class="tag tag-orange">⏱️ ≤ 1 min</span>');
    if (!alerts.length) alerts.push('<span class="tag tag-green">✅ Valide</span>');

    const isCopy = selCounts[r.sel4] > 1;
    const forcedTxt = r.forcedList.length ? r.forcedList.map(n => 'C' + n).join(', ') : 'Aucun';
    const failedTxt = r.failedQs.length ? r.failedQs.join(', ') : 'Aucune';

    if (r.sigOk && r.scoreOk && r.mission === MISSION_ID && r.nbQ === TOTAL_QUESTIONS) {
      validMissionCount++;
      for (let q = 0; q < TOTAL_QUESTIONS; q++) {
        if (r.bits[q] === '1') notionHits[q]++;
      }
    }

    lastDecodedRows.push({
      eleve: r.label, mission: r.mission, id: r.idEleve, score: r.score, nbQ: r.nbQ,
      taux: r.pct + '%', niveau: r.lvl.code, duree: r.duree,
      cadenasForces: forcedTxt, questionsRatees: failedTxt,
      statut: (!r.sigOk ? 'SIGNATURE INVALIDE' : (!r.scoreOk ? 'SCORE INCOHERENT' : (isCopy ? 'COPIE DETECTEE' : (r.duree <= 1 ? 'ALERTE DUREE' : 'VALIDE')))),
      code: r.full
    });

    html += `<tr>
      <td><strong>${escapeHtml(r.label)}</strong></td>
      <td><span class="tag tag-blue">${r.mission}</span></td>
      <td><code>${r.idEleve}</code></td>
      <td><strong>${r.score}/${r.nbQ}</strong> (${r.pct}%)</td>
      <td><span class="tag ${r.lvl.cls}">${r.lvl.code}</span></td>
      <td>${r.duree} min</td>
      <td>${forcedTxt}</td>
      <td>${failedTxt}</td>
      <td>${alerts.join(' ')}</td>
    </tr>`;
  });
  html += '</tbody></table></div>';

  if (validMissionCount > 0) {
    html += `<div class="card" style="margin-top:14px;margin-bottom:0;padding:14px 16px;">
      <h4 style="margin:0 0 10px;">📊 Taux de réussite de la classe par notion (${validMissionCount} code(s) 3B valides)</h4>`;
    QUIZ_BANK.forEach((q, idx) => {
      const pct = Math.round((notionHits[idx] / validMissionCount) * 100);
      const col = pct >= 75 ? '#16a34a' : (pct >= 50 ? '#ea580c' : '#dc2626');
      html += `<div class="chart-row">
        <div class="chart-lbl">Q${idx + 1}. ${escapeHtml(q.notion)}</div>
        <div class="chart-bar-bg"><div class="chart-bar-fg" style="width:${pct}%;background:${col};"></div></div>
        <div class="chart-pct">${pct}%</div>
      </div>`;
    });
    html += '</div>';
  }

  document.getElementById('prof-decode-output').innerHTML = html;
  document.getElementById('btn-export-csv').disabled = (lastDecodedRows.length === 0);
}

function exportDecodedCSV() {
  if (!lastDecodedRows.length) return;
  const headers = ['Eleve', 'Mission', 'ID', 'Score', 'NbQ', 'Taux', 'Niveau', 'Duree_min', 'Cadenas_forces', 'Questions_ratees', 'Statut', 'Code_Bilan'];
  const csvRows = [headers.join(';')];
  lastDecodedRows.forEach(r => {
    const vals = [r.eleve, r.mission, r.id, r.score, r.nbQ, r.taux, r.niveau, r.duree, r.cadenasForces, r.questionsRatees, r.statut, r.code];
    csvRows.push(vals.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';'));
  });
  const blob = new Blob(['\uFEFF' + csvRows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${MISSION_ID}_resultats_classe.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s]));
}
