/* =====================================================================
       CONSTANTES MISSION, CODE BILAN & GOOGLE SHEETS
       ===================================================================== */
    const MISSION_ID = '5D';
    const MISSION_TITLE = 'Mission 5D : Sauvegarde et sécurité des données (« Mission Anti-Catastrophe »)';
    const TOTAL_STEPS = 6;
    const SAFE_ALPHA = '23456789ACDEFHJKMNPRTVWXY'; // 25 caractères sans ambiguïté
    const CODE_REGEX = /(([3456][A-Z])-([A-Z0-9]{4})-(\d{2})-(\d{2})-(\d{2})-([0-9A-F]{4})-([0-9A-F]{2})-(\d{6})-([A-Z0-9]{4})-([A-Z0-9]{4}))/i;

    const LOG_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbwm-XjvASA3tqWjXWfFTK1WFuIf4EEeB1AqVQA9QC1OjGLNwjMxm1OdEWkDR2Gi5uE/exec';
    const LOG_SKIP_PROF_MODE = true;

    const stepLabels = [
      '1. PC / USB / ENT',
      '2. Copier / Déplacer',
      '3. Les 5 Risques',
      '4. Double Sauvegarde',
      '5. Simulateur',
      '6. Quiz Final'
    ];

    let isLoggedIn = false;
    let currentStudentId = '';
    let startTime = null;
    let currentStep = 1;
    let unlockedUpTo = 1;
    let profMode = false;
    let profArmedTimer = null;

    const completedSteps = new Set();
    const forcedLocks = new Set();
    const lockSolved = { 1: false, 2: false, 3: false, 4: false, 5: false };

    let finalCodeLocked = false;
    let lastGeneratedCode = '';
    let lastDecodedRows = [];

    /* =====================================================================
       JOURNALISATION GOOGLE SHEETS (APPS SCRIPT)
       ===================================================================== */
    function sendSheetLog(payload) {
      if (!LOG_WEBAPP_URL) return false;
      const forceTest = Boolean(payload && payload._forceTest);
      if (LOG_SKIP_PROF_MODE && profMode && !forceTest) return false;
      try {
        fetch(LOG_WEBAPP_URL, {
          method: 'POST',
          mode: 'no-cors',
          keepalive: true,
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        }).catch(() => {});
        return true;
      } catch (e) {
        return false;
      }
    }

    function logConnexion(idEleve, evenement, extra) {
      sendSheetLog(Object.assign({
        type: 'connexion',
        missionId: MISSION_ID,
        titre: MISSION_TITLE,
        page: window.location.href || document.title,
        userAgent: navigator.userAgent || '',
        idEleve: idEleve,
        evenement: evenement || 'DEMARRAGE'
      }, extra || {}));
    }

    function logCodeBilan(data, extra) {
      sendSheetLog(Object.assign({
        type: 'code',
        missionId: MISSION_ID,
        titre: MISSION_TITLE,
        page: window.location.href || document.title,
        userAgent: navigator.userAgent || '',
        idEleve: data.idEleve,
        codeBilan: data.codeBilan,
        score: data.score,
        nbQ: data.nbQ,
        taux: data.taux,
        niveau: data.niveau,
        dureeMin: data.dureeMin,
        cadenasForces: data.cadenasForces,
        questionsRatees: data.questionsRatees
      }, extra || {}));
    }

    /* =====================================================================
       1. STEPPER & PROGRESSION GLOBALE
       ===================================================================== */
    const stepperBar = document.getElementById('stepper-bar');
    const lockToast = document.getElementById('lock-toast');
    let toastTimer = null;

    function showLockToast(customMsg) {
      lockToast.textContent = customMsg || '🔒 Termine la mission précédente pour débloquer cette étape !';
      lockToast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => lockToast.classList.remove('show'), 2800);
    }

    function renderStepper() {
      const doneCount = completedSteps.size;
      const pct = Math.round((doneCount / TOTAL_STEPS) * 100);
      document.getElementById('global-prog-text').textContent = `${pct} % (${doneCount} / ${TOTAL_STEPS} missions)`;
      document.getElementById('global-prog-fill').style.width = `${pct}%`;

      stepperBar.innerHTML = stepLabels.map((label, idx) => {
        const num = idx + 1;
        const isDone = completedSteps.has(num);
        const isCurrent = isLoggedIn && currentStep === num;
        const isLocked = !profMode && (!isLoggedIn || num > unlockedUpTo);

        let cls = 'step-pill';
        let icon = '🔒';
        if (isDone) {
          cls += ' done';
          icon = '✅';
        } else if (isLocked) {
          cls += ' locked';
          icon = '🔒';
        } else {
          cls += ' accessible';
          icon = '🔓';
        }
        if (isCurrent) cls += ' current';

        return `
          <button type="button" class="${cls}" onclick="trySelectStep(${num})" aria-label="Étape ${num} : ${label}">
            <span class="step-status">${icon}</span>
            <span>${label}</span>
          </button>
        `;
      }).join('');
    }

    window.trySelectStep = function(num) {
      if (!isLoggedIn && !profMode) {
        showLockToast("🔐 Saisis d'abord ton identifiant de 4 caractères pour commencer !");
        document.getElementById('login-id-input').focus();
        return;
      }
      if (!profMode && num > unlockedUpTo) {
        showLockToast('🔒 Termine la mission précédente pour débloquer cette étape !');
        return;
      }
      goToMission(num);
    };

    window.goToMission = function(num) {
      if (num > unlockedUpTo) unlockedUpTo = num;
      currentStep = num;
      document.querySelectorAll('.mission-panel').forEach(p => p.classList.remove('active'));
      document.getElementById(`mission-${num}`).classList.add('active');
      renderStepper();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    /* =====================================================================
       2. ÉCRAN D'IDENTIFICATION OBLIGATOIRE (#start-gate)
       ===================================================================== */
    const loginInput = document.getElementById('login-id-input');
    const loginCounter = document.getElementById('login-counter');
    const loginError = document.getElementById('login-error');
    const btnStartMission = document.getElementById('btn-start-mission');

    function normalizeStudentIdRaw(raw) {
      return String(raw || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase();
    }

    function validateLoginInput() {
      const normalized = normalizeStudentIdRaw(loginInput.value);
      if (loginInput.value !== normalized) {
        loginInput.value = normalized;
      }
      const len = normalized.length;
      const hasInvalidChars = /[^A-Z0-9]/.test(normalized);

      if (hasInvalidChars) {
        loginInput.classList.add('invalid');
        loginInput.classList.remove('valid');
        loginCounter.textContent = `${len} / 4 caractères`;
        loginCounter.classList.remove('ok');
        loginError.textContent = '⚠️ Format invalide : utilise uniquement des lettres majuscules (A–Z) et des chiffres (0–9), sans espace.';
        loginError.classList.add('show');
        btnStartMission.disabled = true;
        return false;
      }

      loginError.classList.remove('show');
      if (len === 4) {
        loginInput.classList.remove('invalid');
        loginInput.classList.add('valid');
        loginCounter.textContent = '4 / 4 caractères ✅';
        loginCounter.classList.add('ok');
        btnStartMission.disabled = false;
        return true;
      } else {
        loginInput.classList.remove('invalid', 'valid');
        loginCounter.textContent = `${len} / 4 caractères`;
        loginCounter.classList.remove('ok');
        btnStartMission.disabled = true;
        return false;
      }
    }

    loginInput.addEventListener('input', validateLoginInput);
    loginInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && validateLoginInput()) {
        launchMissionWithId();
      }
    });

    function launchMissionWithId() {
      if (!validateLoginInput()) return;
      currentStudentId = loginInput.value.trim();
      isLoggedIn = true;
      startTime = Date.now();

      // Log 1 : connexion vers Google Sheets (onglet web_connexion)
      logConnexion(currentStudentId, 'DEMARRAGE');

      document.getElementById('header-id-pill').textContent = `👤 ID : ${currentStudentId}`;
      document.getElementById('session-status-group').classList.add('visible');

      document.getElementById('start-gate').style.display = 'none';
      document.getElementById('missions-workspace').classList.add('active');
      goToMission(1);
      openObjectivesModal();
    }

    btnStartMission.addEventListener('click', launchMissionWithId);

    /* =====================================================================
       3. FENÊTRE MODALE « CE QUE JE VAIS APPRENDRE »
       ===================================================================== */
    const objectivesModal = document.getElementById('objectives-modal');

    window.openObjectivesModal = function() {
      objectivesModal.classList.add('open');
    };

    function closeObjectivesModal() {
      objectivesModal.classList.remove('open');
    }

    document.getElementById('btn-close-objectives').addEventListener('click', closeObjectivesModal);
    objectivesModal.addEventListener('click', (e) => {
      if (e.target === objectivesModal) closeObjectivesModal();
    });

    /* =====================================================================
       4. DÉFIS CADENAS & OPTION DE FORÇAGE (MISSIONS 1 À 5)
       ===================================================================== */
    const lockChallenges = {
      1: {
        options: [
          "Oui, automatiquement grâce au Wi-Fi du collège dès que je rentre chez moi",
          "Non : il est enregistré uniquement sur le disque local du PC n°8, pas sur l'ENT ni sur une clé USB !",
          "Oui, à condition d'utiliser le même logiciel à la maison"
        ],
        answer: 1,
        hint: "Indice : Le dossier « Documents » ou le « Bureau » local reste enfermé dans l'ordinateur sur lequel tu as travaillé.",
        okMsg: "Exact ! Sans copie sur l'ENT ou sur une clé USB, ton travail reste bloqué sur le PC n°8 du collège. Cadenas 1 ouvert !"
      },
      2: {
        options: [
          "Oui, car le fichier est maintenant sur une clé USB et donc protégé",
          "Non ! « Couper / Coller » déplace le fichier : il n'existe plus sur le PC, il n'y a donc qu'un seul exemplaire !",
          "Oui, car Couper/Coller crée toujours 3 copies cachées automatiquement"
        ],
        answer: 1,
        hint: "Indice : Relis le résultat du bouton « Déplacer » : que devient l'original sur le PC après un Couper/Coller ?",
        okMsg: "Bravo ! Déplacer ne fait PAS de sauvegarde : il faut COPIER vers un autre support pour obtenir 2 exemplaires. Cadenas 2 ouvert !"
      },
      3: {
        options: [
          "Rien du tout, une clé USB est totalement immunisée contre tous les virus",
          "Le rançongiciel peut aussi chiffrer ou bloquer les fichiers de la clé USB tant qu'elle est branchée au PC !",
          "La clé USB répare automatiquement l'ordinateur infecté"
        ],
        answer: 1,
        hint: "Indice : Un virus lancé sur un ordinateur peut accéder à tous les supports actuellement branchés dessus !",
        okMsg: "Bien vu ! Un virus peut aussi contaminer une clé USB branchée en permanence. Cadenas 3 ouvert !"
      },
      4: {
        options: [
          "Créer une copie du dossier dans un second dossier nommé « Sauvegarde » sur le même disque dur de l'ordinateur",
          "Conserver le dossier sur l'ordinateur ET en copier régulièrement une sauvegarde sur un second support indépendant (ENT/Cloud ou clé USB/disque externe)",
          "Déplacer (couper-coller) le dossier du Bureau vers le dossier « Documents » puis renommer le fichier"
        ],
        answer: 1,
        hint: "Indice : Si le disque dur interne tombe en panne, tout ce qui se trouve sur cet ordinateur est perdu en même temps !",
        okMsg: "Parfait ! Seule la double sauvegarde sur 2 supports indépendants protège vraiment d'une panne matérielle. Cadenas 4 ouvert !"
      },
      5: {
        options: [
          "PC + Dossier « Copie_Secours » sur le même PC uniquement",
          "Clé USB uniquement, rangée au fond de la trousse",
          "PC + ENT / Cloud (et éventuellement Clé USB en plus), car l'ENT reste isolé d'une panne du PC, d'une perte de clé et d'un virus local"
        ],
        answer: 2,
        hint: "Indice : Quel support du simulateur reste intact même si le PC tombe en panne ET si un virus chiffre le PC et la clé USB branchée ?",
        okMsg: "Champion Anti-Catastrophe ! Associer un support local et l'ENT/Cloud (support distant indépendant) permet de survivre aux 4 incidents. Cadenas 5 ouvert !"
      }
    };

    function renderLockChallenge(mNum) {
      const cfg = lockChallenges[mNum];
      const container = document.getElementById(`lock-opts-${mNum}`);
      container.innerHTML = cfg.options.map((opt, idx) => `
        <button type="button" class="lock-opt-btn" onclick="checkLock(${mNum}, ${idx}, this)">${opt}</button>
      `).join('');
    }

    function completeMissionStep(mNum, wasForced) {
      lockSolved[mNum] = true;
      const box = document.getElementById(`lock-box-${mNum}`);
      const chk = document.getElementById(`m${mNum}-chk-lock`);
      const forceZone = document.getElementById(`force-zone-${mNum}`);

      if (wasForced) {
        forcedLocks.add(mNum);
        box.classList.remove('unlocked');
        box.classList.add('forced-state');
        chk.classList.remove('ok');
        chk.classList.add('forced');
        chk.textContent = `⚠️ Défi Cadenas ${mNum} forcé`;
      } else {
        box.classList.remove('unlocked', 'forced-state');
        box.classList.add('solved');
        chk.classList.remove('forced');
        chk.classList.add('ok');
        chk.textContent = `✅ Défi Cadenas ${mNum} réussi`;
      }

      if (forceZone) forceZone.style.display = 'none';
      document.querySelectorAll(`#lock-opts-${mNum} .lock-opt-btn`).forEach(b => b.disabled = true);
      document.getElementById(`btn-next-${mNum}`).classList.add('show');

      completedSteps.add(mNum);
      if (unlockedUpTo < mNum + 1) unlockedUpTo = mNum + 1;
      renderStepper();
    }

    window.checkLock = function(mNum, idx, btnEl) {
      if (lockSolved[mNum]) return;
      const cfg = lockChallenges[mNum];
      const fb = document.getElementById(`lock-fb-${mNum}`);

      if (idx === cfg.answer) {
        btnEl.classList.add('correct');
        fb.className = 'lock-feedback show ok';
        fb.textContent = '🔓 ' + cfg.okMsg;
        completeMissionStep(mNum, false);
      } else {
        btnEl.classList.add('wrong');
        fb.className = 'lock-feedback show ko';
        fb.textContent = '❌ Pas tout à fait ! ' + cfg.hint;
      }
    };

    window.toggleForceConfirm = function(mNum, show) {
      const bar = document.getElementById(`force-confirm-${mNum}`);
      if (show) bar.classList.add('show');
      else bar.classList.remove('show');
    };

    window.confirmForceLock = function(mNum) {
      if (lockSolved[mNum]) return;
      const fb = document.getElementById(`lock-fb-${mNum}`);
      fb.className = 'lock-feedback show ko';
      fb.textContent = `⚠️ Cadenas ${mNum} débloqué par forçage. Cette action est enregistrée dans ton Code Bilan.`;
      completeMissionStep(mNum, true);
    };

    /* =====================================================================
       MISSION 1 : OÙ EST MON FICHIER ? (4 CARTES + 3 ENQUÊTES)
       ===================================================================== */
    const m1Places = [
      {
        id: 'pc_local', cls: 'c-blue', title: '💻 PC local (Disque C:)',
        svg: `<svg width="46" height="42" viewBox="0 0 56 48"><rect x="6" y="6" width="44" height="28" rx="4" fill="#2563eb"/><rect x="10" y="10" width="36" height="20" fill="#dbeafe"/><rect x="2" y="36" width="52" height="6" rx="3" fill="#1e3a8a"/></svg>`,
        where: 'Dans le disque dur/SSD de CET ordinateur précis.',
        plus: 'Rapide, fonctionne sans Internet.',
        minus: 'Inaccessible depuis un autre PC ; tout disparaît si le PC tombe en panne.'
      },
      {
        id: 'usb', cls: 'c-emerald', title: '🔌 Clé USB (Amovible)',
        svg: `<svg width="46" height="42" viewBox="0 0 56 48"><rect x="6" y="16" width="14" height="16" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><rect x="20" y="12" width="30" height="24" rx="5" fill="#059669"/><circle cx="42" cy="24" r="3" fill="#a7f3d0"/></svg>`,
        where: 'Dans la puce flash de la clé que tu transportes.',
        plus: 'Tient dans la trousse, fonctionne sans Internet au collège.',
        minus: 'Très facile à oublier, perdre dans la cour, casser ou passer à la machine !'
      },
      {
        id: 'ent', cls: 'c-indigo', title: '☁️ ENT / Cloud',
        svg: `<svg width="46" height="42" viewBox="0 0 56 48"><path d="M14 38 H44 A9 9 0 0 0 45 20 A12 12 0 0 0 22 16 A9 9 0 0 0 14 38 Z" fill="#4f46e5"/><circle cx="29" cy="27" r="4" fill="#e0e7ff"/></svg>`,
        where: 'Sur des serveurs distants sécurisés via ton compte personnel.',
        plus: 'Accessible au collège ET à la maison, protégé contre une panne de ton PC.',
        minus: 'Nécessite Internet et un mot de passe solide (ne jamais le prêter !).'
      },
      {
        id: 'temp', cls: 'c-amber', title: '📥 Bureau / Téléchargements',
        svg: `<svg width="46" height="42" viewBox="0 0 56 48"><rect x="8" y="8" width="40" height="32" rx="5" fill="#d97706"/><path d="M28 15 V29 M21 23 L28 30 L35 23" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`,
        where: 'Un dossier local du PC (souvent nettoyé sur les PC partagés du collège !).',
        plus: 'Pratique temporairement le temps d’une séance.',
        minus: 'Faux ami ! Ce n’est pas rangé sur l’ENT : tu risques de ne plus rien retrouver.'
      }
    ];

    const m1Cases = [
      {
        id: 1,
        title: 'Enquête 1 : Le mystère du PC de la salle 104',
        desc: 'En cours, Léo clique sur « Enregistrer » et laisse le dossier par défaut « Téléchargements » sur le PC de la salle 104. Le soir, il ouvre son PC à la maison et ne trouve rien.',
        opts: [
          { id: 'a', txt: 'Son fichier a été piraté pendant le trajet' },
          { id: 'b', txt: 'Le fichier est resté en local sur le PC de la salle 104, il n’a pas été mis sur l’ENT ni sur clé USB' },
          { id: 'c', txt: 'Il faut redémarrer la box Internet pour voir le Bureau du collège' }
        ],
        ans: 'b',
        ok: 'Exact ! « Téléchargements » est un dossier local du PC de la salle 104, invisible depuis la maison.',
        ko: 'Réfléchis : où se trouve le dossier « Téléchargements » quand on ne choisit pas l’ENT ni la clé USB ?'
      },
      {
        id: 2,
        title: 'Enquête 2 : La clé USB oubliée sur le bureau',
        desc: 'Inès a préparé son diaporama sur son PC à la maison ET l’a déposé dans son espace ENT. Le matin au collège, elle réalise qu’elle a oublié sa clé USB chez elle. Peut-elle présenter son exposé en classe (avec Internet) ?',
        opts: [
          { id: 'a', txt: 'Oui ! Elle se connecte à son ENT depuis le PC du collège et récupère son diaporama' },
          { id: 'b', txt: 'Non, sans clé USB il est impossible d’ouvrir un fichier de l’ENT' },
          { id: 'c', txt: 'Non, l’ENT efface les fichiers si la clé USB n’est pas branchée' }
        ],
        ans: 'a',
        ok: 'Bravo ! Grâce à sa copie sur l’ENT, son fichier est accessible depuis n’importe quel PC connecté à Internet.',
        ko: 'Regarde où Inès a déposé une copie de son fichier avant de partir au collège !'
      },
      {
        id: 3,
        title: 'Enquête 3 : La coupure Internet en salle de techno',
        desc: 'Aujourd’hui, Internet est en panne au collège. Tom avait mis son exposé uniquement sur son ENT, sans aucune copie sur clé USB. Peut-il ouvrir son travail pendant l’heure de cours ?',
        opts: [
          { id: 'a', txt: 'Oui, l’ENT fonctionne sans Internet grâce au Bluetooth' },
          { id: 'b', txt: 'Non : sans connexion Internet, impossible d’accéder aux serveurs de l’ENT ! Une copie sur clé USB l’aurait dépanné' },
          { id: 'c', txt: 'Oui, en ouvrant simplement la Corbeille du PC' }
        ],
        ans: 'b',
        ok: 'Bien vu ! Le Cloud/ENT exige Internet : avoir en plus une copie sur clé USB est très utile hors connexion.',
        ko: 'De quoi a-t-on absolument besoin pour accéder à un fichier stocké en ligne sur l’ENT ?'
      }
    ];

    const m1PlacesVisited = new Set();
    const m1CasesSolved = new Set();
    const m1CasesPicked = {};

    function checkM1Unlock() {
      const chkP = document.getElementById('m1-chk-places');
      chkP.textContent = `${m1PlacesVisited.size === 4 ? '✅' : '☐'} ${m1PlacesVisited.size} / 4 lieux explorés`;
      if (m1PlacesVisited.size === 4) chkP.classList.add('ok');

      const chkC = document.getElementById('m1-chk-cases');
      chkC.textContent = `${m1CasesSolved.size === 3 ? '✅' : '☐'} ${m1CasesSolved.size} / 3 enquêtes résolues`;
      if (m1CasesSolved.size === 3) chkC.classList.add('ok');

      if (m1PlacesVisited.size === 4 && m1CasesSolved.size === 3 && !lockSolved[1]) {
        document.getElementById('lock-box-1').classList.add('unlocked');
      }
    }

    function renderMission1() {
      document.getElementById('m1-places-grid').innerHTML = m1Places.map(p => `
        <button type="button" class="reveal-card ${p.cls} ${m1PlacesVisited.has(p.id) ? 'revealed' : ''}" onclick="revealM1Place('${p.id}')">
          <div class="title-pill">${p.title}</div>
          <span class="closed-hint">👆 Clique pour découvrir</span>
          <div class="revealed-content">
            <div style="align-self:center; margin:2px 0;">${p.svg}</div>
            <div style="font-size:0.84rem;"><strong>📍 Où :</strong> ${p.where}</div>
            <div style="font-size:0.84rem; color:#065f46;"><strong>✅ Atout :</strong> ${p.plus}</div>
            <div style="font-size:0.84rem; color:#991b1b;"><strong>⚠️ Limite :</strong> ${p.minus}</div>
          </div>
        </button>
      `).join('');

      document.getElementById('m1-cases-list').innerHTML = m1Cases.map(c => {
        const ok = m1CasesSolved.has(c.id);
        const picked = m1CasesPicked[c.id];
        const border = ok ? '#10b981' : (picked ? '#f59e0b' : '#cbd5e1');
        const bg = ok ? '#f0fdf4' : '#ffffff';
        const btns = c.opts.map(o => {
          let st = '';
          if (ok && o.id === c.ans) st = 'background:#d1fae5; border-color:#059669; color:#065f46;';
          else if (!ok && picked === o.id) st = 'background:#fee2e2; border-color:#dc2626; color:#991b1b;';
          return `<button type="button" class="choice-btn" style="text-align:left; ${st}" ${ok ? 'disabled' : ''} onclick="pickM1Case(${c.id}, '${o.id}')">${o.txt}</button>`;
        }).join('');

        let fb = '';
        if (ok) fb = `<div style="margin-top:8px; padding:8px 12px; border-radius:8px; background:#d1fae5; color:#065f46; font-size:0.86rem; font-weight:700;">✅ ${c.ok}</div>`;
        else if (picked) fb = `<div style="margin-top:8px; padding:8px 12px; border-radius:8px; background:#fef3c7; color:#92400e; font-size:0.86rem; font-weight:700;">❌ ${c.ko}</div>`;

        return `
          <div style="background:${bg}; border:2px solid ${border}; border-radius:12px; padding:14px;">
            <strong style="display:block; font-size:0.96rem; margin-bottom:4px;">${c.title}</strong>
            <p style="font-size:0.9rem; color:#334155; margin-bottom:10px;">${c.desc}</p>
            <div style="display:grid; gap:7px;">${btns}</div>
            ${fb}
          </div>
        `;
      }).join('');

      checkM1Unlock();
    }

    window.revealM1Place = function(id) {
      m1PlacesVisited.add(id);
      renderMission1();
    };

    window.pickM1Case = function(caseId, optId) {
      if (m1CasesSolved.has(caseId)) return;
      m1CasesPicked[caseId] = optId;
      const item = m1Cases.find(x => x.id === caseId);
      if (optId === item.ans) m1CasesSolved.add(caseId);
      renderMission1();
    };

    /* =====================================================================
       MISSION 2 : SIMULATEUR COPIER / DÉPLACER / SAUVEGARDER
       ===================================================================== */
    let m2State = { pcMain: true, pcCopy: false, usb: false, ent: false, mode: 'init' };
    const m2Tested = { move: false, copy_local: false, backup: false };

    function renderMission2() {
      const zones = [
        { key: 'pcMain', icon: '💻', name: 'PC (Dossier Travail)', sub: 'Disque dur interne', trap: false, safe: false },
        { key: 'pcCopy', icon: '📂', name: 'Même PC (Dossier Copie)', sub: 'Même disque dur !', trap: true, safe: false },
        { key: 'usb', icon: '🔌', name: 'Clé USB personnelle', sub: 'Support indépendant #2', trap: false, safe: true },
        { key: 'ent', icon: '☁️', name: 'ENT / Cloud du collège', sub: 'Support distant #3', trap: false, safe: true }
      ];

      document.getElementById('m2-zones-grid').innerHTML = zones.map(z => {
        const has = m2State[z.key];
        let cls = 'ops-zone';
        if (has) {
          if (z.trap) cls += ' trap-zone';
          else if (z.safe && m2State.pcMain) cls += ' safe-zone';
          else cls += ' has-file';
        }
        return `
          <div class="${cls}">
            <div>
              <div class="ops-zone-title"><span>${z.icon} ${z.name}</span><span>${has ? '✅' : '⚪'}</span></div>
              <small style="color:#64748b; font-weight:600;">${z.sub}</small>
            </div>
            ${has
              ? '<div class="ops-file-chip">📄 Expose_5e.pptx</div>'
              : '<div class="ops-file-empty">Vide (aucun fichier)</div>'}
          </div>
        `;
      }).join('');

      const cMove = document.getElementById('m2-chk-move');
      const cCopy = document.getElementById('m2-chk-copy');
      const cBack = document.getElementById('m2-chk-backup');

      if (m2Tested.move) {
        cMove.classList.add('ok'); cMove.textContent = '✅ Action « Déplacer » testée';
        document.getElementById('btn-op-move').classList.add('tested');
      }
      if (m2Tested.copy_local) {
        cCopy.classList.add('ok'); cCopy.textContent = '✅ Action « Copier (même PC) » testée';
        document.getElementById('btn-op-copy-local').classList.add('tested');
      }
      if (m2Tested.backup) {
        cBack.classList.add('ok'); cBack.textContent = '✅ Action « Sauvegarder (autre support) » testée';
        document.getElementById('btn-op-backup').classList.add('tested');
      }

      if (m2Tested.move && m2Tested.copy_local && m2Tested.backup && !lockSolved[2]) {
        document.getElementById('lock-box-2').classList.add('unlocked');
      }
    }

    window.runFileOp = function(op) {
      const status = document.getElementById('m2-ops-status');
      if (op === 'move') {
        m2State = { pcMain: false, pcCopy: false, usb: true, ent: false, mode: 'move' };
        m2Tested.move = true;
        status.style.borderColor = '#ef4444';
        status.style.background = '#fef2f2';
        status.innerHTML = '✂️ <strong>DÉPLACER (Couper / Coller) :</strong> Le fichier a quitté le PC pour aller sur la Clé USB. <strong>Résultat : 1 seul exemplaire !</strong> Ce n’est PAS une sauvegarde : si tu perds la clé dans la cour, ton exposé disparaît pour toujours.';
      } else if (op === 'copy_local') {
        m2State = { pcMain: true, pcCopy: true, usb: false, ent: false, mode: 'copy_local' };
        m2Tested.copy_local = true;
        status.style.borderColor = '#f59e0b';
        status.style.background = '#fffbeb';
        status.innerHTML = '📋 <strong>COPIER SUR LE MÊME PC :</strong> Il y a bien 2 exemplaires, MAIS ils sont sur le <strong>même disque dur</strong> ! Si le PC tombe en panne ou est volé, les 2 fichiers sont perdus en même temps. <strong>Fausse sécurité !</strong>';
      } else if (op === 'backup') {
        m2State = { pcMain: true, pcCopy: false, usb: true, ent: true, mode: 'backup' };
        m2Tested.backup = true;
        status.style.borderColor = '#10b981';
        status.style.background = '#ecfdf5';
        status.innerHTML = '🛡️ <strong>SAUVEGARDER (Double support) :</strong> L’original reste sur le PC ET une copie existe sur un support indépendant (Clé USB et/ou ENT). <strong>Bravo : c’est une vraie sauvegarde !</strong> Si un support tombe en panne, l’autre te sauve.';
      }
      renderMission2();
    };

    /* =====================================================================
       MISSION 3 : LES 5 RISQUES DE PERTE + DIAGNOSTIC (4 INCIDENTS)
       ===================================================================== */
    const m3Risks = [
      {
        id: 'panne', cls: 'c-orange', title: '🔧 Panne matérielle',
        svg: `<svg width="44" height="40" viewBox="0 0 56 48"><rect x="8" y="8" width="40" height="32" rx="5" fill="#ea580c"/><path d="M22 18 L34 30 M34 18 L22 30" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`,
        ex: 'Disque dur HS, SSD grillé, PC qui ne s’allume plus, clé USB illisible.',
        parade: 'Copie sur un 2e support indépendant (ENT / autre support).'
      },
      {
        id: 'perte', cls: 'c-amber', title: '🎒 Perte ou Vol',
        svg: `<svg width="44" height="40" viewBox="0 0 56 48"><circle cx="28" cy="24" r="18" fill="#d97706"/><text x="28" y="32" text-anchor="middle" fill="#fff" font-size="24" font-weight="900" font-family="sans-serif">?</text></svg>`,
        ex: 'Clé USB perdue dans la cour ou oubliée en salle info, sac volé.',
        parade: 'Ne jamais laisser son unique exemplaire sur une clé USB ; garder une copie ailleurs (ENT / maison).'
      },
      {
        id: 'suppr', cls: 'c-blue', title: '🗑️ Suppression accidentelle',
        svg: `<svg width="44" height="40" viewBox="0 0 56 48"><rect x="16" y="14" width="24" height="26" rx="3" fill="#2563eb"/><rect x="12" y="9" width="32" height="5" rx="2" fill="#1e3a8a"/><line x1="23" y1="20" x2="23" y2="34" stroke="#fff" stroke-width="2.5"/><line x1="33" y1="20" x2="33" y2="34" stroke="#fff" stroke-width="2.5"/></svg>`,
        ex: 'Dossier effacé par erreur, corbeille vidée, fichier écrasé par un document vide.',
        parade: 'Vérifier la Corbeille immédiatement, et disposer d’une copie sur un autre support.'
      },
      {
        id: 'virus', cls: 'c-red', title: '🦠 Virus / Rançongiciel',
        svg: `<svg width="44" height="40" viewBox="0 0 56 48"><circle cx="28" cy="24" r="12" fill="#dc2626"/><path d="M28 6 V12 M28 36 V42 M10 24 H16 M40 24 H46 M15 11 L19 15 M37 33 L41 37 M41 11 L37 15 M19 33 L15 37" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round"/><circle cx="24" cy="22" r="2.2" fill="#fff"/><circle cx="32" cy="22" r="2.2" fill="#fff"/></svg>`,
        ex: 'Pièce jointe piégée ou jeu piraté qui chiffre tous les fichiers du PC (et de la clé branchée !).',
        parade: 'Antivirus à jour, prudence sur les téléchargements, et sauvegarde déconnectée / sur l’ENT.'
      },
      {
        id: 'mdp', cls: 'c-indigo', title: '🔓 Piratage / Mot de passe',
        svg: `<svg width="44" height="40" viewBox="0 0 56 48"><rect x="14" y="20" width="28" height="20" rx="4" fill="#4f46e5"/><path d="M20 20 V14 A8 8 0 0 1 36 14" stroke="#4f46e5" stroke-width="3.5" fill="none"/><circle cx="28" cy="30" r="3" fill="#fff"/></svg>`,
        ex: 'Mot de passe trop simple ou prêté à un camarade qui modifie/supprime les fichiers sur l’ENT.',
        parade: 'Mot de passe long, secret et personnel ; toujours se déconnecter en fin de cours !'
      }
    ];

    const m3DiagChoices = [
      { id: 'panne', label: '🔧 Panne matérielle' },
      { id: 'perte', label: '🎒 Perte ou Vol' },
      { id: 'suppr', label: '🗑️ Suppression accidentelle' },
      { id: 'virus', label: '🦠 Virus / Rançongiciel' }
    ];

    const m3DiagCases = [
      {
        id: 1,
        text: '« Mon PC portable a fait un écran bleu et le réparateur dit que le disque dur est complètement mort. »',
        ans: 'panne',
        ok: 'Exact ! C’est une panne matérielle : même un PC neuf peut tomber en panne brutalement.',
        ko: 'Ici, c’est un composant physique (le disque dur) qui cesse de fonctionner.'
      },
      {
        id: 2,
        text: '« En voulant faire du tri dans mon dossier Techno, j’ai appuyé sur Suppr et j’ai vidé la Corbeille trop vite ! »',
        ans: 'suppr',
        ok: 'Bien vu ! L’erreur humaine (suppression accidentelle) est l’une des causes les plus fréquentes au collège.',
        ko: 'C’est une mauvaise manipulation de l’utilisateur lui-même !'
      },
      {
        id: 3,
        text: '« J’ai téléchargé un faux mod gratuit pour un jeu vidéo : maintenant tous mes fichiers se terminent par .LOCKED et on me demande de payer ! »',
        ans: 'virus',
        ok: 'Exact ! C’est un rançongiciel (ransomware), un type de virus très dangereux.',
        ko: 'Un programme malveillant a bloqué les fichiers après un téléchargement douteux.'
      },
      {
        id: 4,
        text: '« J’ai fait tomber ma clé USB en courant dans la cour de récréation, impossible de la retrouver. »',
        ans: 'perte',
        ok: 'Oui ! Une clé USB est minuscule : la perte ou l’oubli arrive très souvent au collège.',
        ko: 'La clé USB a physiquement disparu dans la cour !'
      }
    ];

    const m3RisksVisited = new Set();
    const m3DiagSolved = new Set();
    const m3DiagPicked = {};

    function checkM3Unlock() {
      const chkR = document.getElementById('m3-chk-risks');
      chkR.textContent = `${m3RisksVisited.size === 5 ? '✅' : '☐'} ${m3RisksVisited.size} / 5 risques explorés`;
      if (m3RisksVisited.size === 5) chkR.classList.add('ok');

      const chkD = document.getElementById('m3-chk-diag');
      chkD.textContent = `${m3DiagSolved.size === 4 ? '✅' : '☐'} ${m3DiagSolved.size} / 4 incidents identifiés`;
      if (m3DiagSolved.size === 4) chkD.classList.add('ok');

      if (m3RisksVisited.size === 5 && m3DiagSolved.size === 4 && !lockSolved[3]) {
        document.getElementById('lock-box-3').classList.add('unlocked');
      }
    }

    function renderMission3() {
      document.getElementById('m3-risks-grid').innerHTML = m3Risks.map(r => `
        <button type="button" class="reveal-card ${r.cls} ${m3RisksVisited.has(r.id) ? 'revealed' : ''}" onclick="revealM3Risk('${r.id}')">
          <div class="title-pill">${r.title}</div>
          <span class="closed-hint">👆 Clique pour analyser</span>
          <div class="revealed-content">
            <div style="align-self:center; margin:2px 0;">${r.svg}</div>
            <div style="font-size:0.84rem;"><strong>💥 Exemple :</strong> ${r.ex}</div>
            <div style="font-size:0.84rem; color:#065f46;"><strong>🛡️ Parade :</strong> ${r.parade}</div>
          </div>
        </button>
      `).join('');

      document.getElementById('m3-diag-list').innerHTML = m3DiagCases.map(c => {
        const ok = m3DiagSolved.has(c.id);
        const picked = m3DiagPicked[c.id];
        const border = ok ? '#10b981' : (picked ? '#f59e0b' : '#cbd5e1');
        const bg = ok ? '#f0fdf4' : '#ffffff';
        const btns = m3DiagChoices.map(ch => {
          let st = '';
          if (ok && ch.id === c.ans) st = 'background:#d1fae5; border-color:#059669; color:#065f46;';
          else if (!ok && picked === ch.id) st = 'background:#fee2e2; border-color:#dc2626; color:#991b1b;';
          return `<button type="button" class="choice-btn" style="${st}" ${ok ? 'disabled' : ''} onclick="pickM3Diag(${c.id}, '${ch.id}')">${ch.label}</button>`;
        }).join('');

        let fb = '';
        if (ok) fb = `<div style="margin-top:8px; padding:7px 11px; border-radius:8px; background:#d1fae5; color:#065f46; font-size:0.85rem; font-weight:700;">✅ ${c.ok}</div>`;
        else if (picked) fb = `<div style="margin-top:8px; padding:7px 11px; border-radius:8px; background:#fef3c7; color:#92400e; font-size:0.85rem; font-weight:700;">❌ ${c.ko}</div>`;

        return `
          <div style="background:${bg}; border:2px solid ${border}; border-radius:12px; padding:13px;">
            <p style="font-size:0.92rem; font-weight:700; color:#1e293b; margin-bottom:9px;">Incident ${c.id} : ${c.text}</p>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">${btns}</div>
            ${fb}
          </div>
        `;
      }).join('');

      checkM3Unlock();
    }

    window.revealM3Risk = function(id) {
      m3RisksVisited.add(id);
      renderMission3();
    };

    window.pickM3Diag = function(id, choice) {
      if (m3DiagSolved.has(id)) return;
      m3DiagPicked[id] = choice;
      const item = m3DiagCases.find(x => x.id === id);
      if (choice === item.ans) m3DiagSolved.add(id);
      renderMission3();
    };

    /* =====================================================================
       MISSION 4 : AUDIT DES STRATÉGIES (DOUBLE SAUVEGARDE)
       ===================================================================== */
    const m4AuditCases = [
      {
        id: 1,
        title: 'Stratégie de Mathis',
        desc: '« J’ai enregistré mon dossier sur le Bureau de mon PC, et par sécurité j’en ai fait une copie dans le dossier Mes Documents du MÊME PC. »',
        ans: 'risk',
        ok: 'Bien vu ! C’est une FAUSSE sécurité : si le disque dur du PC tombe en panne, les 2 dossiers disparaissent ensemble.',
        ko: 'Attention ! Combien de supports physiques indépendants Mathis utilise-t-il vraiment ? Un seul : son PC !'
      },
      {
        id: 2,
        title: 'Stratégie de Chloé',
        desc: '« Je travaille sur mon ordinateur à la maison et chaque soir je dépose la dernière version de mon dossier sur mon espace ENT du collège. »',
        ans: 'safe',
        ok: 'Excellent ! 2 exemplaires à jour sur 2 supports indépendants (PC maison + serveur ENT) situés dans 2 lieux différents.',
        ko: 'Regarde bien : Chloé a 2 copies à jour sur 2 supports totalement différents (son PC + l’ENT).'
      },
      {
        id: 3,
        title: 'Stratégie de Yanis',
        desc: '« J’ai coupé-collé (déplacé) tout mon exposé sur ma clé USB pour l’apporter au collège. Comme ça, mon PC reste bien rangé ! »',
        ans: 'risk',
        ok: 'Exact ! En déplaçant son fichier, Yanis n’a plus qu’1 seul exemplaire. S’il perd sa clé USB, tout est perdu !',
        ko: 'Si Yanis a déplacé (coupé-collé) son fichier, combien d’exemplaires lui reste-t-il si la clé USB est perdue ?'
      },
      {
        id: 4,
        title: 'Stratégie de Sarah',
        desc: '« J’ai gardé mon exposé sur mon PC à la maison et j’en ai copié une version sur ma clé USB que je range dans ma trousse. »',
        ans: 'safe',
        ok: 'Bravo ! C’est la règle de la double sauvegarde : 2 supports différents (PC + clé USB). Si la clé est perdue au collège, l’original reste sur le PC à la maison !',
        ko: 'Vérifie la règle simple : Sarah a bien 2 exemplaires sur 2 supports indépendants (son PC à la maison + sa clé USB).'
      },
      {
        id: 5,
        title: 'Stratégie de Noah',
        desc: '« J’ai bien une copie sur l’ENT… mais elle date d’il y a 3 semaines, avant que je fasse les 8 dernières diapositives sur mon PC ! »',
        ans: 'risk',
        ok: 'Très juste ! Une sauvegarde jamais mise à jour ne protège pas le travail récent : il faut actualiser sa sauvegarde après chaque grosse séance.',
        ko: 'Si le PC de Noah tombe en panne ce soir, que deviennent les 8 dernières diapositives jamais copiées sur l’ENT ?'
      }
    ];

    const m4Solved = new Set();
    const m4Picked = {};

    function checkM4Unlock() {
      const chk = document.getElementById('m4-chk-audit');
      chk.textContent = `${m4Solved.size === 5 ? '✅' : '☐'} ${m4Solved.size} / 5 stratégies évaluées`;
      if (m4Solved.size === 5) {
        chk.classList.add('ok');
        if (!lockSolved[4]) {
          document.getElementById('lock-box-4').classList.add('unlocked');
        }
      }
    }

    function renderMission4() {
      document.getElementById('m4-audit-list').innerHTML = m4AuditCases.map(c => {
        const ok = m4Solved.has(c.id);
        const picked = m4Picked[c.id];
        const border = ok ? '#10b981' : (picked ? '#f59e0b' : '#cbd5e1');
        const bg = ok ? '#f0fdf4' : '#f8fafc';

        const safeStyle = (ok && c.ans === 'safe') ? 'background:#d1fae5; border-color:#059669; color:#065f46;' : (!ok && picked === 'safe' ? 'background:#fee2e2; border-color:#dc2626; color:#991b1b;' : '');
        const riskStyle = (ok && c.ans === 'risk') ? 'background:#d1fae5; border-color:#059669; color:#065f46;' : (!ok && picked === 'risk' ? 'background:#fee2e2; border-color:#dc2626; color:#991b1b;' : '');

        let fb = '';
        if (ok) fb = `<div style="margin-top:8px; padding:8px 12px; border-radius:8px; background:#d1fae5; color:#065f46; font-size:0.87rem; font-weight:700;">✅ ${c.ok}</div>`;
        else if (picked) fb = `<div style="margin-top:8px; padding:8px 12px; border-radius:8px; background:#fef3c7; color:#92400e; font-size:0.87rem; font-weight:700;">❌ ${c.ko}</div>`;

        return `
          <div style="background:${bg}; border:2px solid ${border}; border-radius:14px; padding:14px 16px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:5px;">
              <strong style="font-size:1rem;">👤 ${c.title}</strong>
              <span style="font-size:0.82rem; font-weight:800; color:${ok ? '#059669' : '#64748b'};">${ok ? '✅ Évaluée' : 'À auditer'}</span>
            </div>
            <p style="font-size:0.92rem; color:#334155; margin-bottom:10px;">${c.desc}</p>
            <div style="display:flex; flex-wrap:wrap; gap:10px;">
              <button type="button" class="choice-btn" style="${safeStyle}" ${ok ? 'disabled' : ''} onclick="pickM4Audit(${c.id}, 'safe')">🛡️ Vraie Double Sauvegarde</button>
              <button type="button" class="choice-btn" style="${riskStyle}" ${ok ? 'disabled' : ''} onclick="pickM4Audit(${c.id}, 'risk')">⚠️ Risqué / Fausse sécurité</button>
            </div>
            ${fb}
          </div>
        `;
      }).join('');
      checkM4Unlock();
    }

    window.pickM4Audit = function(id, val) {
      if (m4Solved.has(id)) return;
      m4Picked[id] = val;
      const item = m4AuditCases.find(x => x.id === id);
      if (val === item.ans) m4Solved.add(id);
      renderMission4();
    };

    /* =====================================================================
       MISSION 5 : SIMULATEUR D'INCIDENTS « ANTI-CATASTROPHE »
       ===================================================================== */
    const simSupports = [
      { id: 'pc', icon: '💻', name: 'PC (Dossier Travail)', sub: 'Disque dur interne du PC', indepGroup: 'pc' },
      { id: 'pc_dup', icon: '📂', name: 'Même PC (Dossier Copie)', sub: '2e dossier sur le MÊME disque', indepGroup: 'pc' },
      { id: 'usb', icon: '🔌', name: 'Clé USB (dans la trousse)', sub: 'Support amovible indépendant', indepGroup: 'usb' },
      { id: 'ent', icon: '☁️', name: 'ENT / Cloud du collège', sub: 'Serveur distant (avec mot de passe)', indepGroup: 'ent' }
    ];

    const simIncidents = [
      {
        id: 'usb_lost',
        icon: '🎒',
        title: 'Clé USB perdue dans la cour',
        desc: 'Ta clé USB tombe de ta trousse pendant la récréation.',
        hits: ['usb'],
        lossMsg: 'Ta clé USB a disparu dans la cour… et tu n’avais aucune autre copie ailleurs ! Tu dois refaire tout ton exposé ce soir.',
        saveMsg: 'Ouf ! Ta clé USB est perdue, mais tu récupères immédiatement ton exposé intact depuis : '
      },
      {
        id: 'pc_crash',
        icon: '💥',
        title: 'PC qui tombe en panne (Disque HS)',
        desc: 'Le disque dur du PC grille brutalement (TOUT le PC est inaccessible).',
        hits: ['pc', 'pc_dup'],
        lossMsg: 'Le disque dur du PC est HS : le dossier Travail ET le dossier Copie sur le même PC sont détruits en même temps ! Tout est perdu.',
        saveMsg: 'Le PC est en panne, mais grâce à un support indépendant, tu récupères ton exposé sur : '
      },
      {
        id: 'acc_del',
        icon: '🗑️',
        title: 'Dossier supprimé par erreur',
        desc: 'Tu effaces le dossier Travail sur le PC et tu vides la Corbeille.',
        hits: ['pc'],
        lossMsg: 'Ton unique dossier sur le PC a été supprimé et la corbeille vidée… Impossible de le récupérer !',
        saveMsg: 'L’erreur est réparée ! Même si le dossier Travail du PC est effacé, il te reste une copie sur : '
      },
      {
        id: 'virus_pc',
        icon: '🦠',
        title: 'Virus / Rançongiciel (PC + USB branchée)',
        desc: 'Un virus chiffre tout ton PC ainsi que la clé USB branchée dessus !',
        hits: ['pc', 'pc_dup', 'usb'],
        lossMsg: 'Le rançongiciel a bloqué tout le PC ET la clé USB restée branchée ! Sans copie isolée/distante, ton exposé est pris en otage.',
        saveMsg: 'Incroyable défense ! Le PC et la clé USB ont été touchés, mais ta copie sur un support distant isolé est intacte sur : '
      }
    ];

    const simSelected = new Set(['pc']);
    let simActiveIncidentId = null;
    let simObservedFailure = false;
    let simSurvivedForCurrentStrategy = new Set();
    let simBestSurvived = 0;

    function getIndepCount() {
      const groups = new Set();
      simSelected.forEach(id => {
        const s = simSupports.find(x => x.id === id);
        if (s) groups.add(s.indepGroup);
      });
      return groups.size;
    }

    function checkM5Unlock() {
      const chkFail = document.getElementById('m5-chk-fail');
      if (simObservedFailure) {
        chkFail.classList.add('ok');
        chkFail.textContent = '✅ 1 catastrophe observée (stratégie fragile)';
      }

      const chkSurv = document.getElementById('m5-chk-survive');
      chkSurv.textContent = `${simBestSurvived === 4 ? '✅' : '☐'} ${simBestSurvived} / 4 incidents survécus avec ta stratégie blindée`;
      if (simBestSurvived === 4) chkSurv.classList.add('ok');

      if (simObservedFailure && simBestSurvived === 4 && !lockSolved[5]) {
        document.getElementById('lock-box-5').classList.add('unlocked');
      }
    }

    function renderMission5() {
      const activeInc = simActiveIncidentId ? simIncidents.find(i => i.id === simActiveIncidentId) : null;

      document.getElementById('sim-strategy-grid').innerHTML = simSupports.map(s => {
        const isSel = simSelected.has(s.id);
        let cls = 'sim-support-card';
        let badge = isSel ? '✅ Exposé présent' : '⬜ Non utilisé';

        if (isSel) cls += ' selected';
        if (activeInc && isSel) {
          if (activeInc.hits.includes(s.id)) {
            cls += ' destroyed';
            badge = '💥 DÉTRUIT / PERDU';
          } else {
            cls += ' survived';
            badge = '🛡️ INTACT !';
          }
        }

        return `
          <button type="button" class="${cls}" onclick="toggleSimSupport('${s.id}')">
            <span class="sim-support-badge">${badge}</span>
            <strong style="font-size:0.96rem; margin-top:4px;">${s.icon} ${s.name}</strong>
            <span style="font-size:0.83rem; color:#475569; font-weight:600;">${s.sub}</span>
          </button>
        `;
      }).join('');

      const copiesCount = simSelected.size;
      const indepCount = getIndepCount();
      document.getElementById('sim-summary-copies').textContent = `📦 Exemplaires actifs : ${copiesCount}`;
      document.getElementById('sim-summary-indep').textContent = `🛡️ Supports indépendants : ${indepCount}`;

      let advice = '⚠️ Aucun fichier enregistré !';
      if (copiesCount === 0) advice = '🚨 Aucun exemplaire actif !';
      else if (indepCount === 1 && copiesCount >= 2) advice = '⚠️ Fausse double sauvegarde (1 seul support physique !)';
      else if (indepCount === 1) advice = '⚠️ Stratégie fragile (1 seul support)';
      else if (simSelected.has('ent') && indepCount >= 2) advice = '🏆 Double sauvegarde blindée (local + distant) !';
      else advice = '👍 Double sauvegarde locale (2 supports)';
      document.getElementById('sim-summary-advice').textContent = advice;

      document.getElementById('sim-incidents-grid').innerHTML = simIncidents.map(inc => {
        const isAct = simActiveIncidentId === inc.id;
        const isSurv = simSurvivedForCurrentStrategy.has(inc.id);
        const cls = `sim-incident-btn ${isAct ? 'active-inc' : ''} ${isSurv ? 'inc-survived' : ''}`;
        return `
          <button type="button" class="${cls}" onclick="triggerSimIncident('${inc.id}')">
            <span>${inc.icon} ${inc.title} ${isSurv ? '✅' : ''}</span>
            <small style="font-weight:600; opacity:0.88;">${inc.desc}</small>
          </button>
        `;
      }).join('');

      document.getElementById('sim-current-score').textContent =
        `Résistance de la stratégie actuelle : ${simSurvivedForCurrentStrategy.size} / 4 incidents survécus`;

      checkM5Unlock();
    }

    window.toggleSimSupport = function(id) {
      if (simSelected.has(id)) simSelected.delete(id);
      else simSelected.add(id);

      simActiveIncidentId = null;
      simSurvivedForCurrentStrategy = new Set();
      const vbox = document.getElementById('sim-verdict-box');
      vbox.className = 'sim-verdict-box';
      vbox.innerHTML = '🔧 Stratégie modifiée ! Déclenche maintenant les incidents ci-dessus pour tester si ton exposé résiste.';
      renderMission5();
    };

    window.resetIncidentHighlight = function() {
      simActiveIncidentId = null;
      const vbox = document.getElementById('sim-verdict-box');
      vbox.className = 'sim-verdict-box';
      vbox.innerHTML = '👆 Clique sur un incident ci-dessus pour tester ta stratégie actuelle !';
      renderMission5();
    };

    window.triggerSimIncident = function(incId) {
      const inc = simIncidents.find(x => x.id === incId);
      simActiveIncidentId = incId;

      const vbox = document.getElementById('sim-verdict-box');

      if (simSelected.size === 0) {
        simObservedFailure = true;
        vbox.className = 'sim-verdict-box verdict-ko';
        vbox.innerHTML = '💀 <strong>CATASTROPHE :</strong> Tu n’avais enregistré ton exposé sur AUCUN support ! Active au moins un emplacement ci-dessus.';
        renderMission5();
        return;
      }

      const survivors = Array.from(simSelected).filter(sId => !inc.hits.includes(sId));
      const survivorNames = survivors.map(sId => {
        const s = simSupports.find(x => x.id === sId);
        return `${s.icon} ${s.name}`;
      });

      if (survivors.length > 0) {
        simSurvivedForCurrentStrategy.add(incId);
        if (simSurvivedForCurrentStrategy.size > simBestSurvived) {
          simBestSurvived = simSurvivedForCurrentStrategy.size;
        }
        vbox.className = 'sim-verdict-box verdict-ok';
        vbox.innerHTML = `
          <div style="font-size:1.08rem; font-weight:900; margin-bottom:4px;">🎉 EXPOSÉ RÉCUPÉRÉ ! (${inc.icon} ${inc.title})</div>
          <div style="font-weight:700;">${inc.saveMsg}<strong>${survivorNames.join(' et ')}</strong>.</div>
        `;
      } else {
        simObservedFailure = true;
        vbox.className = 'sim-verdict-box verdict-ko';
        vbox.innerHTML = `
          <div style="font-size:1.08rem; font-weight:900; margin-bottom:4px;">💀 CATASTROPHE : TU AS TOUT PERDU ! (${inc.icon} ${inc.title})</div>
          <div style="font-weight:700;">${inc.lossMsg}</div>
          <div style="margin-top:6px; font-size:0.88rem;">💡 <em>Conseil : ajoute un support indépendant (par exemple l’ENT / Cloud) et relance les tests !</em></div>
        `;
      }

      renderMission5();
    };

    /* =====================================================================
       5 & 6. ÉTAPE 6 : QUIZ FINAL (10 QUESTIONS ALÉATOIRES) & CODE BILAN
       ===================================================================== */
    const questionBank = [
      {
        id: 0,
        topic: 'PC local vs ENT',
        q: "Tu enregistres ton exposé uniquement sur le Bureau d'un ordinateur du collège. Pourras-tu l'ouvrir le soir sur ton ordinateur à la maison ?",
        opts: [
          "Non, car il est enregistré uniquement en local sur le disque dur de cet ordinateur du collège",
          "Oui, tout ce qui est sur le Bureau du collège apparaît automatiquement à la maison",
          "Oui, mais seulement si l'ordinateur du collège reste allumé toute la nuit"
        ],
        ans: 0,
        why: "Le Bureau et les dossiers locaux appartiennent uniquement à l'ordinateur utilisé. Pour retrouver son travail chez soi, il faut le copier sur l'ENT ou sur une clé USB."
      },
      {
        id: 1,
        topic: 'Copier vs Déplacer',
        q: "Quelle est la différence entre COPIER et DÉPLACER (Couper-Coller) un fichier vers une clé USB ?",
        opts: [
          "Déplacer crée un double et laisse l'original sur le PC, alors que Copier l'efface",
          "Copier laisse l'original sur le PC (2 exemplaires), alors que Déplacer enlève l'original du PC (1 seul exemplaire)",
          "Il n'y a aucune différence entre Copier et Déplacer"
        ],
        ans: 1,
        why: "Déplacer (Couper-Coller) retire le fichier de son emplacement d'origine : il ne reste donc qu'un seul exemplaire !"
      },
      {
        id: 2,
        topic: "Définition d'une sauvegarde",
        q: "Que signifie réellement « sauvegarder » un dossier important ?",
        opts: [
          "Le renommer en ajoutant le mot « IMPORTANT » à la fin",
          "En créer une copie de sécurité sur un deuxième support différent et indépendant",
          "Le placer dans la Corbeille pour le cacher des autres élèves"
        ],
        ans: 1,
        why: "Une vraie sauvegarde consiste à dupliquer le fichier sur un autre support indépendant (clé USB, disque externe ou ENT/Cloud)."
      },
      {
        id: 3,
        topic: 'Piège du même disque dur',
        q: "Copier son exposé dans un deuxième dossier appelé « Sauvegarde » sur le MÊME ordinateur protège-t-il contre une panne du disque dur ?",
        opts: [
          "Oui, car le dossier s'appelle « Sauvegarde »",
          "Non : si le disque dur tombe en panne, les deux dossiers disparaissent en même temps",
          "Oui, à condition de changer la couleur de l'icône du dossier"
        ],
        ans: 1,
        why: "Deux copies sur le même disque dur physique restent sur un seul support : une panne matérielle détruit tout d'un coup."
      },
      {
        id: 4,
        topic: "Risque : perte d'une clé USB",
        q: "Un élève stocke son exposé UNIQUEMENT sur sa clé USB et la perd dans la cour. Peut-il récupérer son travail ?",
        opts: [
          "Oui, en cliquant sur Ctrl+Z sur l'ordinateur de la classe",
          "Non, car sans deuxième exemplaire sur un autre support, son travail est définitivement perdu",
          "Oui, l'ENT enregistre automatiquement le contenu de toutes les clés USB"
        ],
        ans: 1,
        why: "Une clé USB est facile à perdre ou oublier : elle ne doit jamais être l'unique exemplaire d'un travail important."
      },
      {
        id: 5,
        topic: 'Risque : suppression accidentelle',
        q: "Si tu supprimes un fichier par erreur sur un PC et que tu vides la Corbeille, qu'est-ce qui te permet de le retrouver facilement ?",
        opts: [
          "Une copie de sauvegarde enregistrée sur un autre support (ENT ou clé USB)",
          "Éteindre et rallumer l'écran de l'ordinateur",
          "Augmenter le volume sonore du PC"
        ],
        ans: 0,
        why: "Une fois la Corbeille vidée, seule une copie de sauvegarde sur un autre support permet de récupérer sereinement son document."
      },
      {
        id: 6,
        topic: 'Risque : virus / rançongiciel',
        q: "Pourquoi laisser sa clé USB de sauvegarde branchée en permanence sur son ordinateur est-il risqué en cas de rançongiciel (virus) ?",
        opts: [
          "Parce que le virus peut aussi chiffrer ou détruire les fichiers présents sur la clé USB branchée",
          "Parce que la clé USB fait ralentir la connexion Wi-Fi du collège",
          "Ce n'est pas risqué : les virus ne touchent jamais les clés USB"
        ],
        ans: 0,
        why: "Un rançongiciel chiffre les fichiers du PC ET de tous les supports externes connectés à ce moment-là."
      },
      {
        id: 7,
        topic: 'Règle de la Double Sauvegarde',
        q: "Quelle est la règle simple de la « double sauvegarde » à retenir au collège ?",
        opts: [
          "Enregistrer son fichier deux fois en cliquant deux fois sur Enregistrer",
          "Conserver au moins 2 exemplaires à jour sur 2 supports différents et indépendants",
          "Imprimer toutes ses diapositives en double exemplaire noir et blanc"
        ],
        ans: 1,
        why: "La double sauvegarde repose sur au moins 2 copies à jour sur 2 supports indépendants (ex. PC + ENT, ou PC + Clé USB)."
      },
      {
        id: 8,
        topic: 'Protection panne matérielle',
        q: "Quelle stratégie protège VRAIMENT un dossier important contre une panne matérielle de ton ordinateur ?",
        opts: [
          "Conserver le dossier sur le PC ET en copier régulièrement une sauvegarde sur l'ENT ou sur un support externe indépendant",
          "Déplacer le dossier du Bureau vers le dossier Téléchargements",
          "Créer un raccourci du dossier sur le Bureau"
        ],
        ans: 0,
        why: "Un raccourci ou un autre dossier local dépend toujours du même disque dur ; seul un second support indépendant survit à la panne."
      },
      {
        id: 9,
        topic: 'Mise à jour & sécurité ENT',
        q: "Tu utilises l'ENT comme deuxième support de sauvegarde. Quel duo de bonnes pratiques dois-tu respecter ?",
        opts: [
          "Donner ton mot de passe à toute la classe et ne sauvegarder qu'une fois par trimestre",
          "Mettre à jour ta copie sur l'ENT après chaque séance et garder un mot de passe solide et secret",
          "Laisser ta session ENT ouverte sur le PC du collège pour gagner du temps la semaine suivante"
        ],
        ans: 1,
        why: "Une sauvegarde doit être tenue à jour régulièrement, et ton compte ENT doit rester protégé par un mot de passe secret (avec déconnexion en fin de cours)."
      }
    ];

    const TOTAL_QUESTIONS = questionBank.length; // 10 (max 16)

    let activeQuizQuestions = [];
    let qIdx = 0;
    let qScore = 0;
    let qLock = false;
    let fixedResults = new Array(TOTAL_QUESTIONS).fill(0);

    function shuffleArray(arr) {
  return MissionCore.shuffle(arr);
}

    function getNiveauCode(score, nbQ) {
      const ratio = nbQ > 0 ? score / nbQ : 0;
      if (ratio >= 0.85) return 'TBM';
      if (ratio >= 0.60) return 'MS';
      if (ratio >= 0.35) return 'MF';
      return 'MI';
    }

    function initQuizSession() {
      if (finalCodeLocked) return;
      qIdx = 0;
      qScore = 0;
      qLock = false;
      fixedResults = new Array(TOTAL_QUESTIONS).fill(0);
      completedSteps.delete(6);
      renderStepper();

      activeQuizQuestions = shuffleArray(questionBank).map(item => {
        const mappedOpts = item.opts.map((text, idx) => ({ text, isCorrect: idx === item.ans }));
        return {
          id: item.id,
          topic: item.topic,
          q: item.q,
          why: item.why,
          shuffledOpts: shuffleArray(mappedOpts)
        };
      });

      document.getElementById('quiz-bilan').classList.remove('show');
      document.getElementById('quiz-active-area').style.display = 'block';
      renderFinalQ();
    }

    function renderFinalQ() {
      qLock = false;
      const item = activeQuizQuestions[qIdx];
      document.getElementById('q-prog-label').textContent = `Question ${qIdx + 1} / ${TOTAL_QUESTIONS}`;
      document.getElementById('q-score-live').textContent = `Score : ${qScore} / ${TOTAL_QUESTIONS}`;
      document.getElementById('q-prog-fill').style.width = `${((qIdx + 1) / TOTAL_QUESTIONS) * 100}%`;
      document.getElementById('q-text').textContent = `${qIdx + 1}. ${item.q}`;
      document.getElementById('q-feedback').className = 'quiz-feedback';
      document.getElementById('q-next-btn').style.display = 'none';

      document.getElementById('q-options').innerHTML = item.shuffledOpts.map((o, i) => `
        <button type="button" class="quiz-opt-btn" onclick="answerFinalQ(${i})">
          <strong>${String.fromCharCode(65 + i)}.</strong> <span>${o.text}</span>
        </button>
      `).join('');
    }

    window.answerFinalQ = function(chosenIdx) {
      if (qLock) return;
      qLock = true;
      const item = activeQuizQuestions[qIdx];
      const chosenOpt = item.shuffledOpts[chosenIdx];
      const ok = chosenOpt.isCorrect;

      if (ok) qScore++;
      fixedResults[item.id] = ok ? 1 : 0;

      document.getElementById('q-score-live').textContent = `Score : ${qScore} / ${TOTAL_QUESTIONS}`;
      document.querySelectorAll('#q-options .quiz-opt-btn').forEach((b, i) => {
        b.disabled = true;
        if (item.shuffledOpts[i].isCorrect) b.classList.add('correct');
        else if (i === chosenIdx && !ok) b.classList.add('wrong');
      });

      const fb = document.getElementById('q-feedback');
      fb.className = `quiz-feedback show ${ok ? 'ok' : 'ko'}`;
      fb.innerHTML = `<strong>${ok ? '✅ Bonne réponse !' : '❌ Pas tout à fait !'}</strong><br><strong>Pourquoi ?</strong> ${item.why}`;

      const nxt = document.getElementById('q-next-btn');
      nxt.textContent = qIdx === TOTAL_QUESTIONS - 1 ? 'Voir mon Bilan Final 🏆' : 'Question suivante →';
      nxt.style.display = 'inline-block';
    };

    document.getElementById('q-next-btn').addEventListener('click', () => {
      qIdx++;
      if (qIdx < TOTAL_QUESTIONS) renderFinalQ();
      else showFinalBilan();
    });

    function showFinalBilan() {
      completedSteps.add(6);
      renderStepper();
      document.getElementById('quiz-active-area').style.display = 'none';
      document.getElementById('quiz-bilan').classList.add('show');

      const pct = Math.round((qScore / TOTAL_QUESTIONS) * 100);
      document.getElementById('bilan-score').textContent = `${qScore} / ${TOTAL_QUESTIONS} (${pct} %)`;

      const niveauCode = getNiveauCode(qScore, TOTAL_QUESTIONS);
      const lvl = document.getElementById('bilan-level');
      lvl.className = 'bilan-level';
      if (niveauCode === 'TBM') {
        lvl.classList.add('lvl-tbm');
        lvl.textContent = '🌟 TBM — Très Bonne Maîtrise';
      } else if (niveauCode === 'MS') {
        lvl.classList.add('lvl-ms');
        lvl.textContent = '👍 MS — Maîtrise Satisfaisante';
      } else if (niveauCode === 'MF') {
        lvl.classList.add('lvl-mf');
        lvl.textContent = '⚠️ MF — Maîtrise Fragile';
      } else {
        lvl.classList.add('lvl-mi');
        lvl.textContent = '📌 MI — Maîtrise Insuffisante';
      }

      const oks = questionBank.filter(q => fixedResults[q.id] === 1);
      const kos = questionBank.filter(q => fixedResults[q.id] === 0);
      document.getElementById('bilan-ok-list').innerHTML = oks.length
        ? oks.map(r => `<li>✅ ${r.topic}</li>`).join('')
        : '<li>Aucun point validé pour le moment.</li>';
      document.getElementById('bilan-ko-list').innerHTML = kos.length
        ? kos.map(r => `<li>📌 ${r.topic}</li>`).join('')
        : '<li>🎉 Bravo, aucune notion à revoir !</li>';

      const choiceBox = document.getElementById('pre-code-choice-box');
      if (qScore === TOTAL_QUESTIONS) {
        choiceBox.style.display = 'none';
        generateAndDisplayBilanCode();
      } else {
        choiceBox.style.display = 'block';
        document.getElementById('code-bilan-card').classList.remove('show');
        document.getElementById('restart-full-wrap').classList.remove('show');
      }
    }

    document.getElementById('btn-retry-quiz').addEventListener('click', () => {
      if (finalCodeLocked) return;
      initQuizSession();
    });

    document.getElementById('btn-lock-generate-code').addEventListener('click', () => {
      document.getElementById('pre-code-choice-box').style.display = 'none';
      generateAndDisplayBilanCode();
    });

    /* =====================================================================
       6. MOTEUR UNIVERSEL DU CODE BILAN FINAL (41 CARACTÈRES FIXES)
       Structure : MISSION-ID-SCORE-NBQ-DUREE-REP4-FORCED2-JJHHMM-SEL4-CLE4
       ===================================================================== */
    function bitsToHex4(bitsStr) {
      const padded16 = bitsStr.padEnd(16, '0').slice(0, 16);
      return parseInt(padded16, 2).toString(16).toUpperCase().padStart(4, '0');
    }

    function hex4ToBits(hex4, nbQ) {
      return parseInt(hex4, 16).toString(2).padStart(16, '0').slice(0, nbQ);
    }

    function forcedSetToHex2(forcedSet) {
      let mask = 0;
      forcedSet.forEach(num => {
        if (num >= 1 && num <= 8) mask |= (1 << (num - 1));
      });
      return mask.toString(16).toUpperCase().padStart(2, '0');
    }

    function hex2ToForcedList(hex2) {
      const mask = parseInt(hex2, 16);
      const list = [];
      for (let i = 0; i < 8; i++) {
        if ((mask & (1 << i)) !== 0) list.push(i + 1);
      }
      return list;
    }

    function getCurrentJJHHMM() {
      const now = new Date();
      const jj = String(now.getDate()).padStart(2, '0');
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      return jj + hh + mm;
    }

    function generateSalt4() {
      let s = '';
      if (window.crypto && window.crypto.getRandomValues) {
        const buf = new Uint32Array(4);
        window.crypto.getRandomValues(buf);
        for (let i = 0; i < 4; i++) s += SAFE_ALPHA[buf[i] % 25];
      } else {
        for (let i = 0; i < 4; i++) s += SAFE_ALPHA[Math.floor(Math.random() * 25)];
      }
      return s;
    }

    function _sig4(payload) {
      return MissionCore.signature(payload);
    }

    function buildBilanCode(missionId, idEleve, score, nbQ, dureeMin, bitsStr, forcedSet, customSalt4) {
      const cleanId = normalizeStudentIdRaw(idEleve || 'XXXX').replace(/[^A-Z0-9]/g, '').slice(0, 4).padEnd(4, 'X');
      const score2 = String(score).padStart(2, '0');
      const nbQ2 = String(nbQ).padStart(2, '0');
      const duree2 = String(Math.min(99, Math.max(1, dureeMin))).padStart(2, '0');
      const rep4 = bitsToHex4(bitsStr);
      const forced2 = forcedSetToHex2(forcedSet);
      const jjhhmm = getCurrentJJHHMM();
      const sel4 = customSalt4 || generateSalt4();

      const core = `${missionId}-${cleanId}-${score2}-${nbQ2}-${duree2}-${rep4}-${forced2}-${jjhhmm}-${sel4}`;
      const cle4 = _sig4(core);
      return `${core}-${cle4}`; // 41 caractères exacts
    }

    function generateAndDisplayBilanCode() {
      if (finalCodeLocked) return;
      finalCodeLocked = true;

      const bitsStr = fixedResults.join('');
      const startRef = startTime || Date.now();
      const duree = Math.max(1, Math.min(99, Math.round((Date.now() - startRef) / 60000)));
      const idForCode = currentStudentId || 'PROF';

      const code = buildBilanCode(MISSION_ID, idForCode, qScore, TOTAL_QUESTIONS, duree, bitsStr, forcedLocks);
      lastGeneratedCode = code;

      const pct = Math.round((qScore / TOTAL_QUESTIONS) * 100);
      const niveauCode = getNiveauCode(qScore, TOTAL_QUESTIONS);
      const forcedList = Array.from(forcedLocks).sort((a, b) => a - b);
      const forcedFmt = forcedList.length ? `C${forcedList.join(', C')}` : 'Aucun';
      const forcedDisplay = forcedList.length
        ? `${forcedList.length} cadenas forcé(s) (${forcedFmt})`
        : 'Aucun cadenas forcé';

      const missedList = [];
      for (let i = 0; i < TOTAL_QUESTIONS; i++) {
        if (fixedResults[i] === 0) missedList.push('Q' + (i + 1));
      }
      const missedStr = missedList.length ? missedList.join(', ') : 'Aucune';

      // Log 2 : Code Bilan vers Google Sheets (onglet web_codes)
      logCodeBilan({
        idEleve: idForCode,
        codeBilan: code,
        score: qScore,
        nbQ: TOTAL_QUESTIONS,
        taux: pct,
        niveau: niveauCode,
        dureeMin: duree,
        cadenasForces: forcedFmt,
        questionsRatees: missedStr
      });

      document.getElementById('code-display-box').textContent = code;
      document.getElementById('code-meta-row').innerHTML = `
        <span class="code-meta-pill">🎯 Mission : ${MISSION_ID}</span>
        <span class="code-meta-pill">👤 ID : ${idForCode}</span>
        <span class="code-meta-pill">📊 Score : ${qScore} / ${TOTAL_QUESTIONS} (${pct} %)</span>
        <span class="code-meta-pill">⏱️ Durée : ${duree} min</span>
        <span class="code-meta-pill">🔐 ${forcedDisplay}</span>
      `;

      document.getElementById('code-bilan-card').classList.add('show');
      document.getElementById('copy-confirm').classList.remove('show');
      document.getElementById('restart-full-wrap').classList.add('show');
    }

    document.getElementById('btn-copy-code').addEventListener('click', () => {
      if (!lastGeneratedCode) return;
      const showOk = () => document.getElementById('copy-confirm').classList.add('show');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastGeneratedCode).then(showOk).catch(() => {
          fallbackCopy(lastGeneratedCode);
          showOk();
        });
      } else {
        fallbackCopy(lastGeneratedCode);
        showOk();
      }
    });

    function fallbackCopy(text) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
    }

    document.getElementById('btn-restart-all').addEventListener('click', () => {
      window.location.reload();
    });

    /* =====================================================================
       7. ACCÈS ENSEIGNANT DISCRET (5 SECONDES), PILOTAGE & DÉCODEUR DE CLASSE
       ===================================================================== */
    const badgeClasse = document.getElementById('badge-classe');
    const btnMpf = document.getElementById('btn-mpf');
    const profAuthModal = document.getElementById('prof-auth-modal');
    const profPassInput = document.getElementById('prof-pass-input');
    const profAuthError = document.getElementById('prof-auth-error');
    const profPanelModal = document.getElementById('prof-panel');

    badgeClasse.addEventListener('click', () => {
      if (profMode) {
        profPanelModal.classList.add('open');
        return;
      }
      badgeClasse.classList.add('prof-armed');
      btnMpf.classList.add('armed');
      btnMpf.removeAttribute('tabindex');

      clearTimeout(profArmedTimer);
      profArmedTimer = setTimeout(() => {
        badgeClasse.classList.remove('prof-armed');
        btnMpf.classList.remove('armed');
        btnMpf.setAttribute('tabindex', '-1');
      }, 5000);
    });

    btnMpf.addEventListener('click', () => {
      if (profMode) {
        profPanelModal.classList.add('open');
        return;
      }
      if (!btnMpf.classList.contains('armed')) return;
      profPassInput.value = '';
      profAuthError.classList.remove('show');
      profAuthModal.classList.add('open');
      setTimeout(() => profPassInput.focus(), 50);
    });

    function closeProfAuthModal() {
      profAuthModal.classList.remove('open');
    }

    function submitProfAuth() {
      if (profPassInput.value === 'profdetech') {
        profMode = true;
        clearTimeout(profArmedTimer);
        badgeClasse.classList.add('prof-armed');
        btnMpf.classList.add('armed');
        btnMpf.textContent = '🎓 Mode Prof (Ouvrir)';
        closeProfAuthModal();
        profPanelModal.classList.add('open');
      } else {
        profAuthError.classList.add('show');
        profPassInput.select();
      }
    }

    document.getElementById('btn-prof-auth-cancel').addEventListener('click', closeProfAuthModal);
    document.getElementById('btn-prof-auth-submit').addEventListener('click', submitProfAuth);
    profPassInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submitProfAuth();
      if (e.key === 'Escape') closeProfAuthModal();
    });
    profAuthModal.addEventListener('click', (e) => {
      if (e.target === profAuthModal) closeProfAuthModal();
    });

    document.getElementById('btn-close-prof-panel').addEventListener('click', () => {
      profPanelModal.classList.remove('open');
    });
    profPanelModal.addEventListener('click', (e) => {
      if (e.target === profPanelModal) profPanelModal.classList.remove('open');
    });

    // Pilotage Mode Prof : Tout débloquer
    document.getElementById('btn-prof-unlock-all').addEventListener('click', () => {
      if (!isLoggedIn) {
        currentStudentId = 'PROF';
        isLoggedIn = true;
        startTime = Date.now();
        document.getElementById('header-id-pill').textContent = '👤 ID : PROF';
        document.getElementById('session-status-group').classList.add('visible');
        document.getElementById('start-gate').style.display = 'none';
        document.getElementById('missions-workspace').classList.add('active');
      }
      unlockedUpTo = TOTAL_STEPS;
      [1, 2, 3, 4, 5].forEach(n => {
        document.getElementById(`lock-box-${n}`).classList.add('unlocked');
        document.getElementById(`btn-next-${n}`).classList.add('show');
      });
      renderStepper();
      profPanelModal.classList.remove('open');
    });

    // Pilotage Mode Prof : Réinitialiser
    document.getElementById('btn-prof-reset-all').addEventListener('click', () => {
      window.location.reload();
    });

    // Pilotage Mode Prof : Tester les logs Google Sheets
    document.getElementById('btn-prof-test-sheets').addEventListener('click', () => {
      const testBits = '1'.repeat(TOTAL_QUESTIONS);
      const testCode = buildBilanCode(MISSION_ID, 'TEST', TOTAL_QUESTIONS, TOTAL_QUESTIONS, 10, testBits, new Set());

      logConnexion('TEST', 'TEST_PROF', { _forceTest: true });
      logCodeBilan({
        idEleve: 'TEST',
        codeBilan: testCode,
        score: TOTAL_QUESTIONS,
        nbQ: TOTAL_QUESTIONS,
        taux: 100,
        niveau: 'TBM',
        dureeMin: 10,
        cadenasForces: 'Aucun',
        questionsRatees: 'Aucune'
      }, { _forceTest: true });

      alert(
        `✅ Logs de test envoyés vers Google Sheets !\n\n` +
        `• Onglet web_connexion : ID TEST (Mission ${MISSION_ID})\n` +
        `• Onglet web_codes : ${testCode}\n\n` +
        `Vérifiez votre classeur Google Sheets dans quelques secondes.`
      );
    });

    // Pilotage Mode Prof : Quitter le Mode Prof
    document.getElementById('btn-prof-quit').addEventListener('click', () => {
      profMode = false;
      badgeClasse.classList.remove('prof-armed');
      btnMpf.classList.remove('armed');
      btnMpf.setAttribute('tabindex', '-1');
      btnMpf.textContent = 'Mpf';
      profPanelModal.classList.remove('open');
      renderStepper();
    });

    /* =====================================================================
       DÉCODEUR DE CLASSE + 4 EXEMPLES + GRAPHIQUE + EXPORT CSV
       ===================================================================== */
    const decoderInput = document.getElementById('decoder-input');
    const decoderResults = document.getElementById('decoder-results');
    const decoderQChart = document.getElementById('decoder-q-chart');
    const btnExportCsv = document.getElementById('btn-export-csv');

    function escapeHtml(str) {
      return String(str || '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[c]));
    }

    function fillFourExampleCodes() {
      // 4 exemples générés dynamiquement pour MISSION_ID et TOTAL_QUESTIONS courants
      const bitsAll = '1'.repeat(TOTAL_QUESTIONS);
      const bitsEx2 = Array.from({ length: TOTAL_QUESTIONS }, (_, i) => (i === 3 || i === 6 || i === 9 ? '0' : '1')).join('');
      const scoreEx2 = bitsEx2.split('').filter(b => b === '1').length;
      const bitsEx3 = Array.from({ length: TOTAL_QUESTIONS }, (_, i) => (i === 1 || i === 5 ? '0' : '1')).join('');
      const scoreEx3 = bitsEx3.split('').filter(b => b === '1').length;

      const sharedSalt = generateSalt4();
      const code1 = buildBilanCode(MISSION_ID, '5D01', TOTAL_QUESTIONS, TOTAL_QUESTIONS, 12, bitsAll, new Set());
      const code2 = buildBilanCode(MISSION_ID, '5D07', scoreEx2, TOTAL_QUESTIONS, 9, bitsEx2, new Set([2, 4]));
      const code3 = buildBilanCode(MISSION_ID, '5D14', scoreEx3, TOTAL_QUESTIONS, 1, bitsEx3, new Set(), sharedSalt);
      // Exemple 4 : falsifié (score modifié sans signature correspondante)
      const valid4 = buildBilanCode(MISSION_ID, '5D22', Math.max(1, TOTAL_QUESTIONS - 4), TOTAL_QUESTIONS, 7, '1'.repeat(Math.max(1, TOTAL_QUESTIONS - 4)) + '0'.repeat(Math.min(4, TOTAL_QUESTIONS - 1)), new Set());
      const parts4 = valid4.split('-');
      parts4[2] = String(TOTAL_QUESTIONS).padStart(2, '0'); // falsification du score
      const code4 = parts4.join('-');

      decoderInput.value = [
        `Dupont Lucas : ${code1}`,
        `Martin Chloé : ${code2}`,
        `Bernard Léo : ${code3}`,
        `Moreau Yanis : ${code4}`
      ].join('\n');

      runClassDecoder();
    }

    document.getElementById('btn-test-examples').addEventListener('click', fillFourExampleCodes);

    function runClassDecoder() {
      const lines = decoderInput.value.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      if (!lines.length) {
        decoderResults.innerHTML = '<p style="color:#b45309; font-weight:700; margin-top:8px;">⚠️ Colle au moins un Code Bilan ci-dessus.</p>';
        decoderQChart.style.display = 'none';
        btnExportCsv.disabled = true;
        lastDecodedRows = [];
        return;
      }

      const saltCounts = {};
      const parsed = lines.map(line => {
        const match = line.match(CODE_REGEX);
        if (!match) {
          return { validFormat: false, eleve: line.slice(0, 32), rawCode: line };
        }
        const before = line.slice(0, match.index).trim();
        const eleve = before.replace(/[:;\-\|\/]+$/g, '').trim() || '—';

        const fullCode = match[1].toUpperCase();
        const missionId = match[2].toUpperCase();
        const idEleve = match[3].toUpperCase();
        const score = parseInt(match[4], 10);
        const nbQ = parseInt(match[5], 10);
        const duree = parseInt(match[6], 10);
        const rep4 = match[7].toUpperCase();
        const forcedHex2 = match[8].toUpperCase();
        const jjhhmm = match[9];
        const sel4 = match[10].toUpperCase();
        const cle4 = match[11].toUpperCase();

        const bits = hex4ToBits(rep4, nbQ);
        const forcedList = hex2ToForcedList(forcedHex2);
        const core = `${missionId}-${idEleve}-${match[4]}-${match[5]}-${match[6]}-${rep4}-${forcedHex2}-${jjhhmm}-${sel4}`;
        const signatureValid = MissionCore.verifySignature(core, cle4);
        const bitsSum = bits.split('').reduce((acc, b) => acc + parseInt(b, 10), 0);
        const sigOk = signatureValid && (bitsSum === score) && (nbQ >= 1 && nbQ <= 16);

        saltCounts[sel4] = (saltCounts[sel4] || 0) + 1;

        const missed = [];
        for (let q = 0; q < nbQ; q++) {
          if (bits[q] === '0') missed.push('Q' + (q + 1));
        }

        return {
          validFormat: true,
          fullCode,
          eleve,
          missionId,
          idEleve,
          score,
          nbQ,
          taux: nbQ > 0 ? Math.round((score / nbQ) * 100) : 0,
          niveau: getNiveauCode(score, nbQ),
          duree,
          forcedList,
          dateHeure: `J${jjhhmm.slice(0, 2)} • ${jjhhmm.slice(2, 4)}h${jjhhmm.slice(4, 6)}`,
          missedStr: missed.length ? missed.join(', ') : 'Aucune',
          bits,
          sel4,
          sigOk
        };
      });

      parsed.forEach(r => {
        if (!r.validFormat) {
          r.statusLabel = 'Format invalide';
          r.stCls = 'st-err';
          r.stBadge = '❌ Format invalide';
          return;
        }
        if (!r.sigOk) {
          r.statusLabel = 'Code falsifié';
          r.stCls = 'st-err';
          r.stBadge = '❌ Code falsifié';
        } else if (saltCounts[r.sel4] > 1) {
          r.statusLabel = 'COPIE DETECTEE';
          r.stCls = 'st-err';
          r.stBadge = '🚨 COPIE DÉTECTÉE';
        } else if (r.duree <= 1) {
          r.statusLabel = 'Trop rapide (<= 1 min)';
          r.stCls = 'st-warn';
          r.stBadge = '⏱️ Trop rapide (≤ 1 min)';
        } else if (r.forcedList.length > 0) {
          r.statusLabel = `Cadenas forcés (C${r.forcedList.join(', C')})`;
          r.stCls = 'st-warn';
          r.stBadge = `⚠️ Cadenas forcés (C${r.forcedList.join(', C')})`;
        } else {
          r.statusLabel = 'Valide';
          r.stCls = 'st-ok';
          r.stBadge = '✅ Valide';
        }
      });

      lastDecodedRows = parsed;
      btnExportCsv.disabled = parsed.length === 0;

      const rowsHtml = parsed.map(r => {
        if (!r.validFormat) {
          return `<tr><td>${escapeHtml(r.eleve)}</td><td colspan="9"><span class="st-err">❌ Format invalide (41 car. attendus)</span></td></tr>`;
        }
        const forcedFmt = r.forcedList.length ? `C${r.forcedList.join(', C')}` : 'Aucun';
        return `
          <tr>
            <td><strong>${escapeHtml(r.eleve)}</strong></td>
            <td><span class="${r.stCls}">${r.stBadge}</span></td>
            <td><strong>${r.missionId}</strong></td>
            <td><code>${r.idEleve}</code></td>
            <td><strong>${r.score}/${r.nbQ}</strong> (${r.taux}%)</td>
            <td><strong>${r.niveau}</strong></td>
            <td>${r.duree} min</td>
            <td>${forcedFmt}</td>
            <td>${r.dateHeure}</td>
            <td>${r.missedStr}</td>
          </tr>
        `;
      }).join('');

      decoderResults.innerHTML = `
        <table class="decoder-table">
          <thead>
            <tr>
              <th>Élève</th><th>Statut</th><th>Mission</th><th>ID</th><th>Score</th>
              <th>Niveau</th><th>Durée</th><th>Forcés</th><th>Jour/Heure</th><th>Ratées</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      `;

      const validCopies = parsed.filter(r => r.validFormat && r.sigOk && r.nbQ === TOTAL_QUESTIONS);
      if (validCopies.length > 0) {
        const barsHtml = questionBank.map((q, idx) => {
          const okCount = validCopies.reduce((acc, r) => acc + (r.bits[idx] === '1' ? 1 : 0), 0);
          const pct = Math.round((okCount / validCopies.length) * 100);
          const barColor = pct >= 75 ? '#10b981' : (pct >= 45 ? '#f59e0b' : '#ef4444');
          return `
            <div class="q-bar-row">
              <span title="${escapeHtml(q.q)}">Q${idx + 1} • ${escapeHtml(q.topic)}</span>
              <div class="q-bar-track">
                <div class="q-bar-fill" style="width:${pct}%; background:${barColor};"></div>
              </div>
              <span style="text-align:right; color:${barColor};">${pct} %</span>
            </div>
          `;
        }).join('');

        decoderQChart.innerHTML = `
          <h4>📊 Taux de réussite par notion (${validCopies.length} copie(s) valide(s))</h4>
          ${barsHtml}
        `;
        decoderQChart.style.display = 'block';
      } else {
        decoderQChart.style.display = 'none';
      }
    }

    document.getElementById('btn-run-decode').addEventListener('click', runClassDecoder);
    document.getElementById('btn-clear-decode').addEventListener('click', () => {
      decoderInput.value = '';
      decoderResults.innerHTML = '';
      decoderQChart.style.display = 'none';
      btnExportCsv.disabled = true;
      lastDecodedRows = [];
    });

    btnExportCsv.addEventListener('click', () => {
      if (!lastDecodedRows.length) return;
      const headers = [
        'Eleve', 'Statut', 'Mission', 'ID_Eleve', 'Score', 'Nb_Questions',
        'Pourcentage', 'Niveau', 'Duree_min', 'Cadenas_Forces', 'Jour_Heure', 'Questions_Ratees', 'Code_Bilan'
      ];
      const csvLines = [headers.join(';')];

      lastDecodedRows.forEach(r => {
        if (!r.validFormat) {
          csvLines.push([
            `"${(r.eleve || '').replace(/"/g, '""')}"`,
            `"${r.statusLabel}"`,
            '', '', '', '', '', '', '', '', '', '',
            `"${(r.rawCode || '').replace(/"/g, '""')}"`
          ].join(';'));
        } else {
          const forcedFmt = r.forcedList.length ? `C${r.forcedList.join(', C')}` : 'Aucun';
          csvLines.push([
            `"${(r.eleve || '').replace(/"/g, '""')}"`,
            `"${r.statusLabel}"`,
            r.missionId,
            r.idEleve,
            r.score,
            r.nbQ,
            `${r.taux}%`,
            r.niveau,
            r.duree,
            `"${forcedFmt}"`,
            `"${r.dateHeure}"`,
            `"${r.missedStr}"`,
            r.fullCode
          ].join(';'));
        }
      });

      const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `resultats_classe_mission_${MISSION_ID}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });

    /* =====================================================================
       INITIALISATION AU CHARGEMENT
       ===================================================================== */
    window.addEventListener('DOMContentLoaded', () => {
      renderStepper();
      [1, 2, 3, 4, 5].forEach(renderLockChallenge);
      renderMission1();
      renderMission2();
      renderMission3();
      renderMission4();
      renderMission5();
      initQuizSession();
      loginInput.focus();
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
