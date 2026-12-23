const Etape1Emplacements = (() => {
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

      if (m1PlacesVisited.size === 4 && m1CasesSolved.size === 3 && !MissionEngine.isLockSolved(1)) {
        MissionEngine.unlockLock(1);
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


return { init: renderMission1 };
})();
