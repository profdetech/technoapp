const Etape4Duel = (() => {
let m4SpeedDone = false;
let m4ShockDone = false;

/* --- Mission 4 : Duel HDD vs SSD --- */
function checkM4Unlock() {
  if (m4SpeedDone) {
    const el = document.getElementById("m4-chk-speed");
    el.classList.add("ok");
    el.textContent = "✅ Test de vitesse lancé";
    document.getElementById("btn-test-speed").classList.add("done");
  }
  if (m4ShockDone) {
    const el = document.getElementById("m4-chk-shock");
    el.classList.add("ok");
    el.textContent = "✅ Test de choc lancé";
    document.getElementById("btn-test-shock").classList.add("done");
  }
  if (m4SpeedDone && m4ShockDone) {
    MissionEngine.unlockLock(4);
  }
}

function runSpeedTest() {
  const hddFill = document.getElementById("hdd-speed-fill");
  const ssdFill = document.getElementById("ssd-speed-fill");
  hddFill.style.transition = "none";
  ssdFill.style.transition = "none";
  hddFill.style.width = "0%";
  ssdFill.style.width = "0%";

  document.getElementById("hdd-speed-label").textContent = "Démarrage PC / Copie : en cours (lent)...";
  document.getElementById("ssd-speed-label").textContent = "Démarrage PC / Copie : ultra-rapide !";

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      ssdFill.style.transition = "width 0.7s ease-out";
      hddFill.style.transition = "width 3.2s linear";
      ssdFill.style.width = "100%";
      hddFill.style.width = "100%";
    });
  });

  document.getElementById("duel-log").innerHTML =
    "⚡ <strong>Résultat du Test de vitesse :</strong> Le <strong>SSD</strong> termine en quelques secondes (puces électroniques), alors que le <strong>HDD</strong> met beaucoup plus de temps à déplacer son bras mécanique !";

  m4SpeedDone = true;
  checkM4Unlock();
}

function runShockTest() {
  const cardHdd = document.getElementById("card-hdd");
  const cardSsd = document.getElementById("card-ssd");
  cardHdd.classList.remove("shock-alert");
  cardSsd.classList.remove("shock-safe");
  void cardHdd.offsetWidth;
  cardHdd.classList.add("shock-alert");
  cardSsd.classList.add("shock-safe");

  document.getElementById("duel-log").innerHTML =
    "💥 <strong>Résultat du Test de choc :</strong> En cas de chute, le bras mécanique du <strong>HDD</strong> risque de rayer le plateau (perte de données !). Le <strong>SSD</strong> n'a aucune pièce mobile : il résiste sans problème !";

  m4ShockDone = true;
  checkM4Unlock();
}

function init() {
  document.getElementById("btn-test-speed").addEventListener("click", runSpeedTest);
  document.getElementById("btn-test-shock").addEventListener("click", runShockTest);
}

return { init };
})();
