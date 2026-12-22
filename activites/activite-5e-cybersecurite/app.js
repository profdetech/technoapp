(function() {
  'use strict';

  /* ==================== CONSTANTES MISSION & LOGS ==================== */
  const MISSION_ID = '5E';
  const MISSION_TITLE = 'Mission Cybersécurité : Protéger ses Données et son Réseau';
  const TOTAL_STEPS = 7;
  const TOTAL_LOCKS = 6;
  const TOTAL_QUESTIONS = 12;
  const PROF_PASSWORD = 'profdetech';
  const SAFE_ALPHA = '23456789ACDEFHJKMNPRTVWXY';
  const LOG_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbwm-XjvASA3tqWjXWfFTK1WFuIf4EEeB1AqVQA9QC1OjGLNwjMxm1OdEWkDR2Gi5uE/exec';
  const LOG_SKIP_PROF_MODE = true;

  const STEP_LABELS = [
    'Mot de passe',
    'Double auth',
    'Hameçonnage',
    'Types virus',
    'Vulnérabilités',
    'Antivirus/PF',
    'Quiz & Bilan'
  ];

  /* ==================== BANQUE DE 12 QUESTIONS (INDEX FIXE 0..11) ==================== */
  const QUIZ_BANK = [
    {
      id: 0,
      theme: 'Mot de passe fort',
      notion: 'Mot de passe : longueur & complexité',
      q: 'Quelles caractéristiques rendent un mot de passe réellement robuste selon la CNIL ?',
      opts: [
        'Au moins 12 caractères mélangeant majuscules, minuscules, chiffres et symboles',
        'Son prénom suivi de son année de naissance pour ne pas l\'oublier',
        '6 lettres minuscules faciles à retenir comme « azerty »',
        'Un mot du dictionnaire de 8 lettres sans chiffre'
      ],
      correct: 0,
      why: 'Plus un mot de passe est long (≥ 12 caractères) et varié (4 types de caractères), plus le nombre de combinaisons explose et résiste aux attaques par force brute.'
    },
    {
      id: 1,
      theme: 'Mot de passe fort',
      notion: 'Mot de passe : unicité par compte',
      q: 'Pourquoi faut-il éviter d\'utiliser le même mot de passe sur tous ses comptes ?',
      opts: [
        'Si un seul site est piraté, le pirate pourra accéder à tous tes autres comptes',
        'Parce que les navigateurs interdisent d\'avoir deux fois le même mot de passe',
        'Parce que cela ralentit la connexion Internet de l\'ordinateur',
        'Parce qu\'un mot de passe s\'use au bout de 10 utilisations'
      ],
      correct: 0,
      why: 'En cas de fuite de données sur un site, les pirates testent automatiquement le même couple identifiant/mot de passe sur d\'autres services (ENT, messagerie, jeux).'
    },
    {
      id: 2,
      theme: 'Double authentification',
      notion: '2FA : principe de protection',
      q: 'Quel est l\'objectif principal de la double authentification (2FA ou A2F) ?',
      opts: [
        'Demander une deuxième preuve d\'identité en plus du mot de passe pour bloquer les intrus',
        'Taper deux fois de suite le même mot de passe pour vérifier l\'orthographe',
        'Partager son compte avec deux personnes en même temps',
        'Supprimer complètement le besoin d\'avoir un mot de passe'
      ],
      correct: 0,
      why: 'Même si un pirate vole ton mot de passe, il reste bloqué sans le second facteur (code temporaire sur ton téléphone, clé de sécurité ou empreinte).'
    },
    {
      id: 3,
      theme: 'Double authentification',
      notion: '2FA : facteurs d\'authentification',
      q: 'Quelle combinaison utilise bien deux facteurs d\'authentification différents (« ce que je sais » + « ce que je possède ») ?',
      opts: [
        'Un mot de passe + un code temporaire généré sur mon smartphone',
        'Un mot de passe + une question secrète sur mon animal préféré',
        'Deux mots de passe différents notés sur un cahier',
        'Mon prénom + mon nom de famille'
      ],
      correct: 0,
      why: 'Le mot de passe est « ce que je sais », tandis que le smartphone recevant le code temporaire est « ce que je possède ».'
    },
    {
      id: 4,
      theme: 'Hameçonnage',
      notion: 'Hameçonnage : repérer les indices',
      q: 'Quel indice doit immédiatement te faire suspecter un e-mail d\'hameçonnage (phishing) ?',
      opts: [
        'Une adresse d\'expéditeur étrange, un ton urgent et un lien menant vers un site inconnu',
        'Un message de ton collège rappelant la date de la prochaine sortie sans lien suspect',
        'Une notification officielle consultée directement après t\'être connecté toi-même sur l\'ENT',
        'Un e-mail sans fautes envoyé par ton professeur depuis son adresse académique'
      ],
      correct: 0,
      why: 'Les fraudeurs jouent sur la panique (urgence) ou l\'appât du gain et utilisent de fausses adresses d\'expéditeurs et de faux liens.'
    },
    {
      id: 5,
      theme: 'Hameçonnage',
      notion: 'Hameçonnage : bon réflexe',
      q: 'Tu reçois un SMS alarmant annonçant le blocage imminent de ton compte avec un lien court. Quel est le bon réflexe ?',
      opts: [
        'Ne pas cliquer sur le lien et vérifier directement sur le site officiel (ou prévenir un adulte)',
        'Cliquer rapidement pour ne pas perdre ton compte',
        'Répondre au SMS en envoyant ton identifiant et ton mot de passe',
        'Partager le lien avec tes amis pour savoir s\'il fonctionne'
      ],
      correct: 0,
      why: 'Il ne faut jamais cliquer sur un lien reçu dans un message suspect : tape toi-même l\'adresse officielle dans ton navigateur.'
    },
    {
      id: 6,
      theme: 'Types de virus',
      notion: 'Malwares : cheval de Troie',
      q: 'Un programme se fait passer pour un jeu gratuit mais ouvre secrètement un accès au pirate. Comment l\'appelle-t-on ?',
      opts: [
        'Un cheval de Troie (Trojan)',
        'Un pare-feu',
        'Une mise à jour de sécurité',
        'Un gestionnaire de mots de passe'
      ],
      correct: 0,
      why: 'Comme dans la mythologie, le cheval de Troie prend une apparence inoffensive ou attirante pour s\'installer et ouvrir une porte dérobée.'
    },
    {
      id: 7,
      theme: 'Types de virus',
      notion: 'Malwares : rançongiciel',
      q: 'Quel logiciel malveillant chiffre (verrouille) tous les fichiers d\'un ordinateur pour réclamer de l\'argent ?',
      opts: [
        'Un rançongiciel (Ransomware)',
        'Un logiciel espion (Spyware)',
        'Un bloqueur de publicités',
        'Un cookie de navigation'
      ],
      correct: 0,
      why: 'Le rançongiciel rend les fichiers inaccessibles par chiffrement et affiche une demande de rançon. Des sauvegardes hors ligne sont la meilleure parade.'
    },
    {
      id: 8,
      theme: 'Vulnérabilités',
      notion: 'Vulnérabilité logicielle : définition',
      q: 'En cybersécurité, qu\'appelle-t-on une vulnérabilité logicielle ?',
      opts: [
        'Une erreur ou faille dans le code d\'un logiciel qu\'un pirate peut exploiter pour s\'introduire',
        'Un câble d\'alimentation débranché derrière l\'ordinateur',
        'Un écran dont la luminosité est réglée trop bas',
        'Un clavier dont une touche est sale'
      ],
      correct: 0,
      why: 'Une vulnérabilité est un défaut de programmation qui crée une brèche dans la sécurité d\'un système ou d\'une application.'
    },
    {
      id: 9,
      theme: 'Vulnérabilités',
      notion: 'Mises à jour de sécurité',
      q: 'Pourquoi faut-il installer rapidement les mises à jour officielles du système et des applications ?',
      opts: [
        'Pour corriger les failles de sécurité connues avant que des pirates ne les utilisent',
        'Uniquement pour consommer davantage d\'espace sur le disque dur',
        'Parce qu\'une mise à jour officielle vient toujours d\'une pop-up publicitaire',
        'Pour désactiver automatiquement le pare-feu'
      ],
      correct: 0,
      why: 'Les mises à jour contiennent des correctifs (patchs) qui referment les failles de sécurité découvertes par les éditeurs.'
    },
    {
      id: 10,
      theme: 'Antivirus & Pare-feu',
      notion: 'Rôle du pare-feu (firewall)',
      q: 'Quel est le rôle principal d\'un pare-feu (firewall) ?',
      opts: [
        'Filtrer le trafic réseau (connexions entrantes et sortantes) pour bloquer les accès non autorisés',
        'Nettoyer la poussière dans les ventilateurs du PC',
        'Créer automatiquement des mots de passe longs',
        'Réparer un écran cassé'
      ],
      correct: 0,
      why: 'Le pare-feu agit comme un gardien à la frontière du réseau : il autorise les échanges légitimes et bloque les connexions suspectes.'
    },
    {
      id: 11,
      theme: 'Antivirus & Pare-feu',
      notion: 'Rôle de l\'antivirus',
      q: 'Quel est le rôle principal d\'un logiciel antivirus ?',
      opts: [
        'Analyser les fichiers et programmes pour détecter, mettre en quarantaine ou supprimer les malwares',
        'Empêcher totalement de recevoir des e-mails d\'hameçonnage sans jamais avoir besoin d\'être vigilant',
        'Augmenter la vitesse de la fibre optique',
        'Remplacer les mises à jour du système d\'exploitation'
      ],
      correct: 0,
      why: 'L\'antivirus surveille les fichiers et comportements sur le poste pour neutraliser les logiciels malveillants, en complément du pare-feu et des mises à jour.'
    }
  ];

  /* ==================== ETAT GLOBAL ==================== */
  let currentStudentId = '';
  let startTime = 0;
  let currentStep = 1;
  let maxUnlockedStep = 1;
  const completedSteps = new Set();
  const forcedLocks = new Set();
  let profMode = false;

  // Etat Quiz
  let quizOrder = [];
  let quizIdx = 0;
  let qScore = 0;
  let fixedResults = new Array(TOTAL_QUESTIONS).fill(0);
  let quizLocked = false;
  let lastBilanCode = '';

  /* ==================== UTILITAIRES & TOAST ==================== */
  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(showToast._tid);
    showToast._tid = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function normalizeStudentId(str) {
    return (str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 4);
  }

  function shuffleArray(arr) {
  return MissionCore.shuffle(arr);
}

  /* ==================== PROTOCOLE CODE BILAN 41 CARACTERES ==================== */
  function _sig4(payload) {
    return MissionCore.signature(payload);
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
    setObj.forEach((num) => {
      if (num >= 1 && num <= 8) mask |= (1 << (num - 1));
    });
    return mask.toString(16).toUpperCase().padStart(2, '0');
  }

  function hex2ToForcedList(hex2) {
    const mask = parseInt(hex2, 16);
    const out = [];
    for (let i = 0; i < 8; i++) {
      if (mask & (1 << i)) out.push(i + 1);
    }
    return out;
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

  function getJJHHMM(dateObj) {
    const d = dateObj || new Date();
    const jj = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return jj + hh + mm;
  }

  function buildBilanCode(opts) {
    const mId = opts.missionId || MISSION_ID;
    const id4 = opts.idEleve || currentStudentId || 'TEST';
    const sc2 = String(opts.score).padStart(2, '0');
    const nb2 = String(opts.nbQ).padStart(2, '0');
    const dur2 = String(Math.min(99, Math.max(1, opts.dureeMin))).padStart(2, '0');
    const rep4 = bitsToHex4(opts.bitsStr);
    const forc2 = forcedSetToHex2(opts.forcedSet || new Set());
    const jjhhmm = opts.jjhhmm || getJJHHMM();
    const sel4 = opts.sel4 || randomSel4();
    const core = [mId, id4, sc2, nb2, dur2, rep4, forc2, jjhhmm, sel4].join('-');
    const cle4 = _sig4(core);
    return core + '-' + cle4;
  }

  function computeLevel(pct) {
    if (pct >= 85) return 'TBM';
    if (pct >= 60) return 'MS';
    if (pct >= 35) return 'MF';
    return 'MI';
  }

  /* ==================== JOURNALISATION GOOGLE SHEETS ==================== */
  function sendSheetLog(payload) {
    if (ProfMode.isDemo() || ProfMode.isLocalDebugSession()) return;
    if (!LOG_WEBAPP_URL || (LOG_SKIP_PROF_MODE && profMode && !payload._forceTest)) return;
    const clean = Object.assign({}, payload);
    delete clean._forceTest;
    try {
      fetch(LOG_WEBAPP_URL, {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(clean)
      }).catch(() => {});
    } catch (e) {}
  }

  /* ==================== STEPPER & PROGRESSION ==================== */
  function renderStepper() {
    const bar = $('stepper-bar');
    bar.innerHTML = '';
    for (let i = 1; i <= TOTAL_STEPS; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'step-btn';
      const isDone = completedSteps.has(i);
      const isUnlocked = i <= maxUnlockedStep || profMode;
      if (isDone) btn.classList.add('done');
      else if (isUnlocked) btn.classList.add('unlocked');
      else btn.classList.add('locked');
      if (i === currentStep) btn.classList.add('active');

      const icon = isDone ? '✅' : (isUnlocked ? (i === TOTAL_STEPS ? '🏆' : '🔓') : '🔒');
      btn.innerHTML = `<span class="step-num">${icon} Étape ${i}</span><span>${STEP_LABELS[i - 1]}</span>`;
      btn.addEventListener('click', () => {
        if (!isUnlocked) {
          showToast(`🔒 Déverrouille d'abord l'étape ${maxUnlockedStep} pour accéder à l'étape ${i}.`);
          return;
        }
        goToMission(i);
      });
      bar.appendChild(btn);
    }
    const pct = Math.round((completedSteps.size / TOTAL_STEPS) * 100);
    $('global-progress-fill').style.width = pct + '%';
    $('global-progress-text').textContent = `${pct} % (${completedSteps.size} / ${TOTAL_STEPS} missions)`;
  }

  window.goToMission = function(stepNum) {
    if (stepNum > maxUnlockedStep && !profMode) {
      showToast('🔒 Étape encore verrouillée !');
      return;
    }
    currentStep = stepNum;
    for (let i = 1; i <= TOTAL_STEPS; i++) {
      $('mission-' + i).classList.toggle('hidden', i !== stepNum);
    }
    renderStepper();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  function markLockSolved(lockNum, wasForced) {
    completedSteps.add(lockNum);
    if (wasForced) forcedLocks.add(lockNum);
    if (maxUnlockedStep < lockNum + 1) maxUnlockedStep = lockNum + 1;

    const box = $('lock-box-' + lockNum);
    box.classList.remove('ready');
    box.classList.add('solved');
    $('lock-status-' + lockNum).textContent = wasForced ? '⚠️ Débloqué (forcé)' : '✅ Cadenas déverrouillé !';
    $('next-m' + lockNum).classList.remove('hidden');
    renderStepper();
  }

  window.forceUnlock = function(lockNum) {
    if (completedSteps.has(lockNum)) {
      showToast('Ce cadenas est déjà déverrouillé !');
      return;
    }
    const ok = window.confirm(
      `Veux-tu vraiment forcer le Cadenas ${lockNum} ?\n\n` +
      `Cette action te permet de continuer la mission, mais le forçage du Cadenas ${lockNum} sera enregistré dans ton Code Bilan pour ton professeur.`
    );
    if (!ok) return;
    $('lock-wait-' + lockNum).classList.add('hidden');
    $('lock-content-' + lockNum).classList.remove('hidden');
    $('fb-lock-' + lockNum).innerHTML = `<div class="feedback warn">⚠️ Cadenas ${lockNum} forcé. Tu peux passer à l'étape suivante.</div>`;
    markLockSolved(lockNum, true);
    showToast(`⚠️ Cadenas ${lockNum} forcé.`);
  };

  /* ==================== ECRAN DE DEMARRAGE ==================== */
  const idInput = $('student-id-input');
  const startBtn = $('btn-start-mission');

  idInput.addEventListener('input', () => {
    const clean = normalizeStudentId(idInput.value);
    if (idInput.value !== clean) idInput.value = clean;
    $('id-counter').textContent = `${clean.length} / 4 caractères saisis`;
    startBtn.disabled = clean.length !== 4;
  });

  idInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !startBtn.disabled) launchMissionWithId();
  });

  startBtn.addEventListener('click', launchMissionWithId);

  function launchMissionWithId() {
    const id4 = normalizeStudentId(idInput.value);
    if (id4.length !== 4) return;
    currentStudentId = id4;
    startTime = Date.now();

    $('student-id-pill').textContent = 'ID : ' + currentStudentId;
    $('student-id-pill').classList.remove('hidden');
    $('global-progress-wrap').classList.remove('hidden');
    $('stepper-bar').classList.remove('hidden');
    $('start-gate').classList.add('hidden');

    sendSheetLog({
      type: 'connexion',
      missionId: MISSION_ID,
      titre: MISSION_TITLE,
      page: window.location.href,
      userAgent: navigator.userAgent,
      idEleve: currentStudentId,
      evenement: 'DEMARRAGE'
    });

    goToMission(1);
    $('modal-agent-id').textContent = currentStudentId;
    $('modal-objectifs').classList.remove('hidden');
  }

  $('btn-close-obj').addEventListener('click', () => {
    $('modal-objectifs').classList.add('hidden');
  });

  /* ==================== MISSION 1 : SIMULATEUR MOT DE PASSE ==================== */
  const m1State = { weakSeen: false, strongBuilt: false, selectedOpt: '' };
  const COMMON_WEAK = ['azerty', 'qwerty', '123456', 'password', 'motdepasse', 'soleil', 'bonjour', 'admin', '000000', '12345678'];

  function formatCrackTime(seconds) {
    if (seconds < 1) return 'Moins de 1 seconde ⚡';
    if (seconds < 60) return Math.round(seconds) + ' secondes';
    if (seconds < 3600) return Math.round(seconds / 60) + ' minutes';
    if (seconds < 86400) return Math.round(seconds / 3600) + ' heures';
    if (seconds < 86400 * 365) return Math.round(seconds / 86400) + ' jours';
    const years = seconds / (86400 * 365);
    if (years < 1000) return Math.round(years) + ' ans';
    if (years < 1e6) return Math.round(years / 1000) + ' milliers d\'ans';
    if (years < 1e9) return Math.round(years / 1e6) + ' millions d\'ans';
    return 'Plusieurs milliards d\'ans 🛡️';
  }

  function evaluatePassword(pw) {
    const lenOk = pw.length >= 12;
    const lowOk = /[a-z]/.test(pw);
    const upOk = /[A-Z]/.test(pw);
    const numOk = /[0-9]/.test(pw);
    const symOk = /[^A-Za-z0-9]/.test(pw);
    const lower = pw.toLowerCase();
    const hasCommon = pw.length > 0 && (COMMON_WEAK.some(w => lower.includes(w)) || /(.)\1\1/.test(pw));
    const comOk = pw.length > 0 && !hasCommon;

    const setCrit = (id, ok, txt) => {
      const el = $(id);
      el.classList.toggle('met', ok);
      el.textContent = (ok ? '✓ ' : '✗ ') + txt;
    };
    setCrit('crit-len', lenOk, 'Au moins 12 caractères');
    setCrit('crit-low', lowOk, 'Minuscule (a-z)');
    setCrit('crit-up', upOk, 'Majuscule (A-Z)');
    setCrit('crit-num', numOk, 'Chiffre (0-9)');
    setCrit('crit-sym', symOk, 'Symbole (!@#$...)');
    setCrit('crit-com', comOk, 'Pas de suite évidente');

    if (!pw.length) {
      $('pw-level-label').textContent = 'En attente';
      $('pw-level-label').style.color = 'var(--muted)';
      $('pw-crack-time').textContent = '—';
      $('pw-meter-bar').style.width = '0%';
      return;
    }

    let charset = 0;
    if (lowOk) charset += 26;
    if (upOk) charset += 26;
    if (numOk) charset += 10;
    if (symOk) charset += 32;
    if (charset === 0) charset = 26;

    const guessesPerSec = 1e10; // 10 milliards/sec (cluster GPU)
    let seconds = Math.pow(charset, pw.length) / guessesPerSec;
    if (hasCommon) seconds = Math.min(seconds, 0.2);

    $('pw-crack-time').textContent = formatCrackTime(seconds);

    const scorePts = [lenOk, lowOk, upOk, numOk, symOk, comOk].filter(Boolean).length;
    let label = 'Très faible', color = '#dc2626', pct = 20, ringFill = '#fee2e2', caption = 'Coffre forcé en un instant !';
    if (scorePts === 6 && pw.length >= 12) {
      label = 'Très fort 🛡️'; color = '#16a34a'; pct = 100; ringFill = '#dcfce7'; caption = 'Coffre-fort blindé !';
    } else if (scorePts >= 4 && pw.length >= 9 && comOk) {
      label = 'Moyen'; color = '#ea580c'; pct = 62; ringFill = '#ffedd5'; caption = 'Encore améliorable';
    } else if (pw.length >= 6 && comOk) {
      label = 'Faible'; color = '#dc2626'; pct = 35; ringFill = '#fee2e2'; caption = 'Trop facile à pirater';
    }

    $('pw-level-label').textContent = label;
    $('pw-level-label').style.color = color;
    $('pw-meter-bar').style.width = pct + '%';
    $('pw-meter-bar').style.background = color;
    $('vault-ring').setAttribute('fill', ringFill);
    $('vault-ring').setAttribute('stroke', color);
    $('vault-spokes1').setAttribute('stroke', color);
    $('vault-spokes2').setAttribute('stroke', color);
    $('vault-caption').textContent = caption;
    $('vault-caption').style.color = color;

    if (pct <= 35) {
      m1State.weakSeen = true;
      $('chk-m1-1').classList.add('ok');
      $('chk-m1-1').textContent = '✅ 1. Mot de passe faible observé';
    }
    if (pct === 100) {
      m1State.strongBuilt = true;
      $('chk-m1-2').classList.add('ok');
      $('chk-m1-2').textContent = '✅ 2. Mot de passe Très fort forgé !';
    }
    checkM1Ready();
  }

  function checkM1Ready() {
    if (m1State.weakSeen && m1State.strongBuilt && !completedSteps.has(1)) {
      $('lock-box-1').classList.add('ready');
      $('lock-status-1').textContent = '🔓 Défi prêt !';
      $('lock-wait-1').classList.add('hidden');
      $('lock-content-1').classList.remove('hidden');
    }
  }

  $('pw-test-input').addEventListener('input', (e) => evaluatePassword(e.target.value));
  $('pw-weak-btn').addEventListener('click', () => {
    $('pw-test-input').value = 'azerty123';
    evaluatePassword('azerty123');
  });

  document.querySelectorAll('#lock1-opts .opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#lock1-opts .opt-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      m1State.selectedOpt = btn.dataset.val;
    });
  });

  $('btn-check-lock-1').addEventListener('click', () => {
    if (!m1State.selectedOpt) {
      $('fb-lock-1').innerHTML = '<div class="feedback warn">Choisis d\'abord une proposition.</div>';
      return;
    }
    if (m1State.selectedOpt === 'c') {
      $('fb-lock-1').innerHTML = '<div class="feedback ok">✅ Bravo ! <code>T!gre-Bl3u#79kP</code> fait 15 caractères et combine les 4 types sans suite évidente.</div>';
      markLockSolved(1, false);
    } else {
      $('fb-lock-1').innerHTML = '<div class="feedback err">❌ Ce mot de passe est trop court, personnel ou prévisible. Vérifie les 4 règles CNIL !</div>';
    }
  });

  /* ==================== MISSION 2 : SIMULATEUR 2FA ==================== */
  const m2State = { hackWithout2fa: false, blockedPirate: false, userLoggedIn: false };
  let currentTotp = '482910';
  let totpRemaining = 20;

  function regenerateTotp() {
    currentTotp = String(Math.floor(100000 + Math.random() * 900000));
    totpRemaining = 20;
    $('totp-display').textContent = currentTotp;
    $('totp-sec').textContent = totpRemaining;
    $('totp-timer-bar').style.width = '100%';
  }
  regenerateTotp();

  setInterval(() => {
    totpRemaining--;
    if (totpRemaining <= 0) {
      regenerateTotp();
    } else {
      $('totp-sec').textContent = totpRemaining;
      $('totp-timer-bar').style.width = (totpRemaining / 20 * 100) + '%';
    }
  }, 1000);

  function checkM2Ready() {
    if (m2State.hackWithout2fa && m2State.blockedPirate && m2State.userLoggedIn && !completedSteps.has(2)) {
      $('lock-box-2').classList.add('ready');
      $('lock-status-2').textContent = '🔓 Défi prêt !';
      $('lock-wait-2').classList.add('hidden');
      $('lock-content-2').classList.remove('hidden');
    }
  }

  $('tfa-toggle').addEventListener('change', () => {
    const on = $('tfa-toggle').checked;
    $('tfa-user-login-btn').disabled = !on;
    $('phone-pirate-alert').classList.add('hidden');
    $('tfa-code-prompt').classList.add('hidden');
    $('tfa-screen-log').className = 'feedback ' + (on ? 'ok' : 'warn');
    $('tfa-screen-log').textContent = on
      ? '🛡️ Double authentification (2FA) ACTIVÉE ! Relance maintenant l\'attaque du pirate ou connecte-toi.'
      : '⚠️ Double authentification DÉSACTIVÉE : seul le mot de passe protège le compte.';
  });

  $('tfa-attack-btn').addEventListener('click', () => {
    const on = $('tfa-toggle').checked;
    $('tfa-code-prompt').classList.add('hidden');
    if (!on) {
      m2State.hackWithout2fa = true;
      $('chk-m2-1').classList.add('ok');
      $('chk-m2-1').textContent = '✅ 1. Intrusion sans 2FA observée';
      $('tfa-screen-log').className = 'feedback err';
      $('tfa-screen-log').textContent = '🚨 INTRUSION RÉUSSIE ! Sans 2FA, le mot de passe volé a suffi au pirate pour ouvrir ton compte. Active maintenant la 2FA !';
    } else {
      $('phone-pirate-alert').classList.remove('hidden');
      $('tfa-screen-log').className = 'feedback warn';
      $('tfa-screen-log').textContent = '⏳ Le pirate a le mot de passe, mais le portail exige la validation sur ton smartphone ! Regarde l\'alerte sur le téléphone à droite.';
    }
    checkM2Ready();
  });

  $('btn-refuse-pirate').addEventListener('click', () => {
    $('phone-pirate-alert').classList.add('hidden');
    m2State.blockedPirate = true;
    $('chk-m2-2').classList.add('ok');
    $('chk-m2-2').textContent = '✅ 2. Pirate bloqué grâce à la 2FA';
    $('tfa-screen-log').className = 'feedback ok';
    $('tfa-screen-log').textContent = '🛡️ ATTAQUE BLOQUÉE ! Tu as refusé l\'accès au pirate. Maintenant clique sur « Me connecter moi-même ».';
    checkM2Ready();
  });

  $('btn-accept-pirate').addEventListener('click', () => {
    $('tfa-screen-log').className = 'feedback err';
    $('tfa-screen-log').textContent = '❌ Attention ! Il ne faut JAMAIS approuver une demande de connexion qui ne vient pas de toi. Refuse-la !';
  });

  $('tfa-user-login-btn').addEventListener('click', () => {
    $('phone-pirate-alert').classList.add('hidden');
    $('tfa-code-prompt').classList.remove('hidden');
    $('tfa-code-input').value = '';
    $('tfa-code-input').focus();
  });

  $('tfa-verify-code-btn').addEventListener('click', () => {
    const val = $('tfa-code-input').value.trim();
    if (val === currentTotp) {
      m2State.userLoggedIn = true;
      $('chk-m2-3').classList.add('ok');
      $('chk-m2-3').textContent = '✅ 3. Connexion légitime réussie';
      $('tfa-code-prompt').classList.add('hidden');
      $('tfa-screen-log').className = 'feedback ok';
      $('tfa-screen-log').textContent = '✅ Connexion autorisée ! Ton mot de passe + ton code temporaire ont confirmé ton identité.';
      checkM2Ready();
    } else {
      $('tfa-screen-log').className = 'feedback err';
      $('tfa-screen-log').textContent = '❌ Code incorrect ou expiré ! Recopie exactement les 6 chiffres affichés sur le smartphone.';
    }
  });

  $('btn-check-lock-2').addEventListener('click', () => {
    const s1 = $('m2-sel-1').value;
    const s2 = $('m2-sel-2').value;
    const s3 = $('m2-sel-3').value;
    if (s1 === 'sais' && s2 === 'possede' && s3 === 'suis') {
      $('fb-lock-2').innerHTML = '<div class="feedback ok">✅ Parfait ! Les 3 facteurs d\'authentification sont maîtrisés.</div>';
      markLockSolved(2, false);
    } else {
      $('fb-lock-2').innerHTML = '<div class="feedback err">❌ Il y a une erreur dans tes associations. Relis les 3 facteurs dans le cours !</div>';
    }
  });

  /* ==================== MISSION 3 : INSPECTEUR HAMEÇONNAGE ==================== */
  const EMAILS = [
    {
      from: 'alerte-securite@pr0note-verif-compte.xyz',
      subject: 'URGENT !! Votre compte scolaire sera SUPPRIMÉ dans 1 heure',
      body: '<p>Cher utilisateurs,</p><p>Une anomalie grave a été detecter sur votre comptes. Cliquer immediatement ci-dessous et entrer votre <strong>mot de passe</strong> pour éviter la suppression définitive !</p><button type="button" class="fake-link-btn">Débloquer mon compte maintenant</button>',
      url: 'https://college-exemple.invalid/fake-login?id=982',
      isPhish: true,
      explain: 'C\'est bien un hameçonnage : fausse adresse en .xyz (« pr0note » avec un zéro), fautes d\'orthographe, menace d\'urgence et lien malveillant.'
    },
    {
      from: 'vie-scolaire@college-julesverne.fr',
      subject: 'Rappel : sortie au musée des sciences jeudi à 9h00',
      body: '<p>Bonjour à tous les élèves de 5ème,</p><p>Nous vous rappelons que le départ pour la sortie au musée des sciences aura lieu jeudi à 9h00 devant le collège. Pensez à apporter votre pique-nique et un carnet.</p><p>Bonne semaine,<br>L\'équipe de Vie Scolaire</p>',
      url: '(Aucun lien externe dans ce message)',
      isPhish: false,
      explain: 'Ce message est légitime : adresse officielle cohérente du collège, aucune urgence anormale, aucun lien piégé ni demande de mot de passe.'
    },
    {
      from: 'cadeaux@g4ming-free-bonus.biz',
      subject: '🎁 BRAVO ! Tu as gagné 10 000 crédits GRATUITS — Réclame-les vite !',
      body: '<p>Félicitations joueur chanceux !</p><p>Tu as été tiré au sort pour recevoir 10 000 crédits gratuits. Connecte-toi avec ton identifiant et ton mot de passe de jeu avant minuit :</p><button type="button" class="fake-link-btn">Récupérer mes 10 000 crédits</button>',
      url: 'https://jeu-exemple.invalid/capture-password',
      isPhish: true,
      explain: 'C\'est un piège d\'hameçonnage classique : promesse trop belle pour être vraie, adresse douteuse (.biz) et lien vers un site voleur de mots de passe.'
    }
  ];

  let activeMailIdx = 0;
  const mailSolved = [false, false, false];
  let m3SelectedOpt = '';

  function renderMail(idx) {
    activeMailIdx = idx;
    const m = EMAILS[idx];
    $('mail-from').textContent = m.from;
    $('mail-subject').textContent = m.subject;
    $('mail-content').innerHTML = m.body;
    $('mail-url-box').classList.add('hidden');
    $('mail-url-box').textContent = 'Destination réelle du lien : ' + m.url;
    $('mail-feedback').innerHTML = mailSolved[idx]
      ? `<div class="feedback ok">✅ Déjà analysé : ${m.explain}</div>`
      : '';
    document.querySelectorAll('#mail-tabs .mail-tab').forEach((t, i) => {
      t.classList.toggle('active', i === idx);
      t.classList.toggle('solved', mailSolved[i]);
    });
  }
  renderMail(0);

  document.querySelectorAll('#mail-tabs .mail-tab').forEach(tab => {
    tab.addEventListener('click', () => renderMail(Number(tab.dataset.mail)));
  });

  $('btn-inspect-url').addEventListener('click', () => {
    $('mail-url-box').classList.remove('hidden');
  });

  function evaluateMailChoice(chosenPhish) {
    const m = EMAILS[activeMailIdx];
    if (chosenPhish === m.isPhish) {
      mailSolved[activeMailIdx] = true;
      $('chk-m3-' + (activeMailIdx + 1)).classList.add('ok');
      $('chk-m3-' + (activeMailIdx + 1)).textContent = `✅ ${activeMailIdx + 1}. E-mail #${activeMailIdx + 1} analysé`;
      $('mail-feedback').innerHTML = `<div class="feedback ok">✅ Exact ! ${m.explain}</div>`;
      renderMail(activeMailIdx);
      if (mailSolved.every(Boolean) && !completedSteps.has(3)) {
        $('lock-box-3').classList.add('ready');
        $('lock-status-3').textContent = '🔓 Défi prêt !';
        $('lock-wait-3').classList.add('hidden');
        $('lock-content-3').classList.remove('hidden');
      }
    } else {
      $('mail-feedback').innerHTML = '<div class="feedback err">❌ Mauvais diagnostic ! Vérifie bien l\'adresse de l\'expéditeur, le ton du message et clique sur « Inspecter la vraie adresse du lien ».</div>';
    }
  }

  $('btn-mark-phish').addEventListener('click', () => evaluateMailChoice(true));
  $('btn-mark-legit').addEventListener('click', () => evaluateMailChoice(false));

  document.querySelectorAll('#lock3-opts .opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#lock3-opts .opt-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      m3SelectedOpt = btn.dataset.val;
    });
  });

  $('btn-check-lock-3').addEventListener('click', () => {
    if (!m3SelectedOpt) {
      $('fb-lock-3').innerHTML = '<div class="feedback warn">Choisis une réponse.</div>';
      return;
    }
    if (m3SelectedOpt === 'c') {
      $('fb-lock-3').innerHTML = '<div class="feedback ok">✅ Excellent réflexe ! Ne jamais cliquer sur un lien suspect ; toujours passer par le site officiel.</div>';
      markLockSolved(3, false);
    } else {
      $('fb-lock-3').innerHTML = '<div class="feedback err">❌ Dangereux ! Cliquer, répondre ou transférer un piège expose tes données ou celles de tes camarades.</div>';
    }
  });

  /* ==================== MISSION 4 : LABORATOIRE MALWARES ==================== */
  const MALWARE_SAMPLES = [
    {
      type: 'ransom',
      icon: '🔒💸',
      title: 'Échantillon #1 : Blocage des fichiers',
      desc: 'Tous les dossiers du PC sont soudainement chiffrés (.locked). Une fenêtre rouge exige 300 € en cryptomonnaie pour les récupérer.',
      explain: 'Un rançongiciel (ransomware) chiffre les fichiers personnels et réclame une rançon.'
    },
    {
      type: 'trojan',
      icon: '🎮🐴',
      title: 'Échantillon #2 : Faux jeu gratuit',
      desc: 'Un élève installe « SuperJeu_Crack_Gratuit.exe ». Le programme semble normal, mais ouvre secrètement un accès à distance au pirate.',
      explain: 'Un cheval de Troie (Trojan) se déguise en programme légitime pour infiltrer le système.'
    },
    {
      type: 'ver',
      icon: '🌐🪱',
      title: 'Échantillon #3 : Propagation autonome',
      desc: 'Sans qu\'aucun utilisateur ne clique sur quoi que ce soit, le programme se duplique tout seul vers les 25 autres PC du réseau.',
      explain: 'Un ver (worm) se propage automatiquement via le réseau sans intervention humaine.'
    },
    {
      type: 'spyware',
      icon: '👁️⌨️',
      title: 'Échantillon #4 : Observation silencieuse',
      desc: 'Invisible à l\'écran, ce programme enregistre chaque touche tapée au clavier (mots de passe, messages) et l\'envoie à un inconnu.',
      explain: 'Un logiciel espion (spyware) collecte discrètement des informations personnelles à ton insu.'
    },
    {
      type: 'virus',
      icon: '📄🦠',
      title: 'Échantillon #5 : Fichier contaminé',
      desc: 'Un code malveillant caché dans un document exécutable s\'active uniquement quand l\'utilisateur l\'ouvre, puis infecte d\'autres fichiers du disque.',
      explain: 'Un virus au sens strict s\'accroche à un fichier hôte et a besoin d\'être exécuté par l\'utilisateur pour se propager.'
    }
  ];

  let activeSampleIdx = 0;
  const sampleSolved = [false, false, false, false, false];
  let m4SelectedOpt = '';

  function renderSample(idx) {
    activeSampleIdx = idx;
    const s = MALWARE_SAMPLES[idx];
    $('malware-svg-stage').innerHTML = `
      <div style="font-size:2.3rem;min-width:68px;text-align:center;">${s.icon}</div>
      <div>
        <div style="font-weight:800;color:#38bdf8;font-size:0.95rem;margin-bottom:4px;">${s.title}</div>
        <div style="font-size:0.88rem;line-height:1.45;color:#e2e8f0;">${s.desc}</div>
      </div>
    `;
    $('malware-fb').innerHTML = sampleSolved[idx]
      ? `<div class="feedback ok">✅ Identifié ! ${s.explain}</div>`
      : '';
    document.querySelectorAll('#malware-samples .sample-btn').forEach((b, i) => {
      b.classList.toggle('active', i === idx);
      b.classList.toggle('done', sampleSolved[i]);
      $('ms-st-' + i).textContent = sampleSolved[i] ? '✅' : '⬜';
    });
  }
  renderSample(0);

  document.querySelectorAll('#malware-samples .sample-btn').forEach(btn => {
    btn.addEventListener('click', () => renderSample(Number(btn.dataset.idx)));
  });

  document.querySelectorAll('#malware-choices button').forEach(btn => {
    btn.addEventListener('click', () => {
      const s = MALWARE_SAMPLES[activeSampleIdx];
      if (btn.dataset.type === s.type) {
        sampleSolved[activeSampleIdx] = true;
        const count = sampleSolved.filter(Boolean).length;
        $('chk-m4-1').textContent = (count === 5 ? '✅' : '⬜') + ` 1. Identifier les 5 familles de malwares au laboratoire (${count} / 5)`;
        if (count === 5) {
          $('chk-m4-1').classList.add('ok');
          if (!completedSteps.has(4)) {
            $('lock-box-4').classList.add('ready');
            $('lock-status-4').textContent = '🔓 Défi prêt !';
            $('lock-wait-4').classList.add('hidden');
            $('lock-content-4').classList.remove('hidden');
          }
        }
        renderSample(activeSampleIdx);
      } else {
        $('malware-fb').innerHTML = '<div class="feedback err">❌ Ce n\'est pas cette famille. Relis bien le comportement décrit dans l\'écran noir !</div>';
      }
    });
  });

  document.querySelectorAll('#lock4-opts .opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#lock4-opts .opt-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      m4SelectedOpt = btn.dataset.val;
    });
  });

  $('btn-check-lock-4').addEventListener('click', () => {
    if (!m4SelectedOpt) {
      $('fb-lock-4').innerHTML = '<div class="feedback warn">Choisis une réponse.</div>';
      return;
    }
    if (m4SelectedOpt === 'b') {
      $('fb-lock-4').innerHTML = '<div class="feedback ok">✅ Bravo ! Le chiffrement des fichiers suivi d\'une demande d\'argent caractérise un rançongiciel.</div>';
      markLockSolved(4, false);
    } else {
      $('fb-lock-4').innerHTML = '<div class="feedback err">❌ Non, observe l\'indice clé : les fichiers sont chiffrés contre une rançon.</div>';
    }
  });

  /* ==================== MISSION 5 : VULNÉRABILITÉS & MISES À JOUR ==================== */
  const SOFTWARES = [
    { id: 0, name: 'Système d\'exploitation (OS)', oldVer: 'v10.2', newVer: 'v10.5', vuln: 'Faille critique : exécution de code à distance', patched: false },
    { id: 1, name: 'Navigateur Web', oldVer: 'v88.0', newVer: 'v124.1', vuln: 'Faille élevée : vol de sessions sur site piégé', patched: false },
    { id: 2, name: 'Lecteur de fichiers PDF', oldVer: 'v4.0', newVer: 'v4.8', vuln: 'Faille moyenne : document PDF malveillant', patched: false },
    { id: 3, name: 'Application de messagerie', oldVer: 'v2.1', newVer: 'v2.6', vuln: 'Faille élevée : pièce jointe corrompue', patched: false }
  ];

  const m5State = { initAudit: false, allPatched: false, finalAudit: false, selectedOpt: '' };

  function renderVulnCards() {
    const grid = $('vuln-cards-grid');
    grid.innerHTML = '';
    let openCount = 0;
    SOFTWARES.forEach(sw => {
      if (!sw.patched) openCount++;
      const div = document.createElement('div');
      div.className = 'soft-card' + (sw.patched ? ' patched' : '');
      div.innerHTML = `
        <span class="soft-badge">${sw.patched ? '✅ Sécurisé (' + sw.newVer + ')' : '⚠️ Vulnérable (' + sw.oldVer + ')'}</span>
        <div style="font-weight:800;font-size:0.95rem;margin-bottom:4px;">${sw.name}</div>
        <div style="font-size:0.82rem;color:#475569;margin-bottom:10px;">${sw.patched ? 'Correctif officiel appliqué. Faille refermée.' : sw.vuln}</div>
        <button class="btn ${sw.patched ? 'btn-green' : 'btn-primary'} btn-sm" ${sw.patched ? 'disabled' : ''} data-sw="${sw.id}">
          ${sw.patched ? '✔️ À jour' : '⬇️ Mise à jour officielle'}
        </button>
      `;
      grid.appendChild(div);
    });

    grid.querySelectorAll('button[data-sw]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.sw);
        SOFTWARES[idx].patched = true;
        renderVulnCards();
        if (SOFTWARES.every(s => s.patched)) {
          m5State.allPatched = true;
          $('chk-m5-2').classList.add('ok');
          $('chk-m5-2').textContent = '✅ 2. Les 4 logiciels sont à jour !';
          $('vuln-audit-msg').innerHTML = '<div class="feedback info">👍 Toutes les mises à jour officielles sont installées ! Relance maintenant le test d\'intrusion (Audit) pour vérifier.</div>';
        }
      });
    });

    const rb = $('vuln-risk-badge');
    if (openCount === 0) {
      rb.textContent = '🟢 PROTÉGÉ (0 faille connue)';
      rb.style.color = 'var(--green)';
    } else {
      rb.textContent = `🔴 EXPOSÉ (${openCount} faille${openCount > 1 ? 's' : ''} ouverte${openCount > 1 ? 's' : ''})`;
      rb.style.color = 'var(--red)';
    }
  }
  renderVulnCards();

  $('btn-run-audit').addEventListener('click', () => {
    const openCount = SOFTWARES.filter(s => !s.patched).length;
    if (openCount > 0) {
      m5State.initAudit = true;
      $('chk-m5-1').classList.add('ok');
      $('chk-m5-1').textContent = '✅ 1. Audit initial effectué';
      $('vuln-audit-msg').innerHTML = `<div class="feedback err">🚨 Audit terminé : ${openCount} brèche(s) détectée(s) ! Des attaques peuvent exploiter tes logiciels obsolètes. Applique les mises à jour officielles ci-dessous.</div>`;
    } else {
      if (!m5State.initAudit) {
        m5State.initAudit = true;
        $('chk-m5-1').classList.add('ok');
        $('chk-m5-1').textContent = '✅ 1. Audit effectué';
      }
      m5State.finalAudit = true;
      $('chk-m5-3').classList.add('ok');
      $('chk-m5-3').textContent = '✅ 3. Audit final validé (0 faille)';
      $('vuln-audit-msg').innerHTML = '<div class="feedback ok">🛡️ Audit final réussi : 0 vulnérabilité critique ! Toutes les tentatives d\'intrusion ont échoué.</div>';
      if (m5State.allPatched && !completedSteps.has(5)) {
        $('lock-box-5').classList.add('ready');
        $('lock-status-5').textContent = '🔓 Défi prêt !';
        $('lock-wait-5').classList.add('hidden');
        $('lock-content-5').classList.remove('hidden');
      }
    }
  });

  $('btn-fake-update').addEventListener('click', () => {
    $('vuln-audit-msg').innerHTML = '<div class="feedback err">🚨 PIÈGE ÉVITÉ DE JUSTESSE ! Ne télécharge jamais une mise à jour depuis une pop-up publicitaire ou un site inconnu : c\'est souvent un cheval de Troie déguisé ! Utilise uniquement les mises à jour officielles.</div>';
  });

  document.querySelectorAll('#lock5-opts .opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#lock5-opts .opt-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      m5State.selectedOpt = btn.dataset.val;
    });
  });

  $('btn-check-lock-5').addEventListener('click', () => {
    if (!m5State.selectedOpt) {
      $('fb-lock-5').innerHTML = '<div class="feedback warn">Choisis une réponse.</div>';
      return;
    }
    if (m5State.selectedOpt === 'b') {
      $('fb-lock-5').innerHTML = '<div class="feedback ok">✅ Exact ! Les mises à jour comblent les failles de sécurité avant qu\'elles ne soient exploitées.</div>';
      markLockSolved(5, false);
    } else {
      $('fb-lock-5').innerHTML = '<div class="feedback err">❌ Non, relis le lien entre vulnérabilité logicielle et mise à jour de sécurité.</div>';
    }
  });

  /* ==================== MISSION 6 : ANTIVIRUS & PARE-FEU ==================== */
  const m6State = { fwReady: false, avUpdated: false, avReady: false, simPassed: false };

  function updateDefenseDiagram() {
    const fwOk = $('fw-rule-https').value === 'allow'
      && $('fw-rule-port').value === 'block'
      && $('fw-rule-out').value === 'block';
    const avOk = $('av-realtime').checked
      && m6State.avUpdated
      && $('av-action').value === 'quarantine';

    m6State.fwReady = fwOk;
    m6State.avReady = avOk;

    $('svg-fw-box').setAttribute('fill', fwOk ? '#14532d' : '#7f1d1d');
    $('svg-fw-box').setAttribute('stroke', fwOk ? '#4ade80' : '#f87171');
    $('svg-fw-txt').textContent = fwOk ? 'Actif & Filtré ✓' : 'Règles à corriger';
    $('svg-fw-txt').setAttribute('fill', fwOk ? '#bbf7d0' : '#fecaca');

    $('svg-av-box').setAttribute('fill', avOk ? '#14532d' : '#7f1d1d');
    $('svg-av-box').setAttribute('stroke', avOk ? '#4ade80' : '#f87171');
    $('svg-av-txt').textContent = avOk ? 'Actif & À jour ✓' : 'Incomplet';
    $('svg-av-txt').setAttribute('fill', avOk ? '#bbf7d0' : '#fecaca');

    $('svg-pc-txt').textContent = (fwOk && avOk) ? 'Boucliers prêts !' : 'Protection incomplète';
    $('svg-pc-txt').setAttribute('fill', (fwOk && avOk) ? '#4ade80' : '#fbbf24');

    $('chk-m6-1').classList.toggle('ok', fwOk);
    $('chk-m6-1').textContent = (fwOk ? '✅' : '⬜') + ' 1. Configurer les règles du Pare-feu';
    $('chk-m6-2').classList.toggle('ok', avOk);
    $('chk-m6-2').textContent = (avOk ? '✅' : '⬜') + ' 2. Activer et mettre à jour l\'Antivirus';
  }

  ['fw-rule-https', 'fw-rule-port', 'fw-rule-out', 'av-realtime', 'av-action'].forEach(id => {
    $(id).addEventListener('change', updateDefenseDiagram);
  });

  $('av-update-btn').addEventListener('click', () => {
    m6State.avUpdated = true;
    $('av-update-btn').textContent = '✔️ Base à jour';
    $('av-update-btn').classList.remove('btn-outline');
    $('av-update-btn').classList.add('btn-green');
    $('av-update-btn').disabled = true;
    updateDefenseDiagram();
  });

  $('btn-run-defense-sim').addEventListener('click', () => {
    updateDefenseDiagram();
    const logs = [];
    let okCount = 0;

    if ($('fw-rule-https').value === 'allow') {
      okCount++;
      logs.push('✅ <strong>Événement 1 (Site HTTPS du collège)</strong> : Autorisé par le Pare-feu.');
    } else {
      logs.push('❌ <strong>Événement 1 (Site HTTPS du collège)</strong> : Bloqué par erreur ! Il faut autoriser la navigation HTTPS.');
    }

    if ($('fw-rule-port').value === 'block') {
      okCount++;
      logs.push('✅ <strong>Événement 2 (Intrusion pirate sur le port 4444)</strong> : Bloquée net par le Pare-feu.');
    } else {
      logs.push('❌ <strong>Événement 2 (Intrusion pirate sur le port 4444)</strong> : Le pirate est entré ! Bloque les connexions entrantes inconnues.');
    }

    if ($('av-realtime').checked && m6State.avUpdated && $('av-action').value === 'quarantine') {
      okCount++;
      logs.push('✅ <strong>Événement 3 (Clé USB contenant un cheval de Troie)</strong> : Détecté par l\'Antivirus à jour et mis en quarantaine.');
    } else {
      logs.push('❌ <strong>Événement 3 (Clé USB infectée)</strong> : Malware non neutralisé ! Active l\'analyse temps réel, mets à jour la base et choisis la quarantaine.');
    }

    if ($('fw-rule-out').value === 'block') {
      okCount++;
      logs.push('✅ <strong>Événement 4 (Programme tentant d\'envoyer des données vers un serveur pirate)</strong> : Connexion sortante bloquée par le Pare-feu.');
    } else {
      logs.push('❌ <strong>Événement 4 (Fuite de données vers serveur pirate)</strong> : Non bloquée ! Bloque les envois suspects dans le Pare-feu.');
    }

    const cls = okCount === 4 ? 'ok' : 'warn';
    $('defense-sim-log').innerHTML = `<div class="feedback ${cls}"><strong>Résultat de la vague : ${okCount} / 4 événements maîtrisés</strong><br>${logs.join('<br>')}</div>`;

    if (okCount === 4) {
      m6State.simPassed = true;
      $('chk-m6-3').classList.add('ok');
      $('chk-m6-3').textContent = '✅ 3. Test de défense réussi (4 / 4)';
      if (!completedSteps.has(6)) {
        $('lock-box-6').classList.add('ready');
        $('lock-status-6').textContent = '🔓 Défi prêt !';
        $('lock-wait-6').classList.add('hidden');
        $('lock-content-6').classList.remove('hidden');
      }
    }
  });

  $('btn-check-lock-6').addEventListener('click', () => {
    const a1 = $('m6-sel-1').value;
    const a2 = $('m6-sel-2').value;
    const a3 = $('m6-sel-3').value;
    if (a1 === 'fw' && a2 === 'av' && a3 === 'fw') {
      $('fb-lock-6').innerHTML = '<div class="feedback ok">✅ Parfait ! Tu distingues clairement le rôle du Pare-feu (trafic réseau) et celui de l\'Antivirus (fichiers).</div>';
      markLockSolved(6, false);
    } else {
      $('fb-lock-6').innerHTML = '<div class="feedback err">❌ Vérifie bien : le Pare-feu filtre les connexions réseau, l\'Antivirus analyse les fichiers et clés USB.</div>';
    }
  });

  /* ==================== MISSION 7 : QUIZ FINAL & CODE BILAN ==================== */
  $('btn-start-quiz').addEventListener('click', startQuizAttempt);
  $('btn-retry-quiz').addEventListener('click', startQuizAttempt);

  function startQuizAttempt() {
    if (quizLocked) return;
    quizOrder = shuffleArray(QUIZ_BANK.map(q => q.id));
    quizIdx = 0;
    qScore = 0;
    fixedResults = new Array(TOTAL_QUESTIONS).fill(0);

    $('quiz-intro').classList.add('hidden');
    $('quiz-summary').classList.add('hidden');
    $('quiz-stage').classList.remove('hidden');
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const qObj = QUIZ_BANK[quizOrder[quizIdx]];
    $('quiz-q-counter').textContent = `Question ${quizIdx + 1} / ${TOTAL_QUESTIONS}`;
    $('quiz-theme-tag').textContent = qObj.theme;
    $('quiz-bar').style.width = ((quizIdx / TOTAL_QUESTIONS) * 100) + '%';
    $('quiz-question-text').textContent = qObj.q;
    $('quiz-explanation').innerHTML = '';
    $('btn-quiz-next').classList.add('hidden');

    const indexedOpts = qObj.opts.map((text, origIdx) => ({ text, isCorrect: origIdx === qObj.correct }));
    const shuffledOpts = shuffleArray(indexedOpts);
    const wrap = $('quiz-options');
    wrap.innerHTML = '';

    shuffledOpts.forEach(opt => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt-btn';
      b.textContent = opt.text;
      b.addEventListener('click', () => {
        wrap.querySelectorAll('button').forEach(x => x.disabled = true);
        if (opt.isCorrect) {
          b.classList.add('correct');
          qScore++;
          fixedResults[qObj.id] = 1;
          $('quiz-explanation').innerHTML = `<div class="feedback ok">✅ <strong>Bonne réponse !</strong> Pourquoi ? ${qObj.why}</div>`;
        } else {
          b.classList.add('wrong');
          fixedResults[qObj.id] = 0;
          wrap.querySelectorAll('button').forEach((x, xi) => {
            if (shuffledOpts[xi].isCorrect) x.classList.add('correct');
          });
          $('quiz-explanation').innerHTML = `<div class="feedback err">❌ <strong>Pas tout à fait.</strong> Pourquoi ? ${qObj.why}</div>`;
        }
        $('btn-quiz-next').textContent = (quizIdx === TOTAL_QUESTIONS - 1) ? 'Voir mon bilan 🏆' : 'Question suivante ➡️';
        $('btn-quiz-next').classList.remove('hidden');
      });
      wrap.appendChild(b);
    });
  }

  $('btn-quiz-next').addEventListener('click', () => {
    quizIdx++;
    if (quizIdx < TOTAL_QUESTIONS) {
      renderQuizQuestion();
    } else {
      showQuizSummary();
    }
  });

  function showQuizSummary() {
    $('quiz-stage').classList.add('hidden');
    $('quiz-summary').classList.remove('hidden');

    const pct = Math.round((qScore / TOTAL_QUESTIONS) * 100);
    const lvl = computeLevel(pct);
    $('bilan-score-text').textContent = `${qScore} / ${TOTAL_QUESTIONS} (${pct} %)`;
    const badge = $('bilan-level-badge');
    badge.textContent = lvl;
    badge.className = 'level-badge lvl-' + lvl;

    const forcedArr = Array.from(forcedLocks).sort((a, b) => a - b);
    $('bilan-forced-info').textContent = forcedArr.length
      ? `Cadenas forcés : ${forcedArr.map(n => 'C' + n).join(', ')}`
      : 'Aucun cadenas forcé — parcours 100 % autonome !';

    const okList = $('list-ok-notions');
    const koList = $('list-ko-notions');
    okList.innerHTML = '';
    koList.innerHTML = '';
    QUIZ_BANK.forEach(q => {
      const li = document.createElement('li');
      li.textContent = q.notion;
      if (fixedResults[q.id] === 1) okList.appendChild(li);
      else koList.appendChild(li);
    });
    if (!okList.children.length) okList.innerHTML = '<li>Aucune notion validée pour le moment.</li>';
    if (!koList.children.length) koList.innerHTML = '<li>Aucune — tout est maîtrisé ! 🎉</li>';

    if (qScore === TOTAL_QUESTIONS) {
      $('bilan-choice-box').classList.add('hidden');
      generateAndDisplayBilanCode();
    } else {
      $('bilan-choice-box').classList.remove('hidden');
      $('code-bilan-panel').classList.add('hidden');
    }
  }

  $('btn-confirm-bilan').addEventListener('click', async () => {
    if (quizLocked) return;
    const ok = await UI.confirm({
      title: 'Générer ton Code Bilan ?',
      message: 'Une fois généré, le quiz sera définitivement verrouillé.',
      confirmLabel: 'Générer le code'
    });
    if (!ok || quizLocked) return;
    $('bilan-choice-box').classList.add('hidden');
    generateAndDisplayBilanCode();
  });

  function generateAndDisplayBilanCode() {
    quizLocked = true;
    completedSteps.add(TOTAL_STEPS);
    renderStepper();

    const dureeMin = Math.min(99, Math.max(1, Math.round((Date.now() - (startTime || Date.now())) / 60000)));
    const bitsStr = fixedResults.join('');
    const code = buildBilanCode({
      missionId: MISSION_ID,
      idEleve: currentStudentId || 'TEST',
      score: qScore,
      nbQ: TOTAL_QUESTIONS,
      dureeMin: dureeMin,
      bitsStr: bitsStr,
      forcedSet: forcedLocks
    });
    lastBilanCode = code;

    $('code-bilan-value').textContent = code;
    $('code-bilan-panel').classList.remove('hidden');

    const taux = Math.round((qScore / TOTAL_QUESTIONS) * 100);
    const niveau = computeLevel(taux);
    const forcedArr = Array.from(forcedLocks).sort((a, b) => a - b);
    const ratees = QUIZ_BANK.filter(q => fixedResults[q.id] === 0).map(q => 'Q' + (q.id + 1) + ' (' + q.notion + ')').join(', ');

    sendSheetLog({
      type: 'code',
      missionId: MISSION_ID,
      titre: MISSION_TITLE,
      page: window.location.href,
      userAgent: navigator.userAgent,
      idEleve: currentStudentId || 'TEST',
      codeBilan: code,
      score: qScore,
      nbQ: TOTAL_QUESTIONS,
      taux: taux,
      niveau: niveau,
      dureeMin: dureeMin,
      cadenasForces: forcedArr.length ? forcedArr.map(n => 'C' + n).join(',') : 'Aucun',
      questionsRatees: ratees || 'Aucune'
    });
  }

  $('btn-copy-code').addEventListener('click', () => {
    if (!lastBilanCode) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastBilanCode).then(() => showToast('📋 Code Bilan copié !'));
    } else {
      const ta = document.createElement('textarea');
      ta.value = lastBilanCode;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('📋 Code Bilan copié !');
    }
  });

  $('btn-restart-all').addEventListener('click', () => {
    if (window.confirm('Recommencer toute la mission depuis le début ?')) {
      window.location.reload();
    }
  });

  /* ==================== MODE PROF DISCRET & DECODEUR DE CLASSE ==================== */
  const btnMpf = $('btn-mpf');

  ProfMode.bindAccess({
    badge: $('badge-classe'), trigger: btnMpf, input: $('prof-pw-input'), error: $('prof-pw-err'),
    modal: $('modal-prof-pw'), submit: $('btn-prof-login'), cancel: $('btn-prof-cancel'),
    expected: PROF_PASSWORD, isActive: () => profMode, triggerArmedClass: 'armed',
    hiddenModal: true, hiddenError: true, keepArmedWhenActive: true,
    onReopen: () => $('prof-panel').scrollIntoView({ behavior: 'smooth' }),
    onActivate: () => {
      profMode = true;
      $('prof-panel').classList.remove('hidden');
      btnMpf.disabled = false;
      btnMpf.classList.add('armed');
      renderStepper();
      showToast('🔓 Mode Prof activé.');
    }
  });

  $('prof-unlock-all').addEventListener('click', () => {
    if (!currentStudentId) {
      currentStudentId = 'PROF';
      startTime = Date.now();
      $('student-id-pill').textContent = 'ID : PROF';
      $('student-id-pill').classList.remove('hidden');
      $('global-progress-wrap').classList.remove('hidden');
      $('stepper-bar').classList.remove('hidden');
      $('start-gate').classList.add('hidden');
    }
    maxUnlockedStep = TOTAL_STEPS;
    for (let i = 1; i <= TOTAL_LOCKS; i++) {
      $('lock-wait-' + i).classList.add('hidden');
      $('lock-content-' + i).classList.remove('hidden');
      $('lock-box-' + i).classList.add('ready');
      $('lock-status-' + i).textContent = '🔓 Débloqué (Mode Prof)';
      $('next-m' + i).classList.remove('hidden');
    }
    goToMission(currentStep);
    showToast('🔓 Les 7 missions sont débloquées (Mode Prof).');
  });

  $('prof-reset-all').addEventListener('click', () => {
    if (window.confirm('Réinitialiser entièrement la page et le parcours ?')) {
      window.location.reload();
    }
  });

  $('prof-exit').addEventListener('click', () => {
    profMode = false;
    $('prof-panel').classList.add('hidden');
    btnMpf.disabled = true;
    btnMpf.classList.remove('armed');
    renderStepper();
    showToast(ProfMode.isDemo() || ProfMode.isLocalDebugSession()
      ? '🚪 Mode Prof quitté. Les journaux restent désactivés pour cette session.'
      : '🚪 Mode Prof quitté. Les logs Sheets sont de nouveau actifs.');
  });

  $('prof-test-sheets').addEventListener('click', (event) => {
    if (!ProfMode.canTestSheets(event.currentTarget)) return;
    const testCode = buildBilanCode({
      missionId: MISSION_ID,
      idEleve: 'TEST',
      score: TOTAL_QUESTIONS,
      nbQ: TOTAL_QUESTIONS,
      dureeMin: 8,
      bitsStr: '1'.repeat(TOTAL_QUESTIONS),
      forcedSet: new Set()
    });

    sendSheetLog({
      _forceTest: true,
      type: 'connexion',
      missionId: MISSION_ID,
      titre: MISSION_TITLE,
      page: window.location.href,
      userAgent: navigator.userAgent,
      idEleve: 'TEST',
      evenement: 'TEST'
    });

    sendSheetLog({
      _forceTest: true,
      type: 'code',
      missionId: MISSION_ID,
      titre: MISSION_TITLE,
      page: window.location.href,
      userAgent: navigator.userAgent,
      idEleve: 'TEST',
      codeBilan: testCode,
      score: TOTAL_QUESTIONS,
      nbQ: TOTAL_QUESTIONS,
      taux: 100,
      niveau: 'TBM',
      dureeMin: 8,
      cadenasForces: 'Aucun',
      questionsRatees: 'Aucune'
    });

    window.alert(
      '✅ Logs de test envoyés vers Google Sheets !\n\n' +
      '• Onglet web_connexion : ID TEST (evenement TEST)\n' +
      '• Onglet web_codes : ' + testCode + '\n\n' +
      'Vérifie les deux onglets de ton classeur Google Sheets.'
    );
  });

  /* ==================== DECODEUR DE CLASSE & EXPORT CSV ==================== */
  const CODE_REGEX = /(([3456][A-Z])-([A-Z0-9]{4})-(\d{2})-(\d{2})-(\d{2})-([0-9A-F]{4})-([0-9A-F]{2})-(\d{6})-([A-Z0-9]{4})-([A-Z0-9]{4}))/i;
  let lastDecodedRows = [];

  $('prof-sample-btn').addEventListener('click', () => {
    const dupSel = randomSel4();
    const c1 = buildBilanCode({ missionId: MISSION_ID, idEleve: 'DUPL', score: 12, nbQ: 12, dureeMin: 14, bitsStr: '111111111111', forcedSet: new Set() });
    const c2 = buildBilanCode({ missionId: MISSION_ID, idEleve: 'MARC', score: 9, nbQ: 12, dureeMin: 11, bitsStr: '111011011011', forcedSet: new Set([3]), sel4: dupSel });
    const c3 = buildBilanCode({ missionId: MISSION_ID, idEleve: 'BERN', score: 9, nbQ: 12, dureeMin: 1, bitsStr: '111011011011', forcedSet: new Set([3]), sel4: dupSel });
    const c4Valid = buildBilanCode({ missionId: MISSION_ID, idEleve: 'TAMP', score: 12, nbQ: 12, dureeMin: 6, bitsStr: '111111111111', forcedSet: new Set() });
    const c4Tampered = c4Valid.slice(0, -1) + (c4Valid.endsWith('A') ? 'C' : 'A');

    $('prof-decoder-input').value = [
      'DUPONT Léo : ' + c1,
      'MARTIN Chloé : ' + c2,
      'BERNARD Noé : ' + c3,
      'TAMPON Falsifié : ' + c4Tampered
    ].join('\n');
    decodeClassCodes();
  });

  $('prof-decode-btn').addEventListener('click', decodeClassCodes);

  function decodeClassCodes() {
    const rawLines = $('prof-decoder-input').value.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (!rawLines.length) {
      showToast('Colle au moins un Code Bilan à décoder.');
      return;
    }

    const selCounts = {};
    const parsed = rawLines.map((line) => {
      const m = line.match(CODE_REGEX);
      if (!m) return { line, matched: false };
      const full = m[1].toUpperCase();
      const label = line.replace(m[1], '').replace(/[:\-–—\s]+$/, '').trim() || m[3].toUpperCase();
      const mission = m[2].toUpperCase();
      const id = m[3].toUpperCase();
      const score = parseInt(m[4], 10);
      const nbQ = parseInt(m[5], 10);
      const duree = parseInt(m[6], 10);
      const rep4 = m[7].toUpperCase();
      const forc2 = m[8].toUpperCase();
      const jjhhmm = m[9];
      const sel4 = m[10].toUpperCase();
      const cle4 = m[11].toUpperCase();

      selCounts[sel4] = (selCounts[sel4] || 0) + 1;
      const core = [mission, id, m[4], m[5], m[6], rep4, forc2, jjhhmm, sel4].join('-');
      const sigOk = MissionCore.verifySignature(core, cle4);
      const bits = hex4ToBits(rep4, nbQ);
      const bitSum = bits.split('').filter(b => b === '1').length;
      const bitsConsistent = bitSum === score;
      const forcedList = hex2ToForcedList(forc2);
      const pct = nbQ > 0 ? Math.round((score / nbQ) * 100) : 0;
      const niveau = computeLevel(pct);

      const missed = [];
      for (let i = 0; i < nbQ; i++) {
        if (bits[i] === '0') {
          if (mission === MISSION_ID && QUIZ_BANK[i]) missed.push(`Q${i + 1} (${QUIZ_BANK[i].notion})`);
          else missed.push(`Q${i + 1}`);
        }
      }

      return {
        matched: true, line, full, label, mission, id, score, nbQ, pct, niveau, duree,
        bits, forcedList, jjhhmm, sel4, sigOk, bitsConsistent, missed
      };
    });

    const tbody = $('prof-table-body');
    tbody.innerHTML = '';
    lastDecodedRows = [];

    const notionTotals = new Array(TOTAL_QUESTIONS).fill(0);
    let validForThisMission = 0;

    parsed.forEach(r => {
      const tr = document.createElement('tr');
      if (!r.matched) {
        tr.innerHTML = `<td>${escapeHtml(r.line)}</td><td colspan="8" class="tag-bad">Format de code non reconnu (41 car. attendus)</td>`;
        tbody.appendChild(tr);
        return;
      }

      const flags = [];
      let isValid = true;
      if (!r.sigOk) { flags.push('SIGNATURE INVALIDE'); isValid = false; }
      if (!r.bitsConsistent) { flags.push('SCORE INCOHÉRENT'); isValid = false; }
      if (selCounts[r.sel4] > 1) flags.push('COPIE DÉTECTÉE');
      if (r.duree <= 1) flags.push('DURÉE ≤ 1 MIN');

      const statusHtml = !isValid
        ? `<span class="tag-bad">❌ ${flags.join(' • ')}</span>`
        : (flags.length ? `<span class="tag-warn">⚠️ ${flags.join(' • ')}</span>` : '<span class="tag-ok">✅ Valide</span>');

      if (isValid && r.mission === MISSION_ID && r.nbQ === TOTAL_QUESTIONS) {
        validForThisMission++;
        for (let i = 0; i < TOTAL_QUESTIONS; i++) {
          if (r.bits[i] === '1') notionTotals[i]++;
        }
      }

      const forcedTxt = r.forcedList.length ? r.forcedList.map(n => 'C' + n).join(', ') : 'Aucun';
      const missedTxt = r.missed.length ? r.missed.join(', ') : 'Aucune';

      tr.innerHTML = `
        <td><strong>${escapeHtml(r.label)}</strong></td>
        <td>${r.mission}</td>
        <td><code>${r.id}</code></td>
        <td><strong>${r.score}/${r.nbQ}</strong> (${r.pct}%)</td>
        <td><strong>${r.niveau}</strong></td>
        <td>${r.duree} min</td>
        <td>${forcedTxt}</td>
        <td>${escapeHtml(missedTxt)}</td>
        <td>${statusHtml}</td>
      `;
      tbody.appendChild(tr);

      lastDecodedRows.push({
        eleve: r.label,
        mission: r.mission,
        id: r.id,
        score: r.score,
        nbQ: r.nbQ,
        taux: r.pct + '%',
        niveau: r.niveau,
        duree: r.duree,
        cadenasForces: forcedTxt,
        aRevoir: missedTxt,
        controle: flags.length ? flags.join(' | ') : 'Valide',
        code: r.full
      });
    });

    const chartWrap = $('prof-chart-bars');
    chartWrap.innerHTML = '';
    if (validForThisMission > 0) {
      QUIZ_BANK.forEach((q, idx) => {
        const rate = Math.round((notionTotals[idx] / validForThisMission) * 100);
        const row = document.createElement('div');
        row.className = 'chart-bar-row';
        row.innerHTML = `
          <div><strong>Q${idx + 1}</strong> — ${escapeHtml(q.notion)}</div>
          <div class="chart-track"><div class="chart-fill" style="width:${rate}%;"></div></div>
          <div style="text-align:right;font-weight:800;">${rate}%</div>
        `;
        chartWrap.appendChild(row);
      });
    } else {
      chartWrap.innerHTML = '<div style="font-size:0.85rem;color:var(--muted);">Aucun code valide pour la mission 5E dans cette liste.</div>';
    }

    $('prof-decode-output').classList.remove('hidden');
    $('prof-export-csv').classList.toggle('hidden', lastDecodedRows.length === 0);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  $('prof-export-csv').addEventListener('click', () => {
    if (!lastDecodedRows.length) return;
    const headers = ['Eleve', 'Mission', 'ID', 'Score', 'NbQuestions', 'Taux', 'Niveau', 'DureeMin', 'CadenasForces', 'NotionsARevoir', 'Controle', 'CodeBilan'];
    const csvLines = [headers.join(';')];
    lastDecodedRows.forEach(r => {
      const vals = [r.eleve, r.mission, r.id, r.score, r.nbQ, r.taux, r.niveau, r.duree, r.cadenasForces, r.aRevoir, r.controle, r.code];
      csvLines.push(vals.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(';'));
    });
    const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'bilan_classe_5E_cybersecurite.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
  });

  ProfMode.bind({
    unlockSelector: '#prof-unlock-all',
    isActive: () => profMode,
    unlock: () => {
      profMode = true;
      $('prof-unlock-all').click();
      for (let number = 1; number <= TOTAL_LOCKS; number++) markLockSolved(number, true);
    },
    quiz: () => {
      quizLocked = false;
      goToMission(TOTAL_STEPS);
      startQuizAttempt();
      showQuizSummary();
    },
    resume: (duration) => { if (currentStudentId) startTime += duration; }
  });

})();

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
