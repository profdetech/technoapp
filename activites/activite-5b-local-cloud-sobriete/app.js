window.openObjectivesModal = () => document.getElementById('objectives-modal').classList.add('open');

MissionEngine.start({
  profCode: "profdetech",
  initActivity: () => {
    Etape1LocalCloud.init();
    Etape2Datacenter.init();
    Etape3SacNumerique.init();
    Etape4ChoixStockage.init();
  }
});
