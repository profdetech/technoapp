    let m1Mode = 'local';
    let m1Online = true;
    let m1ShareAttempted = false;

    const m1TestedModes = new Set(['local']);
    let m1TestedOffline = false;
    let m1TestedShare = false;

    function checkM1Unlock() {
      const modesOk = m1TestedModes.has('local') && m1TestedModes.has('cloud');
      const chkModes = document.getElementById('m1-chk-modes');
      if (modesOk) { chkModes.classList.add('ok'); chkModes.textContent = '✅ Local et Cloud testés'; }

      const chkOff = document.getElementById('m1-chk-offline');
      if (m1TestedOffline) { chkOff.classList.add('ok'); chkOff.textContent = '✅ Coupure Internet testée'; }

      const chkSh = document.getElementById('m1-chk-share');
      if (m1TestedShare) { chkSh.classList.add('ok'); chkSh.textContent = '✅ Partage à distance testé'; }

      if (modesOk && m1TestedOffline && m1TestedShare) {
        MissionEngine.unlockLock(1);
      }
    }

    function renderMission1() {
      document.getElementById('m1-btn-local').className = 'choice-btn' + (m1Mode === 'local' ? ' active' : '');
      document.getElementById('m1-btn-cloud').className = 'choice-btn' + (m1Mode === 'cloud' ? ' active' : '');

      const btnNet = document.getElementById('m1-btn-net');
      btnNet.textContent = m1Online ? '🌐 Internet : ACTIVÉ' : '✈️ Internet : COUPÉ (Hors ligne)';
      btnNet.className = 'choice-btn' + (m1Online ? ' eco-active' : ' danger-active');

      const isLocal = m1Mode === 'local';
      const cloudReachable = !isLocal && m1Online;
      const shareWorks = !isLocal && m1Online;

      const svg = `
        <!-- PC Élève -->
        <rect x="26" y="48" width="140" height="92" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/>
        <text x="96" y="84" text-anchor="middle" font-size="28">💻</text>
        <text x="96" y="108" text-anchor="middle" fill="#0c4a6e" font-size="13" font-weight="800">Ton ordinateur</text>
        <text x="96" y="126" text-anchor="middle" fill="#475569" font-size="11" font-weight="700">Exposé_5e.pptx</text>

        <!-- Support Local -->
        <rect x="240" y="128" width="150" height="62" rx="10" fill="${isLocal ? '#d1fae5' : '#f1f5f9'}" stroke="${isLocal ? '#059669' : '#94a3b8'}" stroke-width="${isLocal ? 3 : 2}"/>
        <text x="315" y="155" text-anchor="middle" font-size="20">🔌 💾</text>
        <text x="315" y="177" text-anchor="middle" fill="${isLocal ? '#065f46' : '#64748b'}" font-size="12" font-weight="800">Clé USB / Disque interne</text>

        <!-- Liaison Locale -->
        <path d="M 166 112 L 240 155" fill="none" stroke="${isLocal ? '#059669' : '#cbd5e1'}" stroke-width="${isLocal ? 4 : 2}" class="${isLocal ? 'flow-line' : ''}"/>

        <!-- Box / Internet -->
        <rect x="260" y="22" width="110" height="66" rx="10" fill="${m1Online ? '#eff6ff' : '#fee2e2'}" stroke="${m1Online ? '#0284c7' : '#dc2626'}" stroke-width="2.5"/>
        <text x="315" y="51" text-anchor="middle" font-size="22">${m1Online ? '🌐' : '❌'}</text>
        <text x="315" y="72" text-anchor="middle" fill="${m1Online ? '#0369a1' : '#991b1b'}" font-size="11.5" font-weight="800">${m1Online ? 'Réseau Internet' : 'HORS LIGNE'}</text>

        <!-- Liaison PC -> Internet -->
        <path d="M 166 75 L 260 55" fill="none" stroke="${cloudReachable ? '#0284c7' : (!isLocal && !m1Online ? '#dc2626' : '#cbd5e1')}" stroke-width="${!isLocal ? 4 : 2}" class="${cloudReachable ? 'flow-line' : ''}"/>

        <!-- Cloud / Datacenter -->
        <rect x="440" y="18" width="140" height="82" rx="12" fill="${cloudReachable ? '#e0f2fe' : '#f1f5f9'}" stroke="${cloudReachable ? '#0284c7' : (!isLocal && !m1Online ? '#dc2626' : '#94a3b8')}" stroke-width="${!isLocal ? 3 : 2}"/>
        <text x="510" y="52" text-anchor="middle" font-size="24">☁️ 🏭</text>
        <text x="510" y="74" text-anchor="middle" fill="#0c4a6e" font-size="12" font-weight="800">Cloud / ENT</text>
        <text x="510" y="90" text-anchor="middle" fill="#475569" font-size="10.5" font-weight="700">(Datacenter distant)</text>

        <!-- Liaison Internet -> Cloud -->
        <path d="M 370 55 L 440 55" fill="none" stroke="${cloudReachable ? '#0284c7' : (!isLocal && !m1Online ? '#dc2626' : '#cbd5e1')}" stroke-width="${!isLocal ? 4 : 2}" class="${cloudReachable ? 'flow-line' : ''}"/>

        <!-- Camarade à distance -->
        <rect x="625" y="55" width="115" height="90" rx="10" fill="${m1ShareAttempted ? (shareWorks ? '#d1fae5' : '#fee2e2') : '#f8fafc'}" stroke="${m1ShareAttempted ? (shareWorks ? '#059669' : '#dc2626') : '#94a3b8'}" stroke-width="2.5"/>
        <text x="682" y="88" text-anchor="middle" font-size="24">🧑‍🎓</text>
        <text x="682" y="111" text-anchor="middle" fill="#1e293b" font-size="11.5" font-weight="800">Camarade chez lui</text>
        <text x="682" y="129" text-anchor="middle" fill="${shareWorks ? '#065f46' : '#991b1b'}" font-size="10.5" font-weight="800">${m1ShareAttempted ? (shareWorks ? '✅ Fichier reçu !' : '❌ Inaccessible') : 'En attente'}</text>

        <!-- Liaison Cloud -> Camarade -->
        <path d="M 580 68 L 625 90" fill="none" stroke="${m1ShareAttempted && shareWorks ? '#059669' : '#cbd5e1'}" stroke-width="${m1ShareAttempted && shareWorks ? 4 : 2}" class="${m1ShareAttempted && shareWorks ? 'flow-line' : ''}"/>
      `;
      document.getElementById('m1-svg').innerHTML = svg;

      const accessHtml = isLocal
        ? `<div class="m1-stat-card" style="border-color:#10b981; background:#f0fdf4; color:#065f46;">✅ <strong>Accès au fichier :</strong> Toujours disponible ! Même sans Internet, le fichier est juste à côté de toi sur ton support local.</div>`
        : (m1Online
          ? `<div class="m1-stat-card" style="border-color:#0284c7; background:#f0f9ff; color:#0c4a6e;">✅ <strong>Accès au fichier :</strong> Disponible depuis n'importe quel appareil connecté (PC, tablette, smartphone) grâce à Internet.</div>`
          : `<div class="m1-stat-card" style="border-color:#dc2626; background:#fef2f2; color:#991b1b;">❌ <strong>Accès bloqué !</strong> Sans connexion Internet, impossible de joindre le serveur Cloud distant !</div>`);

      const shareHtml = m1ShareAttempted
        ? (shareWorks
          ? `<div class="m1-stat-card" style="border-color:#10b981; background:#f0fdf4; color:#065f46;">🤝 <strong>Partage à distance :</strong> Réussi ! Ton camarade peut ouvrir et modifier le même exposé sur l'ENT/Cloud depuis chez lui.</div>`
          : (isLocal
            ? `<div class="m1-stat-card" style="border-color:#f59e0b; background:#fffbeb; color:#92400e;">⚠️ <strong>Partage impossible à distance :</strong> Le fichier est sur ta clé USB ! Tu dois te déplacer ou l'envoyer par Internet.</div>`
            : `<div class="m1-stat-card" style="border-color:#dc2626; background:#fef2f2; color:#991b1b;">❌ <strong>Partage bloqué :</strong> Le mode Cloud a besoin d'Internet pour partager le fichier.</div>`))
        : `<div class="m1-stat-card">👆 Clique sur <strong>« Partager à distance »</strong> pour tester la collaboration avec un camarade.</div>`;

      document.getElementById('m1-live-feedback').innerHTML = accessHtml + shareHtml;
      checkM1Unlock();
    }

    window.setM1Mode = function(mode) {
      m1Mode = mode;
      m1TestedModes.add(mode);
      renderMission1();
    };

    window.toggleM1Net = function() {
      m1Online = !m1Online;
      if (!m1Online) m1TestedOffline = true;
      renderMission1();
    };

    window.triggerM1Share = function() {
      m1ShareAttempted = true;
      m1TestedShare = true;
      renderMission1();
    };

    /* =====================================================================
       MISSION 2 : INSPECTE UN DATACENTER (5 ZONES)
       ===================================================================== */
    const dcZones = [
      {
        id: 'servers', icon: '🖥️', title: 'Baies de serveurs',
        badge: 'Fonctionnement 24h/24', badgeBg: '#e0f2fe', badgeCol: '#0369a1',
        desc: "Des milliers d'ordinateurs très puissants (serveurs) remplis de disques durs et SSD stockent tes photos, vidéos et messages.",
        detail: 'Pour éviter toute perte en cas de panne, chaque fichier Cloud est souvent copié en double ou en triple sur plusieurs disques différents.',
        svg: `<svg width="110" height="90" viewBox="0 0 110 90"><rect x="20" y="8" width="70" height="74" rx="6" fill="#1e293b"/><rect x="28" y="16" width="54" height="14" rx="2" fill="#334155"/><circle cx="36" cy="23" r="3" fill="#34d399"/><circle cx="46" cy="23" r="3" fill="#38bdf8"/><rect x="28" y="38" width="54" height="14" rx="2" fill="#334155"/><circle cx="36" cy="45" r="3" fill="#34d399"/><circle cx="46" cy="45" r="3" fill="#fbbf24"/><rect x="28" y="60" width="54" height="14" rx="2" fill="#334155"/><circle cx="36" cy="67" r="3" fill="#34d399"/><circle cx="46" cy="67" r="3" fill="#38bdf8"/></svg>`
      },
      {
        id: 'power', icon: '⚡', title: 'Alimentation électrique',
        badge: 'Impact énergétique fort', badgeBg: '#fef3c7', badgeCol: '#92400e',
        desc: "Un grand datacenter fonctionne jour et nuit sans jamais s'arrêter, avec des batteries et groupes électrogènes de secours.",
        detail: "Un seul très grand datacenter peut consommer autant d'électricité qu'une ville de 30 000 à 50 000 habitants !",
        svg: `<svg width="110" height="90" viewBox="0 0 110 90"><circle cx="55" cy="45" r="34" fill="#fef3c7" stroke="#f59e0b" stroke-width="3"/><polygon points="58,18 36,50 53,50 48,74 74,40 57,40" fill="#ea580c"/></svg>`
      },
      {
        id: 'cooling', icon: '💧', title: 'Refroidissement & Eau',
        badge: "Consommation d'eau", badgeBg: '#ccfbf1', badgeCol: '#0f766e',
        desc: 'Des milliers de processeurs et disques en marche dégagent énormément de chaleur. Sans refroidissement, les serveurs tomberaient en panne.',
        detail: "Les systèmes de climatisation et de refroidissement utilisent de grandes quantités d'électricité et souvent des milliers de litres d'eau chaque jour.",
        svg: `<svg width="110" height="90" viewBox="0 0 110 90"><path d="M55 12 C55 12 26 45 26 60 A29 29 0 0 0 84 60 C84 45 55 12 55 12 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="3"/><path d="M44 58 A12 12 0 0 0 55 72" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/></svg>`
      },
      {
        id: 'network', icon: '🌐', title: 'Réseau & Câbles',
        badge: 'Transport des données', badgeBg: '#e0e7ff', badgeCol: '#3730a3',
        desc: 'À chaque fois que tu ouvres une vidéo ou une photo dans le Cloud, les données parcourent des centaines ou milliers de kilomètres via des câbles en fibre optique et des antennes.',
        detail: "Regarder une vidéo en 4K consomme beaucoup plus de bande passante et d'énergie réseau qu'en définition standard (SD) ou en fichier déjà téléchargé.",
        svg: `<svg width="110" height="90" viewBox="0 0 110 90"><circle cx="55" cy="45" r="32" fill="#e0e7ff" stroke="#4f46e5" stroke-width="3"/><ellipse cx="55" cy="45" rx="14" ry="32" fill="none" stroke="#4f46e5" stroke-width="2"/><line x1="23" y1="45" x2="87" y2="45" stroke="#4f46e5" stroke-width="2"/><line x1="28" y1="30" x2="82" y2="30" stroke="#4f46e5" stroke-width="1.5"/><line x1="28" y1="60" x2="82" y2="60" stroke="#4f46e5" stroke-width="1.5"/></svg>`
      },
      {
        id: 'privacy', icon: '🔐', title: 'Confidentialité & Sécurité',
        badge: 'Protection des données', badgeBg: '#fee2e2', badgeCol: '#991b1b',
        desc: "Quand tu stockes un fichier dans le Cloud, il est hébergé sur les serveurs d'une entreprise tierce (parfois à l'étranger).",
        detail: 'Il faut toujours utiliser un mot de passe solide, vérifier les paramètres de partage et éviter de déposer des documents très privés ou sensibles sur des services publics non protégés.',
        svg: `<svg width="110" height="90" viewBox="0 0 110 90"><rect x="30" y="40" width="50" height="38" rx="8" fill="#0f172a"/><path d="M39 40 V28 A16 16 0 0 1 71 28 V40" fill="none" stroke="#0284c7" stroke-width="6"/><circle cx="55" cy="58" r="5" fill="#fbbf24"/><rect x="53" y="61" width="4" height="9" fill="#fbbf24"/></svg>`
      }
    ];

    const m2Visited = new Set();
    let m2ActiveId = null;

    function renderMission2() {
      document.getElementById('m2-dc-grid').innerHTML = dcZones.map(z => `
        <button type="button" class="dc-zone-btn ${z.id === m2ActiveId ? 'active' : ''} ${m2Visited.has(z.id) ? 'visited' : ''}" onclick="inspectDcZone('${z.id}')">
          <span class="dc-check">✅</span>
          <span style="font-size:1.8rem;">${z.icon}</span>
          <span>${z.title}</span>
        </button>
      `).join('');

      const detail = document.getElementById('m2-dc-detail');
      if (!m2ActiveId) {
        detail.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:16px; color:#475569; font-weight:700;">👆 Clique sur l'une des 5 zones du Datacenter ci-dessus pour l'inspecter !</div>`;
      } else {
        const cur = dcZones.find(z => z.id === m2ActiveId);
        detail.innerHTML = `
          <div style="text-align:center;">${cur.svg}</div>
          <div>
            <span class="dc-impact-pill" style="background:${cur.badgeBg}; color:${cur.badgeCol};">${cur.badge}</span>
            <h3 style="font-size:1.25rem; margin-bottom:6px;">${cur.icon} ${cur.title}</h3>
            <p style="font-size:0.94rem; color:#1e293b; margin-bottom:8px;">${cur.desc}</p>
            <div style="background:#f8fafc; border-left:4px solid #0284c7; padding:10px 12px; border-radius:8px; font-size:0.9rem; font-weight:600; color:#334155;">
              💡 <strong>À retenir :</strong> ${cur.detail}
            </div>
          </div>
        `;
      }

      const chk = document.getElementById('m2-chk-zones');
      chk.textContent = `${m2Visited.size === 5 ? '✅' : '☐'} ${m2Visited.size} / 5 zones du Datacenter inspectées`;
      if (m2Visited.size === 5) {
        chk.classList.add('ok');
        MissionEngine.unlockLock(2);
      }
    }

    window.inspectDcZone = function(id) {
      m2ActiveId = id;
      m2Visited.add(id);
      renderMission2();
    };

    /* =====================================================================
       MISSION 3 : SIMULATEUR « NETTOIE TON SAC NUMÉRIQUE »
       ===================================================================== */
    const bagItems = [
      {
        id: 1, icon: '📸', name: '450 photos floues et en double de vacances',
        sizeGB: 1.8, heavy: true,
        best: 'delete', freedGB: 1.8,
        okMsg: "Bravo ! Supprimer les photos floues et doublons libère 1,8 Go immédiatement sans rien perdre d'important.",
        koHint: 'Ce sont des photos floues ou déjà présentes en double : inutile de les garder sur le Cloud ou de les archiver !'
      },
      {
        id: 2, icon: '📧', name: '85 vieux mails publicitaires avec pièces jointes PDF',
        sizeGB: 0.4, heavy: false,
        best: 'delete', freedGB: 0.4,
        okMsg: "Bien vu ! Les vieux mails publicitaires avec pièces jointes s'accumulent sur les serveurs : un grand ménage s'impose !",
        koHint: 'Ces vieux mails publicitaires ne servent plus à rien : le meilleur geste est de les supprimer.'
      },
      {
        id: 3, icon: '🎥', name: '3 vidéos brutes filmées en 4K (souvenirs déjà regardés)',
        sizeGB: 9.5, heavy: true,
        best: 'archive', freedGB: 9.5,
        okMsg: 'Excellent réflexe ! Copier ces énormes vidéos 4K sur un disque local (ou les compresser) libère 9,5 Go dans le Cloud tout en conservant tes souvenirs !',
        koHint: 'Ce sont tes souvenirs (ne les détruis pas forcément !), mais 9,5 Go en 4K pèsent beaucoup trop lourd dans le Cloud : archive-les en local !'
      },
      {
        id: 4, icon: '📝', name: 'Exposé de Technologie en cours de rédaction à 3 (ENT)',
        sizeGB: 0.02, heavy: false,
        best: 'keep', freedGB: 0,
        okMsg: 'Parfait ! Ce fichier pèse à peine 20 Mo et sert actuellement à travailler à plusieurs : sa place est bien sur le Cloud / ENT.',
        koHint: 'Attention ! Tu travailles actuellement dessus avec ton groupe et il est tout léger (0,02 Go) : garde-le sur le Cloud !'
      },
      {
        id: 5, icon: '🗑️', name: 'Corbeille du Cloud jamais vidée (anciens fichiers jetés)',
        sizeGB: 2.4, heavy: true,
        best: 'delete', freedGB: 2.4,
        okMsg: "Super ! Tant que la corbeille n'est pas vidée, les fichiers continuent d'occuper de la place et de l'énergie sur les serveurs.",
        koHint: 'Ces fichiers sont déjà dans la corbeille : il faut les supprimer définitivement !'
      },
      {
        id: 6, icon: '🎬', name: 'Série déjà regardée stockée en double sur le Drive',
        sizeGB: 3.6, heavy: true,
        best: 'delete', freedGB: 3.6,
        okMsg: "Bravo ! 3,6 Go libérés d'un coup ! Inutile de stocker en double des vidéos déjà visionnées.",
        koHint: 'Cette série est déjà regardée et stockée en double : supprime-la pour alléger le Cloud !'
      },
      {
        id: 7, icon: '📄', name: 'Attestation scolaire importante à présenter demain',
        sizeGB: 0.005, heavy: false,
        best: 'keep', freedGB: 0,
        okMsg: "Exact ! Un document PDF utile pèse à peine 5 Mo (0,005 Go) : la sobriété numérique consiste à supprimer le superflu, pas l'essentiel !",
        koHint: 'Tu en as besoin demain et ce document ne pèse quasiment rien (0,005 Go) : garde-le !'
      }
    ];

    const bagInitialTotalGB = bagItems.reduce((acc, it) => acc + it.sizeGB, 0);
    const bagSolved = new Set();
    const bagLastPick = {};

    function renderMission3() {
      const freedGB = bagItems.reduce((acc, it) => acc + (bagSolved.has(it.id) ? it.freedGB : 0), 0);
      const currentGB = Math.max(0, bagInitialTotalGB - freedGB);
      const pct = Math.min(100, Math.round((currentGB / 20) * 100));

      const energyWh = Math.round(freedGB * 18);
      const charges = Math.round(energyWh / 12);

      document.getElementById('bag-used-val').textContent = currentGB.toFixed(2).replace('.', ',') + ' Go';
      document.getElementById('bag-freed-val').textContent = freedGB.toFixed(2).replace('.', ',') + ' Go';
      document.getElementById('bag-energy-val').textContent = energyWh + ' Wh / an';
      document.getElementById('bag-equiv-val').textContent = charges + (charges > 1 ? ' recharges' : ' recharge');

      document.getElementById('bag-pct-label').textContent =
        pct <= 15 ? `${pct} % occupé — 🌱 Sac numérique ultra-sobre !`
        : pct <= 55 ? `${pct} % occupé — 👍 Nettoyage en bonne voie`
        : `${pct} % occupé — ⚠️ Sac numérique surchargé !`;

      const fill = document.getElementById('bag-gauge-fill');
      fill.style.width = `${Math.max(4, pct)}%`;
      fill.className = 'gauge-fill' + (pct <= 15 ? ' clean' : pct <= 55 ? ' medium' : '');

      const actions = [
        { id: 'delete', label: '🗑️ Supprimer du Cloud' },
        { id: 'archive', label: '💾 Archiver en local (hors Cloud)' },
        { id: 'keep', label: '✅ Garder sur le Cloud' }
      ];

      document.getElementById('m3-bag-list').innerHTML = bagItems.map(it => {
        const isDone = bagSolved.has(it.id);
        const pick = bagLastPick[it.id];
        const cls = isDone ? 'bag-item-card done' : (pick ? 'bag-item-card err' : 'bag-item-card');

        const btns = actions.map(a => {
          let style = '';
          if (isDone && a.id === it.best) style = 'background:#d1fae5; border-color:#059669; color:#065f46;';
          else if (!isDone && pick === a.id) style = 'background:#fee2e2; border-color:#dc2626; color:#991b1b;';
          return `<button type="button" class="choice-btn" style="${style}" ${isDone ? 'disabled' : ''} onclick="pickBagAction(${it.id}, '${a.id}')">${a.label}</button>`;
        }).join('');

        let fb = '';
        if (isDone) fb = `<div style="margin-top:8px; padding:8px 12px; border-radius:8px; background:#d1fae5; color:#065f46; font-size:0.87rem; font-weight:700;">✅ ${it.okMsg}</div>`;
        else if (pick) fb = `<div style="margin-top:8px; padding:8px 12px; border-radius:8px; background:#fef3c7; color:#92400e; font-size:0.87rem; font-weight:700;">❌ Pas le meilleur réflexe ! ${it.koHint}</div>`;

        return `
          <div class="${cls}">
            <div class="bag-item-top">
              <strong style="font-size:0.97rem;">${it.icon} ${it.name}</strong>
              <span class="weight-badge ${it.heavy ? 'heavy' : ''}">${it.sizeGB < 0.1 ? Math.round(it.sizeGB * 1000) + ' Mo' : it.sizeGB.toFixed(2).replace('.', ',') + ' Go'}</span>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">${btns}</div>
            ${fb}
          </div>
        `;
      }).join('');

      const chk = document.getElementById('m3-chk-bag');
      chk.textContent = `${bagSolved.size === bagItems.length ? '✅' : '☐'} ${bagSolved.size} / ${bagItems.length} éléments triés correctement`;
      if (bagSolved.size === bagItems.length) {
        chk.classList.add('ok');
        MissionEngine.unlockLock(3);
      }
    }

    window.pickBagAction = function(itemId, actionId) {
      if (bagSolved.has(itemId)) return;
      const item = bagItems.find(x => x.id === itemId);
      bagLastPick[itemId] = actionId;
      if (actionId === item.best) bagSolved.add(itemId);
      renderMission3();
    };

    /* =====================================================================
       MISSION 4 : OÙ STOCKER SELON LA CONTRAINTE ? (4 SCÉNARIOS)
       ===================================================================== */
    const m4Options = [
      { id: 'local', label: '🏠 Stockage Local (Clé USB / SSD / Tablette)' },
      { id: 'cloud', label: '☁️ Stockage Cloud / ENT' },
      { id: 'local_priv', label: '🔐 Stockage Local privé & sécurisé' }
    ];

    const m4Cases = [
      {
        id: 1, icon: '🚆', title: 'Contrainte 1 : Trajet de 4 heures en train sans réseau (hors connexion)',
        desc: '« Je veux réviser mes fiches de cours et regarder un documentaire pendant un long voyage en train où le Wi-Fi ne fonctionne pas. »',
        answer: 'local',
        okMsg: 'Exact ! Sans connexion Internet, les fichiers doivent impérativement être enregistrés en local sur ton appareil.',
        koHint: 'Pas de Wi-Fi ni de réseau dans le train : le Cloud ne sera pas accessible !'
      },
      {
        id: 2, icon: '🤝', title: 'Contrainte 2 : Travail de groupe à distance',
        desc: '« Quatre élèves préparent un diaporama commun chacun depuis leur maison et doivent voir les modifications des autres en temps réel. »',
        answer: 'cloud',
        okMsg: "Bravo ! Le Cloud (ou l'ENT du collège) permet d'accéder au même document depuis plusieurs ordinateurs et de travailler ensemble.",
        koHint: 'Les élèves ne sont pas au même endroit et doivent modifier le même fichier à distance !'
      },
      {
        id: 3, icon: '🪪', title: 'Contrainte 3 : Données sensibles et privées',
        desc: "« Tes parents veulent conserver la copie numérique de documents confidentiels (passeports, dossier médical) qu'ils n'ont pas besoin de partager en ligne. »",
        answer: 'local_priv',
        okMsg: "Très bien ! Pour des données très sensibles sans besoin de partage, un stockage local privé (disque protégé par mot de passe à la maison) limite l'exposition sur Internet.",
        koHint: "Attention à la confidentialité : ces documents sont très privés et n'ont pas besoin d'être sur des serveurs distants !"
      },
      {
        id: 4, icon: '🏫', title: 'Contrainte 4 : Retrouver ses devoirs au collège ET à la maison',
        desc: "« Je commence mon texte en salle informatique au collège et je veux le continuer ce soir sur l'ordinateur familial sans risquer d'oublier une clé USB. »",
        answer: 'cloud',
        okMsg: "Bien vu ! En enregistrant dans ton espace ENT / Cloud scolaire, tu retrouves ton devoir depuis n'importe quel poste connecté.",
        koHint: "L'élève ne veut pas transporter de support physique ni risquer de l'oublier !"
      }
    ];

    const m4Solved = new Set();
    const m4LastPick = {};

    function renderMission4() {
      document.getElementById('m4-cases-list').innerHTML = m4Cases.map(c => {
        const isDone = m4Solved.has(c.id);
        const pick = m4LastPick[c.id];
        const cls = isDone ? 'case-card done' : (pick ? 'case-card err' : 'case-card');

        const btns = m4Options.map(o => {
          let style = '';
          if (isDone && o.id === c.answer) style = 'background:#d1fae5; border-color:#059669; color:#065f46;';
          else if (!isDone && pick === o.id) style = 'background:#fee2e2; border-color:#dc2626; color:#991b1b;';
          return `<button type="button" class="choice-btn" style="${style}" ${isDone ? 'disabled' : ''} onclick="pickM4Case(${c.id}, '${o.id}')">${o.label}</button>`;
        }).join('');

        let fb = '';
        if (isDone) fb = `<div style="margin-top:8px; padding:8px 12px; border-radius:8px; background:#d1fae5; color:#065f46; font-size:0.87rem; font-weight:700;">✅ ${c.okMsg}</div>`;
        else if (pick) fb = `<div style="margin-top:8px; padding:8px 12px; border-radius:8px; background:#fef3c7; color:#92400e; font-size:0.87rem; font-weight:700;">❌ Pas tout à fait ! ${c.koHint}</div>`;

        return `
          <div class="${cls}">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
              <strong style="font-size:0.99rem;">${c.icon} ${c.title}</strong>
              <span style="font-size:0.82rem; font-weight:800; color:${isDone ? '#059669' : '#64748b'};">${isDone ? '✅ Validé' : 'À arbitrer'}</span>
            </div>
            <p style="font-size:0.92rem; color:#334155; margin-bottom:10px;">${c.desc}</p>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">${btns}</div>
            ${fb}
          </div>
        `;
      }).join('');

      const chk = document.getElementById('m4-chk-cases');
      chk.textContent = `${m4Solved.size === 4 ? '✅' : '☐'} ${m4Solved.size} / 4 situations arbitrées`;
      if (m4Solved.size === 4) {
        chk.classList.add('ok');
        MissionEngine.unlockLock(4);
      }
    }

    window.pickM4Case = function(caseId, optId) {
      if (m4Solved.has(caseId)) return;
      const item = m4Cases.find(x => x.id === caseId);
      m4LastPick[caseId] = optId;
      if (optId === item.answer) m4Solved.add(caseId);
      renderMission4();
    };


window.openObjectivesModal = () => document.getElementById('objectives-modal').classList.add('open');

MissionEngine.start({
  profCode: "profdetech",
  initActivity: () => {
    renderMission1();
    renderMission2();
    renderMission3();
    renderMission4();
  }
});
