MissionEngine.start({
  profCode: "profdetech",
  confirmGenerateCode: () => UI.confirm({
    title: "Générer ton Code Bilan ?",
    message: "Le quiz sera définitivement verrouillé après cette génération.",
    confirmLabel: "Générer le code"
  }),
  confirmRestartMission: () => window.confirm("Recommencer toute la mission depuis le début ?"),
  initActivity: () => {
    window.Etape1Serre.mount(document.getElementById("step-1-cas-utilisation"), {
      onActivityComplete: () => {
        document.getElementById("m1-chk-action").className = "check-item ok";
        document.getElementById("m1-chk-action").textContent = "✅ Audit utilisateur validé";
      },
      onUnlock: () => MissionEngine.completeLock(1)
    });

    window.Etape2Serre.mount(document.getElementById("step-2-comparaison-modeles"), {
      onUnlock: () => {
        document.getElementById("m2-chk-action").className = "check-item ok";
        document.getElementById("m2-chk-action").textContent = "✅ Atelier comparatif validé";
        MissionEngine.completeLock(2);
      }
    });

    window.Etape3Serre.mount(document.getElementById("step-3-chaine-energie"), {
      onUnlock: () => {
        document.getElementById("m3-chk-action").className = "check-item ok";
        document.getElementById("m3-chk-action").textContent = "✅ 4 blocs ordonnés";
        MissionEngine.completeLock(3);
      }
    });

    window.Etape4Serre.mount(document.getElementById("step-4-chaine-information"), {
      onActivityComplete: () => {
        document.getElementById("m4-chk-action").className = "check-item ok";
        document.getElementById("m4-chk-action").textContent = "✅ 3 scénarios testés";
      },
      onUnlock: () => MissionEngine.completeLock(4)
    });

    window.Etape5Serre.mount(document.getElementById("step-5-signaux"), {
      onActivityComplete: () => {
        document.getElementById("m5-chk-action").className = "check-item ok";
        document.getElementById("m5-chk-action").textContent = "✅ Signaux classés";
      },
      onUnlock: () => MissionEngine.completeLock(5)
    });

    window.Etape6Serre.mount(document.getElementById("step-6-binaire-8bits"), {
      onUnlock: () => {
        document.getElementById("m6-chk-action").className = "check-item ok";
        document.getElementById("m6-chk-action").textContent = "✅ 4 ateliers validés";
        MissionEngine.completeLock(6);
      }
    });
  }
});
