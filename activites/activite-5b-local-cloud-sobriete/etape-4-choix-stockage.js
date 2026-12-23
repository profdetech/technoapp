const Etape4ChoixStockage = (() => {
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

  return { init: renderMission4 };
})();
