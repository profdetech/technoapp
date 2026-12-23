const Etape4Strategies = (() => {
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
        if (!MissionEngine.isLockSolved(4)) {
          MissionEngine.unlockLock(4);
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


return { init: renderMission4 };
})();
