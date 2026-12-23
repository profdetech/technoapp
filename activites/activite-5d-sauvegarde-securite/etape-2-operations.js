const Etape2Operations = (() => {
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

      if (m2Tested.move && m2Tested.copy_local && m2Tested.backup && !MissionEngine.isLockSolved(2)) {
        MissionEngine.unlockLock(2);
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


return { init: renderMission2 };
})();
