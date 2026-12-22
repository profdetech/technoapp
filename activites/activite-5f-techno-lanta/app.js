/* ==========================================================================
   CONSTANTES DE LA MISSION & JOURNALISATION GOOGLE SHEETS
   ========================================================================== */
const MISSION_ID = '5F';
const MISSION_TITLE = 'Mission Techno-Lanta : Survie & Conception (5eme)';
const TOTAL_STEPS = 5;
const TOTAL_QUESTIONS = 8;
const PROF_PASSWORD = 'profdetech';
const SAFE_ALPHA = '23456789ACDEFHJKMNPRTVWXY';

const LOG_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbwm-XjvASA3tqWjXWfFTK1WFuIf4EEeB1AqVQA9QC1OjGLNwjMxm1OdEWkDR2Gi5uE/exec';
const LOG_SKIP_PROF_MODE = true;

/* ==========================================================================
   ÉTAT GLOBAL
   ========================================================================== */
let currentStudentId = '';
let startTime = 0;
let currentStep = 1;
let maxUnlockedStep = 1;
let completedSteps = new Set();
let forcedLocks = new Set();
let profMode = false;

/* ==========================================================================
   UTILITAIRES UI & TOAST
   ========================================================================== */
let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

function normalizeStudentId(raw) {
  return String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4);
}

/* ==========================================================================
   PROTOCOLE UNIVERSEL CODE BILAN (41 CARACTÈRES)
   ========================================================================== */
function _sig4(payload) {
  return MissionCore.signature(payload);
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

function hex2ToForcedArray(hex2) {
  const mask = parseInt(hex2, 16) || 0;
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

function buildBilanCode(opts) {
  const mId = opts.missionId || MISSION_ID;
  const stId = normalizeStudentId(opts.studentId || currentStudentId).padEnd(4, 'X');
  const score2 = String(opts.score).padStart(2, '0');
  const nbq2 = String(opts.nbQ).padStart(2, '0');
  const duree2 = String(Math.max(1, Math.min(99, opts.dureeMin))).padStart(2, '0');
  const rep4 = bitsToHex4(opts.bitsStr);
  const forced2 = forcedSetToHex2(opts.forcedSet || new Set());
  const jjhhmm = opts.jjhhmm || formatJJHHMM(new Date());
  const sel4 = opts.sel4 || randomSel4();
  const core = [mId, stId, score2, nbq2, duree2, rep4, forced2, jjhhmm, sel4].join('-');
  const cle4 = _sig4(core);
  return core + '-' + cle4;
}

/* ==========================================================================
   JOURNALISATION GOOGLE SHEETS (APPS SCRIPT)
   ========================================================================== */
function sendSheetLog(payload) {
  if (ProfMode.isDemo() || ProfMode.isLocalDebugSession()) return;
  if (!LOG_WEBAPP_URL) return;
  if (LOG_SKIP_PROF_MODE && profMode && !payload._forceTest) return;
  try {
    fetch(LOG_WEBAPP_URL, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).catch(() => {});
  } catch (e) {}
}

/* ==========================================================================
   IDENTIFICATION & NAVIGATION
   ========================================================================== */
const idInput = document.getElementById('student-id-input');
const startBtn = document.getElementById('btn-start-mission');
const idCounter = document.getElementById('id-char-counter');

idInput.addEventListener('input', () => {
  const clean = normalizeStudentId(idInput.value);
  if (idInput.value !== clean) idInput.value = clean;
  idCounter.textContent = clean.length + ' / 4 caractères';
  if (clean.length === 4) {
    idCounter.classList.add('ok');
    startBtn.disabled = false;
  } else {
    idCounter.classList.remove('ok');
    startBtn.disabled = true;
  }
});

idInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !startBtn.disabled) launchMissionWithId();
});

function launchMissionWithId() {
  const clean = normalizeStudentId(idInput.value);
  if (clean.length !== 4) return;
  currentStudentId = clean;
  startTime = Date.now();

  document.getElementById('hud-id').textContent = currentStudentId;
  document.getElementById('modal-student-id').textContent = currentStudentId;
  document.getElementById('student-hud').classList.remove('hidden');
  document.getElementById('global-progress-wrap').classList.remove('hidden');
  document.getElementById('stepper-bar').classList.remove('hidden');
  document.getElementById('start-gate').classList.add('hidden');

  sendSheetLog({
    type: 'connexion',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: location.pathname.split('/').pop() || '5F_mission_techno_lanta_5eme.html',
    userAgent: navigator.userAgent,
    idEleve: currentStudentId,
    evenement: 'DEMARRAGE'
  });

  renderStep(1);
  updateProgressUI();
  openObjectivesModal();
}

function openObjectivesModal() {
  document.getElementById('modal-objectives').classList.remove('hidden');
}
function closeObjectivesModal() {
  document.getElementById('modal-objectives').classList.add('hidden');
}

function goToStep(stepNum) {
  if (!currentStudentId && !profMode) {
    showToast('Saisis d’abord ton identifiant de 4 caractères !');
    return;
  }
  if (stepNum > maxUnlockedStep && !profMode) {
    showToast('🔒 Déverrouille d’abord le Cadenas ' + (stepNum - 1) + ' pour accéder à l’Épreuve ' + stepNum + ' !');
    return;
  }
  renderStep(stepNum);
}

