const Etape3Risques = (() => {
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

      if (m3RisksVisited.size === 5 && m3DiagSolved.size === 4 && !MissionEngine.isLockSolved(3)) {
        MissionEngine.unlockLock(3);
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


return { init: renderMission3 };
})();
