MissionEngine.start({
  profCode: "profdetech",
  initActivity: () => {
    Etape1SignalTor.init();
    Etape2Capteurs.init();
    Etape3Cablage.init();
    Etape4Programmation.init();
  }
});