function renderStep(stepNum) {
  currentStep = stepNum;
  for (let i = 1; i <= TOTAL_STEPS; i++) {
    const sec = document.getElementById('mission-' + i);
    if (sec) sec.classList.toggle('hidden', i !== stepNum);
  }
  if (stepNum === 5 && !quizInitialized) {
    startNewQuizAttempt();
  }
  updateProgressUI();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateProgressUI() {
  const doneCount = completedSteps.size;
  const pct = Math.round((doneCount / TOTAL_STEPS) * 100);
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-label').textContent = pct + ' % (' + doneCount + ' / ' + TOTAL_STEPS + ' missions)';

  document.querySelectorAll('#stepper-bar .step-btn').forEach(btn => {
    const s = Number(btn.dataset.step);
    const ico = document.getElementById('ico-step-' + s);
    btn.classList.remove('locked', 'unlocked', 'current', 'completed');
    if (completedSteps.has(s)) {
      btn.classList.add('completed');
      ico.textContent = '✅';
    } else if (s <= maxUnlockedStep || profMode) {
      btn.classList.add('unlocked');
      ico.textContent = (s === currentStep) ? '🔥' : '🔓';
    } else {
      btn.classList.add('locked');
      ico.textContent = '🔒';
    }
    if (s === currentStep) btn.classList.add('current');
  });
}

function unlockMissionLock(lockNum, wasForced) {
  completedSteps.add(lockNum);
  if (wasForced) forcedLocks.add(lockNum);
  if (maxUnlockedStep < lockNum + 1) maxUnlockedStep = Math.min(TOTAL_STEPS, lockNum + 1);

  const box = document.getElementById('lock-box-' + lockNum);
  const st = document.getElementById('lock-status-' + lockNum);
  const nextBtn = document.getElementById('btn-next-' + lockNum);
  if (box) box.classList.add('unlocked-state');
  if (st) st.textContent = wasForced ? '⚠️ Débloqué (forcé)' : '✅ Déverrouillé';
  if (nextBtn) nextBtn.classList.remove('hidden');

  if (lockNum === 1) markChk('m1-chk-3');
  if (lockNum === 2) markChk('m2-chk-2');
  if (lockNum === 3) markChk('m3-chk-2');
  if (lockNum === 4) markChk('m4-chk-2');

  updateProgressUI();
}

function forceLock(lockNum) {
  if (completedSteps.has(lockNum)) {
    showToast('Ce cadenas est déjà déverrouillé !');
    return;
  }
  const ok = window.confirm(
    'Es-tu sûr de vouloir forcer le Cadenas ' + lockNum + ' ?\n' +
    'L’étape suivante sera débloquée, mais le forçage de ce cadenas sera enregistré dans ton Code Bilan.'
  );
  if (!ok) return;
  unlockMissionLock(lockNum, true);
  const fb = document.getElementById('lock-fb-' + lockNum);
  fb.className = 'feedback-msg info';
  fb.textContent = '⚠️ Cadenas ' + lockNum + ' forcé. Tu peux maintenant continuer vers l’épreuve suivante.';
  fb.classList.remove('hidden');
  showToast('Cadenas ' + lockNum + ' forcé (enregistré dans le Code Bilan).');
}

function markChk(id) {
  const el = document.getElementById(id);
  if (!el || el.classList.contains('done')) return;
  el.classList.add('done');
  el.textContent = el.textContent.replace('⬜', '✅');
}

/* ==========================================================================
   MISSION 1 : INTERACTEURS EXTÉRIEURS (OST 2.1.1a)
   ========================================================================== */
const M1_ITEMS = [
  { id: 'user', label: '🧭 Aventurier (utilisateur)', ext: true, node: 'node-user', link: 'link-user', short: '🧭 Aventurier', why: 'Oui ! L’utilisateur tient, allume et oriente la lampe.' },
  { id: 'led', label: '💡 Ampoule LED soudée', ext: false, why: 'Non ! La LED est un composant INTERNE fabriqué dans la lampe.' },
  { id: 'sun', label: '☀️ Soleil (lumière)', ext: true, node: 'node-sun', link: 'link-sun', short: '☀️ Soleil', why: 'Oui ! Le soleil fournit l’énergie lumineuse extérieure au panneau.' },
  { id: 'batt', label: '🔋 Batterie interne', ext: false, why: 'Non ! La batterie est à l’intérieur du boîtier : c’est un composant interne.' },
  { id: 'rain', label: '🌧️ Pluie & Humidité', ext: true, node: 'node-rain', link: 'link-rain', short: '🌧️ Pluie / Climat', why: 'Oui ! L’environnement extérieur impose une contrainte d’étanchéité.' },
  { id: 'hand', label: '✋ Main (manivelle)', ext: true, node: 'node-hand', link: 'link-hand', short: '✋ Main (dynamo)', why: 'Oui ! La main fournit une énergie mécanique extérieure sur la manivelle.' },
  { id: 'gear', label: '⚙️ Engrenage interne', ext: false, why: 'Non ! Les engrenages sont des composants internes cachés dans la dynamo.' },
  { id: 'dark', label: '🌙 Campement sombre', ext: true, node: 'node-dark', link: 'link-dark', short: '🌙 Campement (nuit)', why: 'Oui ! C’est le milieu extérieur que la lampe doit éclairer.' },
  { id: 'totem', label: '🗿 Totem en bois', ext: false, why: 'Non ! Le totem de Koh-Lanta n’a aucun lien technique avec la lampe.' },
  { id: 'branch', label: '🌿 Branche / Crochet', ext: true, node: 'node-branch', link: 'link-branch', short: '🌿 Support / Crochet', why: 'Oui ! Le support extérieur permet de suspendre la lampe dans la cabane.' }
];

const m1Found = new Set();
let m1Mistakes = 0;

function initMission1() {
  const bank = document.getElementById('m1-tokens');
  bank.innerHTML = '';
  M1_ITEMS.forEach(item => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'token-btn';
    btn.id = 'm1-btn-' + item.id;
    btn.textContent = item.label;
    btn.onclick = () => clickM1Item(item, btn);
    bank.appendChild(btn);
  });
}

function clickM1Item(item, btn) {
  const fb = document.getElementById('m1-sim-feedback');
  if (item.ext) {
    if (!m1Found.has(item.id)) {
      m1Found.add(item.id);
      btn.classList.add('good');
      btn.disabled = true;
      // Update SVG node
      const g = document.getElementById(item.node);
      const rect = g.querySelector('rect');
      const txt = g.querySelector('text');
      rect.setAttribute('fill', '#e6f7ee');
      rect.setAttribute('stroke', '#14804a');
      txt.setAttribute('fill', '#0e5a33');
      txt.textContent = item.short;
      const ln = document.getElementById(item.link);
      ln.setAttribute('opacity', '1');
      ln.setAttribute('stroke', '#14804a');
      ln.removeAttribute('stroke-dasharray');
    }
    fb.className = 'feedback-msg ok';
    fb.textContent = '✅ ' + item.why;
    document.getElementById('m1-counter').textContent = m1Found.size + ' / 6 trouvés';
    if (m1Found.size === 6) {
      markChk('m1-chk-1');
      markChk('m1-chk-2');
      fb.textContent = '🎉 Bravo ! Les 6 interacteurs extérieurs sont tous reliés à l’OST. Passe au Défi Cadenas 1 !';
    }
  } else {
    m1Mistakes++;
    btn.classList.add('bad');
    btn.disabled = true;
    fb.className = 'feedback-msg err';
    fb.textContent = '❌ ' + item.why;
  }
}

function checkLock1() {
  const fb = document.getElementById('lock-fb-1');
  fb.classList.remove('hidden');
  if (m1Found.size < 6) {
    fb.className = 'feedback-msg err';
    fb.textContent = 'Trouve d’abord les 6 interacteurs extérieurs sur le diagramme de la lampe (' + m1Found.size + '/6).';
    return;
  }
  const a1 = document.getElementById('c1-q1').value;
  const a2 = document.getElementById('c1-q2').value;
  const a3 = document.getElementById('c1-q3').value;
  if (a1 === 'ext' && a2 === 'membrane' && a3 === 'contraintes') {
    fb.className = 'feedback-msg ok';
    fb.textContent = '🔓 Cadenas 1 déverrouillé ! Tu sais distinguer les interacteurs extérieurs des composants internes.';
    unlockMissionLock(1, false);
  } else {
    fb.className = 'feedback-msg err';
    fb.textContent = '❌ Une ou plusieurs réponses sont incorrectes. Relis la règle : un interacteur est toujours EXTÉRIEUR à l’OST.';
  }
}

/* ==========================================================================
   MISSION 2 : ERGONOMIE & SÉCURITÉ (OST 2.1.1b)
   ========================================================================== */
