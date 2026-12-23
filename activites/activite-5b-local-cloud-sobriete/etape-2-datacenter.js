const Etape2Datacenter = (() => {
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

  return { init: renderMission2 };
})();
