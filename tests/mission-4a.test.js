const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const directory = path.join(__dirname, "..", "activites", "activite-4a-capteurs-logiques");
const files = [
  "etape-1-signal-tor.js",
  "etape-2-capteurs.js",
  "etape-3-cablage.js",
  "etape-4-programmation.js"
];

function createSteps() {
  const elements = new Map();
  const unlocked = new Set();
  const completed = new Set();
  const timers = [];
  function element() {
    const classes = new Set();
    const listeners = {};
    return {
      value: "", className: "", textContent: "", innerHTML: "", attributes: {},
      classList: {
        add: (...names) => names.forEach((name) => classes.add(name)),
        toggle(name, enabled) { if (enabled) classes.add(name); else classes.delete(name); }
      },
      setAttribute(name, value) { this.attributes[name] = value; },
      addEventListener(type, callback) { listeners[type] = callback; },
      click() { listeners.click(); }
    };
  }
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, element());
      return elements.get(id);
    }
  };
  const context = vm.createContext({
    window: {}, document,
    setInterval(callback) { timers.push(callback); },
    MissionEngine: {
      unlockLock(number) { unlocked.add(number); },
      completeLock(number) { completed.add(number); }
    }
  });
  for (const file of files) {
    vm.runInContext(fs.readFileSync(path.join(directory, file), "utf8"), context, { filename: file });
  }
  const steps = vm.runInContext("[Etape1SignalTor, Etape2Capteurs, Etape3Cablage, Etape4Programmation]", context);
  return { steps, actions: context.window, document, unlocked, completed, timers };
}

test("l'oscilloscope exige quatre basculements", () => {
  const { steps, document, unlocked, timers } = createSteps();
  steps[0].init();
  for (let i = 0; i < 3; i++) document.getElementById("tor-push-btn").click();
  assert.equal(unlocked.has(1), false);
  assert.equal(document.getElementById("tor-volt-val").textContent, "3,3 V");
  document.getElementById("tor-push-btn").click();
  timers[0]();
  assert.equal(document.getElementById("tor-volt-val").textContent, "0 V");
  assert.equal(unlocked.has(1), true);
  assert.ok(document.getElementById("oscillo-line").attributes.points);
});

test("la galerie exige quatre capteurs différents", () => {
  const { steps, actions, unlocked } = createSteps();
  steps[1].init();
  for (const id of ["btn", "pir", "ils", "ils"]) actions.toggleSensor(id);
  assert.equal(unlocked.has(2), false);
  actions.toggleSensor("line");
  assert.equal(unlocked.has(2), true);
});

test("le câblage rejette les erreurs et accepte P0, P1 ou P2 pour le signal", () => {
  for (const pin of ["P0", "P1", "P2"]) {
    const { steps, actions, document, unlocked } = createSteps();
    steps[2].init();
    actions.testWiring();
    assert.match(document.getElementById("wiring-feedback").textContent, /manque/);
    actions.selectSensorPin("VCC");
    actions.selectMbPin("GND");
    actions.testWiring();
    assert.match(document.getElementById("wiring-feedback").textContent, /court-circuit/);
    assert.equal(unlocked.has(3), false);
    actions.clearWires();
    for (const [sensor, board] of [["GND", "GND"], ["VCC", "3V"], ["SIG", pin]]) {
      actions.selectSensorPin(sensor);
      actions.selectMbPin(board);
    }
    actions.testWiring();
    assert.equal(unlocked.has(3), true);
    assert.match(document.getElementById("wiring-feedback").textContent, new RegExp(pin));
  }
});

test("le programme valide directement le cadenas seulement après les quatre cas et la bonne condition", () => {
  const { steps, actions, document, completed } = createSteps();
  for (const [id, value] of [["mc-p0", "0"], ["mc-p1", "0"], ["mc-op", "OU"], ["mc-then", "COEUR"], ["mc-else", "OK"]]) {
    document.getElementById(id).value = value;
  }
  steps[3].init();
  for (const pin of ["p0", "p1", "p0", "p1"]) actions.toggleM4Input(pin);
  assert.equal(completed.has(4), false);
  for (const [id, value] of [["mc-p0", "1"], ["mc-p1", "1"], ["mc-op", "ET"], ["mc-then", "ALARME"]]) {
    document.getElementById(id).value = value;
  }
  actions.updateM4Sim();
  assert.equal(completed.has(4), true);
});