const M2_HOTSPOTS = {
  1: { title: 'Poignée isolante en silicone antidérapant', desc: 'Assure une prise en main agréable sans glisser ET protège les doigts des brûlures.', ans: 'both', exp: 'Exact ! Confort de prise (ergonomie) + protection thermique anti-brûlure (sécurité).' },
  2: { title: 'Pieds larges rabattables avec patins antiglisse', desc: 'Empêche le réchaud bouillant de basculer sur un sol de plage ou de forêt irrégulier.', ans: 'secu', exp: 'Exact ! Éviter le renversement et les brûlures est un choix de sécurité.' },
  3: { title: 'Bouton d’allumage avec verrou de transport', desc: 'Bloque l’allumeur pour empêcher tout déclenchement accidentel de flamme dans le sac.', ans: 'secu', exp: 'Exact ! Ce verrou protège contre un risque d’incendie involontaire (sécurité).' },
  4: { title: 'Sangle rembourrée et réglable', desc: 'Répartit le poids sur l’épaule et s’adapte à la taille de chaque aventurier.', ans: 'ergo', exp: 'Exact ! Adapter le transport à la morphologie et réduire la fatigue relève de l’ergonomie.' },
  5: { title: 'Jauge de température et pictogrammes en relief', desc: 'Permet de lire facilement le réglage même la nuit et d’alerter si la paroi est brûlante.', ans: 'both', exp: 'Exact ! Lisibilité intuitive (ergonomie) + avertissement de chaleur (sécurité).' },
  6: { title: 'Pare-vent amovible à bords arrondis', desc: 'Contient la flamme face au vent et supprime les arêtes métalliques coupantes.', ans: 'secu', exp: 'Exact ! Protéger contre les coupures et la propagation de la flamme relève de la sécurité.' }
};

let m2ActiveHs = 1;
const m2Validated = new Set();

function selectHotspot(num) {
  m2ActiveHs = num;
  const h = M2_HOTSPOTS[num];
  document.getElementById('m2-hs-tag').textContent = 'Zone sélectionnée : ' + num + (m2Validated.has(num) ? ' ✅' : '');
  document.getElementById('m2-hs-title').textContent = h.title;
  document.getElementById('m2-hs-desc').textContent = h.desc;
  const fb = document.getElementById('m2-hs-fb');
  if (m2Validated.has(num)) {
    fb.className = 'feedback-msg ok';
    fb.textContent = '✅ Zone déjà validée : ' + h.exp;
  } else {
    fb.className = 'feedback-msg info';
    fb.textContent = 'Choisis si la zone ' + num + ' relève de l’Ergonomie, de la Sécurité ou des Deux.';
  }
  for (let i = 1; i <= 6; i++) {
    const c = document.querySelector('#hs-' + i + ' circle');
    if (m2Validated.has(i)) {
      c.setAttribute('fill', '#14804a');
    } else if (i === num) {
      c.setAttribute('fill', '#6d3fd1');
    } else {
      c.setAttribute('fill', '#1d63dc');
    }
  }
}

function classifyHotspot(choice) {
  const h = M2_HOTSPOTS[m2ActiveHs];
  const fb = document.getElementById('m2-hs-fb');
  if (choice === h.ans) {
    m2Validated.add(m2ActiveHs);
    fb.className = 'feedback-msg ok';
    fb.textContent = '✅ ' + h.exp;
    document.getElementById('m2-done-count').textContent = m2Validated.size + ' / 6 validées';
    document.getElementById('m2-chk-1').textContent = (m2Validated.size === 6 ? '✅' : '⬜') + ' 1. Inspecter et classer les 6 zones du Réchaud (' + m2Validated.size + ' / 6)';
    if (m2Validated.size === 6) {
      document.getElementById('m2-chk-1').classList.add('done');
    }
    selectHotspot(m2ActiveHs);
    // Auto-hint next unvalidated hotspot
    for (let i = 1; i <= 6; i++) {
      if (!m2Validated.has(i)) {
        fb.textContent += ' → Clique maintenant sur la pastille ' + i + ' !';
        break;
      }
    }
  } else {
    fb.className = 'feedback-msg err';
    fb.textContent = '❌ Pas tout à fait. Relis attentivement l’effet de ce choix : protège-t-il d’un danger (sécurité), améliore-t-il le confort (ergonomie), ou les deux ?';
  }
}

function checkLock2() {
  const fb = document.getElementById('lock-fb-2');
  fb.classList.remove('hidden');
  if (m2Validated.size < 6) {
    fb.className = 'feedback-msg err';
    fb.textContent = 'Inspecte et valide d’abord les 6 zones du réchaud (' + m2Validated.size + '/6).';
    return;
  }
  const a1 = document.getElementById('c2-q1').value;
  const a2 = document.getElementById('c2-q2').value;
  const a3 = document.getElementById('c2-q3').value;
  if (a1 === 'bandeau' && a2 === 'ipx6' && a3 === 'verrou') {
    fb.className = 'feedback-msg ok';
    fb.textContent = '🔓 Cadenas 2 déverrouillé ! Ta lampe frontale est confortable et sûre sur l’île.';
    unlockMissionLock(2, false);
  } else {
    fb.className = 'feedback-msg err';
    fb.textContent = '❌ Vérifie tes 3 choix : bandeau réglable (ergonomie), étanchéité IPX6 (sécurité pluie) et verrou de transport (anti-allumage).';
  }
}

/* ==========================================================================
   MISSION 3 : ÉCO-CONCEPTION & ODD (OST 2.1.1b)
   ========================================================================== */
const ecoState = { energy: 0, mat: 0, repair: 0, pack: 0 };
let m3EcoTargetReached = false;

function setEco(group, level, btnEl) {
  ecoState[group] = level;
  btnEl.parentElement.querySelectorAll('.eco-opt-btn').forEach(b => b.classList.remove('selected'));
  btnEl.classList.add('selected');
  updateEcoSim();
}

