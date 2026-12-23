const Etape3Cablage = (() => {
/* --- Mission 3 : Atelier de câblage PIR --- */
const sensorCoords = {
  GND: { x: 188, y: 177, color: "#1e293b" },
  VCC: { x: 188, y: 203, color: "#dc2626" },
  SIG: { x: 188, y: 229, color: "#eab308" }
};
const mbCoords = {
  P0: { x: 475, y: 244 },
  P1: { x: 525, y: 244 },
  P2: { x: 575, y: 244 },
  "3V": { x: 625, y: 244 },
  GND: { x: 675, y: 244 }
};

let selectedSensorPin = null;
let wires = {};

function initWiringLeds() {
  let html = "";
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      html += `<rect x="${532 + c * 20}" y="${90 + r * 18}" width="8" height="10" rx="2" fill="#334155"/>`;
    }
  }
  document.getElementById("wiring-mb-leds").innerHTML = html;
}

window.selectSensorPin = (pin) => {
  selectedSensorPin = pin;
  document.getElementById("wiring-hint").textContent =
    `🔌 Borne ${pin} sélectionnée ! Clique maintenant sur une broche de la micro:bit (P0, P1, P2, 3V ou GND).`;
};

window.selectMbPin = (mbPin) => {
  if (!selectedSensorPin) {
    document.getElementById("wiring-hint").textContent =
      "👆 Clique d'abord sur une borne du capteur PIR à gauche (GND, VCC ou SIG) !";
    return;
  }
  wires[selectedSensorPin] = mbPin;
  selectedSensorPin = null;
  document.getElementById("wiring-hint").textContent =
    "✅ Fil tracé ! Continue avec les autres bornes puis clique sur « Tester le câblage ».";
  drawWires();
};

function drawWires() {
  const layer = document.getElementById("wires-layer");
  layer.innerHTML = Object.entries(wires)
    .map(([sPin, mPin]) => {
      const p1 = sensorCoords[sPin];
      const p2 = mbCoords[mPin];
      const midX = (p1.x + p2.x) / 2;
      return `<path d="M ${p1.x} ${p1.y} C ${midX} ${p1.y}, ${midX} ${p2.y + 55}, ${p2.x} ${p2.y}"
        fill="none" stroke="${p1.color}" stroke-width="5" stroke-linecap="round"/>`;
    })
    .join("");
}

window.clearWires = () => {
  wires = {};
  selectedSensorPin = null;
  document.getElementById("pir-led").setAttribute("fill", "#475569");
  document.getElementById("wiring-feedback").className = "wiring-feedback";
  document.getElementById("wiring-hint").textContent =
    "👆 Clique sur une borne du capteur PIR (à gauche), puis sur une broche de la micro:bit (à droite).";
  drawWires();
};

window.testWiring = () => {
  const fb = document.getElementById("wiring-feedback");
  if (wires.VCC === "GND" || wires.GND === "3V") {
    fb.className = "wiring-feedback show err";
    fb.textContent =
      "💥 Attention court-circuit ! Ne relie jamais VCC (+3V) et GND (0V) à l'envers ! Efface les fils et recommence.";
    document.getElementById("pir-led").setAttribute("fill", "#ef4444");
    return;
  }
  if (!wires.GND || !wires.VCC || !wires.SIG) {
    fb.className = "wiring-feedback show warn";
    fb.textContent = "⚠️ Il manque encore des fils ! Les 3 bornes (GND, VCC et SIG) doivent être reliées.";
    return;
  }
  const okGnd = wires.GND === "GND";
  const okVcc = wires.VCC === "3V";
  const okSig = ["P0", "P1", "P2"].includes(wires.SIG);

  if (okGnd && okVcc && okSig) {
    fb.className = "wiring-feedback show ok";
    fb.textContent = `✅ Bravo ! Câblage parfait : GND → GND, VCC → 3V et SIG → ${wires.SIG}. La LED du capteur s'allume !`;
    document.getElementById("pir-led").setAttribute("fill", "#4ade80");

    const chk = document.getElementById("m3-chk-wire");
    chk.classList.add("ok");
    chk.textContent = "✅ Câblage validé sans erreur";
    MissionEngine.unlockLock(3);
  } else {
    fb.className = "wiring-feedback show err";
    fb.textContent =
      "❌ Erreur de branchement ! Vérifie : GND sur GND, VCC sur 3V et SIG sur P0, P1 ou P2.";
  }
};

function init() {
  initWiringLeds();
}

return { init };
})();
