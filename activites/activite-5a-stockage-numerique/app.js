window.openObjectivesModal = () => document.getElementById("objectives-modal").classList.add("open");

MissionEngine.start({
  profCode: "profdetech",
  initActivity: (config) => {
    Etape1Volumes.init(config);
    Etape2Frise.init(config);
    Etape3Evolution.init(config);
    Etape4Duel.init();
    Etape5Conseiller.init(config);
  }
});