function updateEcoSim() {
  // Max points: energy(30) + mat(25) + repair(30) + pack(15) = 100
  const ptsEnergy = [0, 14, 30][ecoState.energy];
  const ptsMat = [4, 18, 25][ecoState.mat];
  const ptsRepair = [5, 14, 30][ecoState.repair];
  const ptsPack = [3, 9, 15][ecoState.pack];
  const score = ptsEnergy + ptsMat + ptsRepair + ptsPack; // min 12, max 100

  const co2 = Math.round(45 - score * 0.37);
  const life = (1.5 + ecoState.repair * 3.5 + ecoState.mat * 1.0).toFixed(1).replace('.', ',') + ' ans';
  const rep = [2, 5, 9.5][ecoState.repair] + ' / 10';

  let grade = 'E', color = '#c92a2a';
  if (score >= 85) { grade = 'A'; color = '#14804a'; }
  else if (score >= 70) { grade = 'B'; color = '#2b9348'; }
  else if (score >= 50) { grade = 'C'; color = '#d96b08'; }
  else if (score >= 30) { grade = 'D'; color = '#e8590c'; }

  const badge = document.getElementById('eco-grade-badge');
  badge.textContent = grade;
  badge.style.background = color;
  document.getElementById('eco-score-text').textContent = score + ' / 100';
  document.getElementById('kpi-co2').textContent = co2 + ' kg';
  document.getElementById('kpi-life').textContent = life;
  document.getElementById('kpi-rep').textContent = rep;

  // Update Island SVG visuals
  document.getElementById('isl-sky').setAttribute('fill', score >= 70 ? '#7dd3fc' : score >= 45 ? '#bae6fd' : '#cbd5e1');
  document.getElementById('isl-sun').setAttribute('fill', score >= 60 ? '#facc15' : '#e2e8f0');
  document.getElementById('isl-sea').setAttribute('fill', score >= 70 ? '#0284c7' : score >= 45 ? '#3b82f6' : '#64748b');
  document.getElementById('isl-smoke').setAttribute('opacity', score >= 75 ? '0' : score >= 45 ? '0.45' : '0.85');
  document.getElementById('isl-trash').setAttribute('opacity', score >= 85 ? '0' : score >= 55 ? '0.45' : '0.9');
  const leafCol = score >= 70 ? '#16a34a' : '#7c8f6e';
  ['isl-leaf1', 'isl-leaf2', 'isl-leaf3'].forEach(id => document.getElementById(id).setAttribute('stroke', leafCol));

  const fb = document.getElementById('m3-sim-fb');
  if (score >= 85) {
    m3EcoTargetReached = true;
    markChk('m3-chk-1');
    fb.className = 'feedback-msg ok';
    fb.textContent = '🌿 Bravo ! Grade A atteint (' + score + '/100) : énergie renouvelable, matériaux recyclés/biosourcés, réparabilité et emballage compact ! Passe au Cadenas 3.';
  } else {
    fb.className = 'feedback-msg ' + (score >= 55 ? 'info' : 'err');
    fb.textContent = 'Score actuel : ' + score + '/100 (Grade ' + grade + '). Optimise encore les choix pour atteindre au moins 85/100 (Grade A).';
  }
}

function checkLock3() {
  const fb = document.getElementById('lock-fb-3');
  fb.classList.remove('hidden');
  if (!m3EcoTargetReached) {
    fb.className = 'feedback-msg err';
    fb.textContent = 'Atteins d’abord un Éco-Score A (≥ 85/100) dans le simulateur avant de valider le Cadenas 3.';
    return;
  }
  const a1 = document.getElementById('c3-q1').value;
  const a2 = document.getElementById('c3-q2').value;
  const a3 = document.getElementById('c3-q3').value;
  if (a1 === 'reparer' && a2 === 'odd7' && a3 === 'co2') {
    fb.className = 'feedback-msg ok';
    fb.textContent = '🔓 Cadenas 3 déverrouillé ! Tu sais expliquer les choix d’éco-conception liés aux ODD.';
    unlockMissionLock(3, false);
  } else {
    fb.className = 'feedback-msg err';
    fb.textContent = '❌ Vérifie tes réponses : vis = réparabilité, solaire = ODD 7 énergie propre, carton recyclé compact = moins de déchets et de CO₂.';
  }
}

/* ==========================================================================
   MISSION 4 : CHOISIR UN OST SELON UN BESOIN (OST 3.1.1c)
   ========================================================================== */
const M4_TRUTH = {
  A: { ok: false, msg: '❌ Éliminé : capacité 10 L insuffisante (besoin 21 L), déchets et ne filtre pas la boue.' },
  B: { ok: false, msg: '❌ Éliminé : 650 g (> 300 g) et exige une prise 230 V absente sur l’île !' },
  C: { ok: true,  msg: '✅ Conforme ! 39 € (≤ 45 €), 210 g (< 300 g), 1000 L, 0 électricité, réutilisable.' },
  D: { ok: false, msg: '❌ Éliminé : 119 € dépasse largement le budget maximal de 45 €.' }
};
const m4Audited = new Set();

function auditOst(key, userSaysOk) {
  const truth = M4_TRUTH[key];
  const card = document.getElementById('ost-card-' + key);
  const fb = document.getElementById('ost-fb-' + key);
  const globalFb = document.getElementById('m4-sim-fb');

  if (userSaysOk === truth.ok) {
    m4Audited.add(key);
    card.classList.remove('audited-ok', 'audited-ko');
    card.classList.add(truth.ok ? 'audited-ok' : 'audited-ko');
    fb.style.color = truth.ok ? 'var(--green)' : '#9a3412';
    fb.textContent = truth.msg;
    document.getElementById('m4-chk-1').textContent = (m4Audited.size === 4 ? '✅' : '⬜') + ' 1. Auditer les 4 OST candidats pour l’eau potable (' + m4Audited.size + ' / 4)';
    if (m4Audited.size === 4) {
      document.getElementById('m4-chk-1').classList.add('done');
      globalFb.className = 'feedback-msg ok';
      globalFb.textContent = '🎉 Audit terminé (4 / 4) ! Seul l’OST C respecte l’ensemble du cahier des charges. Déverrouille maintenant le Cadenas 4 !';
    } else {
      globalFb.className = 'feedback-msg info';
      globalFb.textContent = 'Bien vu pour l’OST ' + key + ' ! Continue l’audit (' + m4Audited.size + ' / 4).';
    }
  } else {
    fb.style.color = 'var(--red)';
    fb.textContent = 'Erreur d’audit : revérifie chaque ligne de la fiche face aux contraintes du besoin !';
    globalFb.className = 'feedback-msg err';
    globalFb.textContent = '❌ Revois les contraintes pour l’OST ' + key + ' (21 L, ≤ 45 €, < 300 g, 0 prise 230 V, peu de déchets).';
  }
}

function checkLock4() {
  const fb = document.getElementById('lock-fb-4');
  fb.classList.remove('hidden');
  if (m4Audited.size < 4) {
    fb.className = 'feedback-msg err';
    fb.textContent = 'Termine d’abord l’audit des 4 OST ci-dessus (' + m4Audited.size + '/4).';
    return;
  }
  const a1 = document.getElementById('c4-q1').value;
  const a2 = document.getElementById('c4-q2').value;
  const a3 = document.getElementById('c4-q3').value;
  if (a1 === 'C' && a2 === 'budget' && a3 === 'lanterne') {
    fb.className = 'feedback-msg ok';
    fb.textContent = '🔓 Cadenas 4 déverrouillé ! Direction l’épreuve finale des Poteaux (Quiz & Bilan) !';
    unlockMissionLock(4, false);
  } else {
    fb.className = 'feedback-msg err';
    fb.textContent = '❌ Revois tes choix : gourde filtrante (C), Station UV trop chère (119 € > 45 €), et lanterne solaire 360° pour éclairer tout un camp sans prise 230 V.';
  }
}

/* ==========================================================================
   MISSION 5 : QUIZ FINAL MÉLANGÉ & CODE BILAN
   ========================================================================== */
