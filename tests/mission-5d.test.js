const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const directory = path.join(__dirname, "..", "activites", "activite-5d-sauvegarde-securite");
const files = [
  "etape-1-emplacements.js", "etape-2-operations.js", "etape-3-risques.js",
  "etape-4-strategies.js", "etape-5-incidents.js"
];

function createSteps() {
  const elements = new Map();
  const unlocked = new Set();
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, {
        textContent: "", innerHTML: "", style: {}, className: "",
        classList: { add() {}, remove() {} }
      });
      return elements.get(id);
    }
  };
  const context = vm.createContext({
    window: {}, document,
    MissionEngine: { unlockLock(number) { unlocked.add(number); }, isLockSolved() { return false; } }
  });
  for (const file of files) {
    vm.runInContext(fs.readFileSync(path.join(directory, file), "utf8"), context, { filename: file });
  }
  vm.runInContext("Etape1Emplacements.init(); Etape2Operations.init(); Etape3Risques.init(); Etape4Strategies.init(); Etape5Incidents.init();", context);
  return { actions: context.window, document, unlocked };
}

test("les quatre lieux et les trois enquêtes sont nécessaires au premier cadenas", () => {
  const { actions, document, unlocked } = createSteps();
  for (const id of ["pc_local", "usb", "ent"]) actions.revealM1Place(id);
  for (const [id, choice] of [[1, "b"], [2, "a"], [3, "a"]]) actions.pickM1Case(id, choice);
  actions.revealM1Place("temp");
  assert.equal(unlocked.has(1), false);
  assert.match(document.getElementById("m1-chk-cases").textContent, /2 \/ 3/);
  actions.pickM1Case(3, "b");
  assert.equal(unlocked.has(1), true);
});

test("les trois opérations sont distinctes et toutes nécessaires au deuxième cadenas", () => {
  const { actions, document, unlocked } = createSteps();
  actions.runFileOp("move");
  assert.match(document.getElementById("m2-ops-status").innerHTML, /1 seul exemplaire/);
  actions.runFileOp("copy_local");
  assert.match(document.getElementById("m2-ops-status").innerHTML, /même disque dur/);
  assert.equal(unlocked.has(2), false);
  actions.runFileOp("backup");
  assert.match(document.getElementById("m2-ops-status").innerHTML, /support indépendant/);
  assert.equal(unlocked.has(2), true);
});

test("le diagnostic exige cinq risques et quatre réponses correctes", () => {
  const { actions, unlocked } = createSteps();
  for (const risk of ["panne", "perte", "suppr", "virus", "mdp"]) actions.revealM3Risk(risk);
  for (const [id, choice] of [[1, "panne"], [2, "suppr"], [3, "virus"], [4, "panne"]]) {
    actions.pickM3Diag(id, choice);
  }
  assert.equal(unlocked.has(3), false);
  actions.pickM3Diag(4, "perte");
  assert.equal(unlocked.has(3), true);
});

test("l'audit exige cinq évaluations correctes", () => {
  const { actions, unlocked } = createSteps();
  for (const [id, choice] of [[1, "risk"], [2, "safe"], [3, "risk"], [4, "safe"], [5, "safe"]]) {
    actions.pickM4Audit(id, choice);
  }
  assert.equal(unlocked.has(4), false);
  actions.pickM4Audit(5, "risk");
  assert.equal(unlocked.has(4), true);
});

test("le simulateur exige une catastrophe puis quatre incidents survécus avec une même stratégie", () => {
  const { actions, document, unlocked } = createSteps();
  actions.triggerSimIncident("pc_crash");
  assert.match(document.getElementById("sim-verdict-box").innerHTML, /CATASTROPHE/);
  actions.toggleSimSupport("ent");
  for (const incident of ["usb_lost", "pc_crash", "acc_del"]) actions.triggerSimIncident(incident);
  assert.equal(unlocked.has(5), false);
  actions.toggleSimSupport("usb");
  assert.match(document.getElementById("sim-current-score").textContent, /0 \/ 4/);
  for (const incident of ["usb_lost", "pc_crash", "acc_del", "virus_pc"]) actions.triggerSimIncident(incident);
  assert.equal(unlocked.has(5), true);
  assert.match(document.getElementById("sim-verdict-box").innerHTML, /RÉCUPÉRÉ/);
});

test("survivre aux quatre incidents ne suffit pas sans catastrophe observée", () => {
  const { actions, unlocked } = createSteps();
  actions.toggleSimSupport("ent");
  for (const incident of ["usb_lost", "pc_crash", "acc_del", "virus_pc"]) actions.triggerSimIncident(incident);
  assert.equal(unlocked.has(5), false);
  actions.toggleSimSupport("ent");
  actions.triggerSimIncident("pc_crash");
  assert.equal(unlocked.has(5), true);
});
