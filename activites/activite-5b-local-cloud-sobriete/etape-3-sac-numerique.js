const Etape3SacNumerique = (() => {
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

  return { init: renderMission3 };
})();