const QUIZ_BANK = [
  {
    id: 0,
    code: 'OST 2.1.1a',
    notion: 'Définir un interacteur extérieur',
    q: 'Qu’est-ce qu’un « interacteur extérieur » d’un Objet ou Système Technique (OST) ?',
    opts: [
      { t: 'Un élément extérieur à l’OST avec lequel il est en relation lors de son utilisation', ok: true },
      { t: 'Une pièce mécanique cachée à l’intérieur du boîtier de l’OST', ok: false },
      { t: 'Le prix de vente affiché sur l’étiquette en magasin', ok: false },
      { t: 'Le nom de la marque qui a dessiné le logo', ok: false }
    ],
    why: 'Un interacteur extérieur (utilisateur, environnement, énergie, support…) agit sur l’OST ou subit son action pendant son usage.'
  },
  {
    id: 1,
    code: 'OST 2.1.1a',
    notion: 'Distinguer interacteur extérieur et composant interne',
    q: 'Pour une lampe torche dynamo solaire, lequel de ces éléments N’EST PAS un interacteur extérieur ?',
    opts: [
      { t: 'La batterie lithium soudée à l’intérieur du boîtier', ok: true },
      { t: 'La pluie tropicale qui tombe sur la lampe', ok: false },
      { t: 'L’aventurier qui appuie sur l’interrupteur', ok: false },
      { t: 'Le soleil qui éclaire le panneau photovoltaïque', ok: false }
    ],
    why: 'La batterie interne fait partie de l’OST lui-même : c’est un composant interne, pas un interacteur extérieur.'
  },
  {
    id: 2,
    code: 'OST 2.1.1b',
    notion: 'Repérer un choix d’ergonomie',
    q: 'Sur un sac à dos d’expédition, quel choix de conception relève avant tout de l’ERGONOMIE ?',
    opts: [
      { t: 'Des bretelles matelassées et réglables qui épousent les épaules', ok: true },
      { t: 'Un logo imprimé en trois couleurs sur le rabat', ok: false },
      { t: 'Une étiquette indiquant le pays de fabrication', ok: false },
      { t: 'Un emballage en plastique transparent en rayon', ok: false }
    ],
    why: 'L’ergonomie consiste à adapter l’objet au corps humain pour améliorer le confort, la posture et la facilité d’utilisation.'
  },
  {
    id: 3,
    code: 'OST 2.1.1b',
    notion: 'Expliquer un choix de sécurité',
    q: 'Pourquoi un réchaud de campement possède-t-il des pieds larges antidérapants et des bords arrondis ?',
    opts: [
      { t: 'Pour assurer la sécurité de l’utilisateur (éviter les brûlures par renversement et les coupures)', ok: true },
      { t: 'Pour augmenter sa consommation de combustible', ok: false },
      { t: 'Uniquement pour qu’il soit plus cher à produire', ok: false },
      { t: 'Pour capter le réseau téléphonique sur l’île', ok: false }
    ],
    why: 'La stabilité empêche le liquide bouillant de se renverser et les bords arrondis suppriment les risques de coupure : ce sont des choix de sécurité.'
  },
  {
    id: 4,
    code: 'OST 2.1.1b',
    notion: 'Choix d’énergie durable (ODD 7)',
    q: 'Quel choix de conception pour une radio de secours répond le mieux à l’ODD 7 (énergie propre et durable) ?',
    opts: [
      { t: 'Une recharge par panneau solaire et manivelle dynamo', ok: true },
      { t: 'Une alimentation uniquement par 6 piles alcalines jetables', ok: false },
      { t: 'Un boîtier en plastique non recyclable très épais', ok: false },
      { t: 'Un fonctionnement réservé à une prise murale 230 V', ok: false }
    ],
    why: 'Le solaire et la dynamo utilisent des énergies renouvelables et évitent la production de déchets toxiques liés aux piles jetables.'
  },
  {
    id: 5,
    code: 'OST 2.1.1b',
    notion: 'Réparabilité & Développement durable (ODD 12)',
    q: 'Pour favoriser le développement durable (ODD 12), pourquoi préfère-t-on assembler un boîtier avec des vis standard plutôt qu’avec de la colle ?',
    opts: [
      { t: 'Pour pouvoir l’ouvrir, remplacer une pièce défectueuse et mieux recycler les matériaux', ok: true },
      { t: 'Pour obliger l’utilisateur à jeter l’objet dès la première panne', ok: false },
      { t: 'Parce que la colle est trop facile à démonter', ok: false },
      { t: 'Pour empêcher tout recyclage en fin de vie', ok: false }
    ],
    why: 'Les vis standard augmentent l’indice de réparabilité, prolongent la durée de vie de l’OST et facilitent le tri des matériaux.'
  },
  {
    id: 6,
    code: 'OST 3.1.1c',
    notion: 'Éliminer un OST non conforme au besoin',
    q: 'Une tribu cherche un moyen de purifier de l’eau en randonnée sans électricité, avec un budget max de 45 €. Quel OST doit être immédiatement éliminé ?',
    opts: [
      { t: 'Une bouilloire électrique 230 V à 35 € (elle ne fonctionne pas sans prise secteur)', ok: true },
      { t: 'Une gourde filtrante autonome à 39 € et 210 g', ok: false },
      { t: 'Un filtre à gravité manuel à 42 € sans électricité', ok: false },
      { t: 'Une paille filtrante réutilisable à 28 € et 90 g', ok: false }
    ],
    why: 'Dès qu’un OST ne respecte pas une contrainte impérative du besoin (ici l’absence de prise 230 V), il est éliminé même si son prix convient.'
  },
  {
    id: 7,
    code: 'OST 3.1.1c',
    notion: 'Choisir le meilleur OST dans un comparatif',
    q: 'Pour éclairer tout un campement fixe de 8 personnes pendant 5 soirs (sans prise 230 V, budget 50 €), quel OST choisir ?',
    opts: [
      { t: 'Une lanterne solaire 360° rechargeable à 34 € qui éclaire toute la zone', ok: true },
      { t: 'Une mini-lampe porte-clés à pile bouton (portée 1 m) à 4 €', ok: false },
      { t: 'Un projecteur de chantier filaire 230 V à 40 €', ok: false },
      { t: 'Une lanterne solaire professionnelle à 140 €', ok: false }
    ],
    why: 'La lanterne solaire 360° à 34 € est la seule proposition qui respecte simultanément l’usage collectif, l’autonomie sans prise et le budget ≤ 50 €.'
  }
];

let quizInitialized = false;
let quizAttempt = 0;
let quizOrder = [];
let quizIdx = 0;
let qScore = 0;
let fixedResults = new Array(TOTAL_QUESTIONS).fill(0);
let quizLocked = false;
let finalBilanCode = '';

function shuffleFisherYates(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function startNewQuizAttempt() {
  if (quizLocked) return;
  quizInitialized = true;
  quizAttempt++;
  quizOrder = shuffleFisherYates(QUIZ_BANK);
  quizIdx = 0;
  qScore = 0;
  fixedResults = new Array(TOTAL_QUESTIONS).fill(0);

  document.getElementById('quiz-attempt-badge').textContent = 'Tentative ' + quizAttempt;
  document.getElementById('quiz-runner').classList.remove('hidden');
  document.getElementById('quiz-bilan').classList.add('hidden');
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const item = quizOrder[quizIdx];
  document.getElementById('quiz-q-counter').textContent = 'Question ' + (quizIdx + 1) + ' / ' + TOTAL_QUESTIONS;
  document.getElementById('quiz-live-score').textContent = 'Score actuel : ' + qScore;
  document.getElementById('quiz-bar-fill').style.width = Math.round((quizIdx / TOTAL_QUESTIONS) * 100) + '%';
  document.getElementById('quiz-notion-tag').textContent = item.code + ' • ' + item.notion;
  document.getElementById('quiz-question-text').textContent = item.q;

  const optsWrap = document.getElementById('quiz-options');
  optsWrap.innerHTML = '';
  const shuffledOpts = shuffleFisherYates(item.opts);
  const letters = ['A', 'B', 'C', 'D'];

  shuffledOpts.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-opt';
    btn.innerHTML = '<strong style="color:var(--blue);min-width:22px;">' + letters[i] + '.</strong> <span>' + opt.t + '</span>';
    btn.dataset.ok = opt.ok ? '1' : '0';
    btn.onclick = () => answerQuizQuestion(item, opt, btn);
    optsWrap.appendChild(btn);
  });

  const whyBox = document.getElementById('quiz-why');
  whyBox.classList.add('hidden');
  whyBox.innerHTML = '';

  const nextBtn = document.getElementById('btn-quiz-next');
  nextBtn.classList.add('hidden');
  nextBtn.textContent = (quizIdx === TOTAL_QUESTIONS - 1) ? '🏁 Voir mon bilan' : 'Question suivante ➡️';
}

