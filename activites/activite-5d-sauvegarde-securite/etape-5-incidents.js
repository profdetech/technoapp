const Etape5Incidents = (() => {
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

      if (simObservedFailure && simBestSurvived === 4 && !MissionEngine.isLockSolved(5)) {
        MissionEngine.unlockLock(5);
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


return { init: renderMission5 };
})();
