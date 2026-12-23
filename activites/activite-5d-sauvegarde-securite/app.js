window.openObjectivesModal = () => document.getElementById("objectives-modal").classList.add("open");

MissionEngine.start({
  profCode: "profdetech",
  initActivity: () => {
    Etape1Emplacements.init();
    Etape2Operations.init();
    Etape3Risques.init();
    Etape4Strategies.init();
    Etape5Incidents.init();
  }
});