function answerQuizQuestion(item, chosenOpt, clickedBtn) {
  const allBtns = document.querySelectorAll('#quiz-options .quiz-opt');
  allBtns.forEach(b => {
    b.disabled = true;
    if (b.dataset.ok === '1') b.classList.add('correct');
  });

  const isCorrect = !!chosenOpt.ok;
  if (isCorrect) {
    qScore++;
    fixedResults[item.id] = 1;
  } else {
    clickedBtn.classList.add('wrong');
    fixedResults[item.id] = 0;
  }

  document.getElementById('quiz-live-score').textContent = 'Score actuel : ' + qScore;
  const whyBox = document.getElementById('quiz-why');
  whyBox.innerHTML = (isCorrect ? '<strong style="color:var(--green);">✅ Bonne réponse !</strong> ' : '<strong style="color:var(--red);">❌ Réponse incorrecte.</strong> ') +
    '<strong>Pourquoi ?</strong> ' + item.why;
  whyBox.classList.remove('hidden');
  document.getElementById('btn-quiz-next').classList.remove('hidden');
}

function nextQuizQuestion() {
  quizIdx++;
  if (quizIdx < TOTAL_QUESTIONS) {
    renderQuizQuestion();
  } else {
    showQuizBilan();
  }
}

function showQuizBilan() {
  document.getElementById('quiz-bar-fill').style.width = '100%';
  document.getElementById('quiz-runner').classList.add('hidden');
  document.getElementById('quiz-bilan').classList.remove('hidden');

  const pct = Math.round((qScore / TOTAL_QUESTIONS) * 100);
  const lvl = computeLevel(pct);

  document.getElementById('bilan-score-title').textContent = 'Score : ' + qScore + ' / ' + TOTAL_QUESTIONS + ' (' + pct + ' %)';
  const msgMap = {
    TBM: '🏆 Totem d’immunité remporté ! Maîtrise remarquable des compétences de 5ème.',
    MS: '🔥 Très bon campement ! La majorité des notions sont bien maîtrisées.',
    MF: '🧭 En bonne voie ! Revois les notions ci-dessous pour consolider tes acquis.',
    MI: '🪵 Encore un effort sur l’île ! Relis les cartes de cours et retente le quiz.'
  };
  document.getElementById('bilan-summary-text').textContent = msgMap[lvl];

  const badge = document.getElementById('bilan-level-badge');
  badge.textContent = lvl;
  badge.className = 'level-badge lvl-' + lvl;

  const ulOk = document.getElementById('bilan-list-ok');
  const ulKo = document.getElementById('bilan-list-ko');
  ulOk.innerHTML = '';
  ulKo.innerHTML = '';

  QUIZ_BANK.forEach(q => {
    const li = document.createElement('li');
    li.textContent = 'Q' + (q.id + 1) + ' (' + q.code + ') — ' + q.notion;
    if (fixedResults[q.id] === 1) ulOk.appendChild(li);
    else ulKo.appendChild(li);
  });

  if (!ulOk.children.length) ulOk.innerHTML = '<li>Aucune notion validée pour le moment.</li>';
  if (!ulKo.children.length) ulKo.innerHTML = '<li>Aucune notion à revoir — sans faute ! 🎉</li>';

  if (qScore === TOTAL_QUESTIONS) {
    // 100% -> generate automatically and lock quiz
    generateAndDisplayBilanCode();
  } else {
    document.getElementById('bilan-choice-zone').classList.remove('hidden');
    document.getElementById('code-bilan-zone').classList.add('hidden');
  }
}

function restartQuizAttempt() {
  if (quizLocked) return;
  startNewQuizAttempt();
}

async function confirmAndGenerateBilan() {
  if (quizLocked) return;
  const ok = await UI.confirm({
    title: 'Générer ton Code Bilan ?',
    message: 'Le quiz sera verrouillé pour cette session avec ton score actuel (' + qScore + ' / ' + TOTAL_QUESTIONS + ').',
    confirmLabel: 'Générer le code'
  });
  if (!ok) return;
  if (quizLocked) return;
  generateAndDisplayBilanCode();
}

function generateAndDisplayBilanCode() {
  quizLocked = true;
  completedSteps.add(5);
  updateProgressUI();

  const elapsedMin = startTime ? Math.max(1, Math.min(99, Math.round((Date.now() - startTime) / 60000))) : 1;
  const bitsStr = fixedResults.join('');
  finalBilanCode = buildBilanCode({
    missionId: MISSION_ID,
    studentId: currentStudentId || 'TEST',
    score: qScore,
    nbQ: TOTAL_QUESTIONS,
    dureeMin: elapsedMin,
    bitsStr: bitsStr,
    forcedSet: forcedLocks
  });

  document.getElementById('bilan-choice-zone').classList.add('hidden');
  document.getElementById('code-bilan-display').textContent = finalBilanCode;
  document.getElementById('code-bilan-zone').classList.remove('hidden');

  const pct = Math.round((qScore / TOTAL_QUESTIONS) * 100);
  const lvl = computeLevel(pct);
  const forcedList = Array.from(forcedLocks).sort((a, b) => a - b).map(n => 'C' + n).join(', ') || 'Aucun';
  const failedList = QUIZ_BANK.filter(q => fixedResults[q.id] === 0).map(q => 'Q' + (q.id + 1)).join(', ') || 'Aucune';

  sendSheetLog({
    type: 'code',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: location.pathname.split('/').pop() || '5F_mission_techno_lanta_5eme.html',
    userAgent: navigator.userAgent,
    idEleve: currentStudentId || 'TEST',
    codeBilan: finalBilanCode,
    score: qScore,
    nbQ: TOTAL_QUESTIONS,
    taux: pct,
    niveau: lvl,
    dureeMin: elapsedMin,
    cadenasForces: forcedList,
    questionsRatees: failedList
  });
}

function copyBilanCode() {
  if (!finalBilanCode) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(finalBilanCode)
      .then(() => showToast('📋 Code Bilan copié dans le presse-papiers !'))
      .catch(() => fallbackCopy(finalBilanCode));
  } else {
    fallbackCopy(finalBilanCode);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast('📋 Code Bilan copié !');
  } catch (e) {
    showToast('Sélectionne et copie le code manuellement.');
  }
  document.body.removeChild(ta);
}

