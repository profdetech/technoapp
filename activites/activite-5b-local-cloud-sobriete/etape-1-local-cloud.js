const Etape1LocalCloud = (() => {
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

  return { init: renderMission1 };
})();