function restartWholeMission() {
  if (window.confirm('Recommencer toute la mission depuis le début ?')) {
    window.location.reload();
  }
}

/* ==========================================================================
   MODE PROF DISCRET & DÉCODEUR DE CLASSE
   ========================================================================== */
ProfMode.bindAccess({
  badge: document.getElementById('badge-classe'), trigger: document.getElementById('btn-mpf'),
  input: document.getElementById('prof-pwd-input'), error: document.getElementById('prof-pwd-err'),
  modal: document.getElementById('modal-prof-pwd'), submit: document.getElementById('prof-pwd-submit'),
  cancel: document.getElementById('prof-pwd-cancel'), expected: PROF_PASSWORD,
  isActive: () => profMode, triggerArmedClass: 'armed', hiddenModal: true, hiddenError: true, trimPassword: true,
  onActivate: () => {
    profMode = true;
    document.getElementById('prof-panel').classList.remove('hidden');
    showToast('👩‍🏫 Mode Prof activé (logs automatiques suspendus).');
    document.getElementById('prof-panel').scrollIntoView({ behavior: 'smooth' });
  }
});

function exitProfMode() {
  profMode = false;
  document.getElementById('prof-panel').classList.add('hidden');
  updateProgressUI();
  showToast(ProfMode.isDemo() || ProfMode.isLocalDebugSession()
    ? 'Mode Prof quitté. Les journaux restent désactivés pour cette session.'
    : 'Mode Prof quitté. Les logs élèves sont de nouveau actifs.');
}

function profUnlockAll() {
  if (!currentStudentId) {
    currentStudentId = 'PROF';
    startTime = Date.now() - 5 * 60000;
    document.getElementById('hud-id').textContent = currentStudentId;
    document.getElementById('student-hud').classList.remove('hidden');
    document.getElementById('global-progress-wrap').classList.remove('hidden');
    document.getElementById('stepper-bar').classList.remove('hidden');
    document.getElementById('start-gate').classList.add('hidden');
  }
  maxUnlockedStep = TOTAL_STEPS;
  for (let i = 1; i <= 4; i++) completedSteps.add(i);
  renderStep(currentStep || 1);
  updateProgressUI();
  showToast('🔓 Les 5 missions sont débloquées en Mode Prof.');
}

function profResetCourse() {
  if (window.confirm('Réinitialiser complètement le parcours et recharger la page ?')) {
    window.location.reload();
  }
}

function testSheetsLogs() {
  if (!ProfMode.canTestSheets(document.querySelector('button[onclick="testSheetsLogs()"]'))) return;
  const testCode = buildBilanCode({
    missionId: MISSION_ID,
    studentId: 'TEST',
    score: TOTAL_QUESTIONS,
    nbQ: TOTAL_QUESTIONS,
    dureeMin: 7,
    bitsStr: '1'.repeat(TOTAL_QUESTIONS),
    forcedSet: new Set()
  });

  sendSheetLog({
    type: 'connexion',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: location.pathname.split('/').pop() || '5F_mission_techno_lanta_5eme.html',
    userAgent: navigator.userAgent,
    idEleve: 'TEST',
    evenement: 'TEST',
    _forceTest: true
  });

  sendSheetLog({
    type: 'code',
    missionId: MISSION_ID,
    titre: MISSION_TITLE,
    page: location.pathname.split('/').pop() || '5F_mission_techno_lanta_5eme.html',
    userAgent: navigator.userAgent,
    idEleve: 'TEST',
    codeBilan: testCode,
    score: TOTAL_QUESTIONS,
    nbQ: TOTAL_QUESTIONS,
    taux: 100,
    niveau: 'TBM',
    dureeMin: 7,
    cadenasForces: 'Aucun',
    questionsRatees: 'Aucune',
    _forceTest: true
  });

  window.alert(
    '✅ Test envoyé vers Google Sheets !\n\n' +
    '1 entrée TEST dans web_connexion + 1 entrée TEST dans web_codes.\n' +
    'Code de test généré : ' + testCode + '\n\n' +
    'Vérifiez votre classeur Google Sheets dans quelques secondes.'
  );
}

/* ==========================================================================
   DÉCODEUR DE CLASSE & EXPORT CSV
   ========================================================================== */
const CODE_REGEX = /(([3456][A-Z])-([A-Z0-9]{4})-(\d{2})-(\d{2})-(\d{2})-([0-9A-F]{4})-([0-9A-F]{2})-(\d{6})-([A-Z0-9]{4})-([A-Z0-9]{4}))/i;
let lastDecodedRows = [];

function fillDecoderExamples() {
  const selDup = randomSel4();
  const c1 = buildBilanCode({ missionId: MISSION_ID, studentId: 'CAM1', score: 8, nbQ: TOTAL_QUESTIONS, dureeMin: 14, bitsStr: '11111111', forcedSet: new Set(), jjhhmm: '190915', sel4: selDup });
  const c2 = buildBilanCode({ missionId: MISSION_ID, studentId: 'LEO2', score: 6, nbQ: TOTAL_QUESTIONS, dureeMin: 11, bitsStr: '11011011', forcedSet: new Set([2]), jjhhmm: '190922' });
  const c3 = buildBilanCode({ missionId: MISSION_ID, studentId: 'NIN3', score: 8, nbQ: TOTAL_QUESTIONS, dureeMin: 1,  bitsStr: '11111111', forcedSet: new Set(), jjhhmm: '190924', sel4: selDup });
  const c4Raw = buildBilanCode({ missionId: MISSION_ID, studentId: 'TOM4', score: 5, nbQ: TOTAL_QUESTIONS, dureeMin: 8, bitsStr: '10110101', forcedSet: new Set([1, 3]), jjhhmm: '190930' });
  // Falsify score on c4 without updating signature
  const c4Fake = c4Raw.replace('-05-', '-08-');

  document.getElementById('decoder-input').value =
    'Camille D. : ' + c1 + '\n' +
    'Léo M. : ' + c2 + '\n' +
    'Nina B. : ' + c3 + '\n' +
    'Tom R. (code modifié) : ' + c4Fake;
  decodeClassCodes();
}

function decodeClassCodes() {
  const raw = document.getElementById('decoder-input').value || '';
  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (!lines.length) {
    showToast('Collez au moins un Code Bilan à décoder.');
    return;
  }

  // First pass: count sel4 occurrences among syntactically matched codes
  const selCounts = {};
  const parsed = lines.map(line => {
    const m = line.match(CODE_REGEX);
    if (!m) return { line, matched: false };
    const full = m[1].toUpperCase();
    const label = line.slice(0, m.index).replace(/[:\-–|]+\s*$/, '').trim() || m[3].toUpperCase();
    const mission = m[2].toUpperCase();
    const id = m[3].toUpperCase();
    const score = parseInt(m[4], 10);
    const nbQ = parseInt(m[5], 10);
    const duree = parseInt(m[6], 10);
    const rep4 = m[7].toUpperCase();
    const forced2 = m[8].toUpperCase();
    const jjhhmm = m[9];
    const sel4 = m[10].toUpperCase();
    const cle4 = m[11].toUpperCase();
    selCounts[sel4] = (selCounts[sel4] || 0) + 1;
    return { line, matched: true, full, label, mission, id, score, nbQ, duree, rep4, forced2, jjhhmm, sel4, cle4 };
  });

  const tbody = document.getElementById('decoder-tbody');
  tbody.innerHTML = '';
  lastDecodedRows = [];

  const qTotals = new Array(TOTAL_QUESTIONS).fill(0);
  const qHits = new Array(TOTAL_QUESTIONS).fill(0);
  let validCount = 0;

  parsed.forEach(p => {
    const tr = document.createElement('tr');
    if (!p.matched) {
      tr.innerHTML = '<td colspan="9">' + escapeHtml(p.line) + '</td><td><span class="status-pill st-err">FORMAT INVALIDE</span></td>';
      tbody.appendChild(tr);
      return;
    }

    const core = [p.mission, p.id, String(p.score).padStart(2,'0'), String(p.nbQ).padStart(2,'0'), String(p.duree).padStart(2,'0'), p.rep4, p.forced2, p.jjhhmm, p.sel4].join('-');
    const sigOk = MissionCore.verifySignature(core, p.cle4);

    const bits16 = parseInt(p.rep4, 16).toString(2).padStart(16, '0');
    const usedBits = bits16.slice(0, p.nbQ);
    let bitSum = 0;
    const failedQs = [];
    for (let i = 0; i < p.nbQ; i++) {
      if (usedBits[i] === '1') bitSum++;
      else failedQs.push('Q' + (i + 1));
    }
    const bitsOk = (bitSum === p.score);
    const isDup = selCounts[p.sel4] > 1;
    const isFast = p.duree <= 1;

    const pct = p.nbQ > 0 ? Math.round((p.score / p.nbQ) * 100) : 0;
    const lvl = computeLevel(pct);
    const forcedArr = hex2ToForcedArray(p.forced2);
    const forcedStr = forcedArr.length ? forcedArr.map(n => 'C' + n).join(', ') : 'Aucun';
    const failedStr = failedQs.length ? failedQs.join(', ') : 'Aucune';
    const horoStr = 'J' + p.jjhhmm.slice(0,2) + ' ' + p.jjhhmm.slice(2,4) + 'h' + p.jjhhmm.slice(4,6);

    const alerts = [];
    let statusClass = 'st-ok';
    if (!sigOk || !bitsOk) {
      alerts.push(!sigOk ? 'FALSIFIÉ (clé)' : 'INCOHÉRENT (bits)');
      statusClass = 'st-err';
    } else {
      validCount++;
      if (p.mission === MISSION_ID && p.nbQ === TOTAL_QUESTIONS) {
        for (let i = 0; i < TOTAL_QUESTIONS; i++) {
          qTotals[i]++;
          if (usedBits[i] === '1') qHits[i]++;
        }
      }
      if (isDup) { alerts.push('COPIE DÉTECTÉE'); statusClass = 'st-err'; }
      if (isFast) { alerts.push('Durée ≤ 1 min'); if (statusClass === 'st-ok') statusClass = 'st-warn'; }
      if (forcedArr.length) { alerts.push(forcedArr.length + ' cadenas forcé(s)'); if (statusClass === 'st-ok') statusClass = 'st-warn'; }
      if (!alerts.length) alerts.push('VALIDE');
    }

    tr.innerHTML =
      '<td><strong>' + escapeHtml(p.label) + '</strong></td>' +
      '<td>' + p.mission + '</td>' +
      '<td><code>' + p.id + '</code></td>' +
      '<td><strong>' + p.score + '/' + p.nbQ + '</strong> (' + pct + '%)</td>' +
      '<td><span class="status-pill" style="background:#edf2fb;color:#172536;">' + lvl + '</span></td>' +
      '<td>' + p.duree + ' min</td>' +
      '<td>' + horoStr + '</td>' +
      '<td>' + forcedStr + '</td>' +
      '<td>' + failedStr + '</td>' +
      '<td><span class="status-pill ' + statusClass + '">' + alerts.join(' • ') + '</span></td>';
    tbody.appendChild(tr);

    lastDecodedRows.push({
      eleve: p.label, mission: p.mission, id: p.id, score: p.score, nbQ: p.nbQ,
      taux: pct + '%', niveau: lvl, duree: p.duree + ' min', horodatage: horoStr,
      cadenasForces: forcedStr, questionsRatees: failedStr, controle: alerts.join(' / '), code: p.full
    });
  });

  document.getElementById('decoder-summary').textContent =
    lastDecodedRows.length + ' code(s) analysé(s) — ' + validCount + ' signature(s) valide(s).';
  document.getElementById('decoder-results').classList.remove('hidden');
  document.getElementById('btn-export-csv').disabled = (lastDecodedRows.length === 0);

  // Render chart by notion
  const chart = document.getElementById('decoder-chart');
  chart.innerHTML = '';
  QUIZ_BANK.forEach((q, idx) => {
    const tot = qTotals[idx];
    const rate = tot > 0 ? Math.round((qHits[idx] / tot) * 100) : 0;
    const barColor = rate >= 75 ? 'var(--green)' : rate >= 50 ? 'var(--orange)' : 'var(--red)';
    const row = document.createElement('div');
    row.className = 'chart-row';
    row.innerHTML =
      '<span><strong>Q' + (idx + 1) + '</strong> · ' + q.notion + '</span>' +
      '<div class="chart-track"><div class="chart-bar" style="width:' + rate + '%;background:' + barColor + ';"></div></div>' +
      '<strong style="text-align:right;">' + (tot > 0 ? rate + ' %' : '—') + '</strong>';
    chart.appendChild(row);
  });
}

function exportDecodedCsv() {
  if (!lastDecodedRows.length) return;
  const headers = ['Eleve', 'Mission', 'ID', 'Score', 'NbQ', 'Taux', 'Niveau', 'Duree', 'Horodatage', 'CadenasForces', 'QuestionsRatees', 'Controle', 'CodeBilan'];
  const csvLines = [headers.join(';')];
  lastDecodedRows.forEach(r => {
    const vals = [r.eleve, r.mission, r.id, r.score, r.nbQ, r.taux, r.niveau, r.duree, r.horodatage, r.cadenasForces, r.questionsRatees, r.controle, r.code]
      .map(v => '"' + String(v).replace(/"/g, '""') + '"');
    csvLines.push(vals.join(';'));
  });
  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = MISSION_ID + '_bilan_classe_techno_lanta.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ==========================================================================
   INITIALISATION
   ========================================================================== */
initMission1();
selectHotspot(1);
updateEcoSim();

ProfMode.bind({
  unlockSelector: '#prof-panel button[onclick="profUnlockAll()"]',
  isActive: () => profMode,
  unlock: () => {
    profMode = true;
    profUnlockAll();
    for (let number = 1; number < TOTAL_STEPS; number++) unlockMissionLock(number, true);
  },
  quiz: () => {
    quizLocked = false;
    finalBilanCode = '';
    renderStep(TOTAL_STEPS);
    startNewQuizAttempt();
    showQuizBilan();
  },
  resume: (duration) => { if (currentStudentId) startTime += duration; }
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
