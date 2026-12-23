const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const directory = path.join(__dirname, "..", "activites", "activite-5b-local-cloud-sobriete");
const files = [
  "etape-1-local-cloud.js",
  "etape-2-datacenter.js",
  "etape-3-sac-numerique.js",
  "etape-4-choix-stockage.js"
];

function createSteps() {
  const elements = new Map();
  const unlocked = new Set();
  const context = vm.createContext({
    window: {},
    document: {
      getElementById(id) {
        if (!elements.has(id)) {
          elements.set(id, {
            className: "",
            classList: { add() {} },
            textContent: "",
            innerHTML: "",
            style: {}
          });
        }
        return elements.get(id);
      }
    },
    MissionEngine: { unlockLock(number) { unlocked.add(number); } }
  });
  for (const file of files) {
    vm.runInContext(fs.readFileSync(path.join(directory, file), "utf8"), context, { filename: file });
  }
  const steps = vm.runInContext("[Etape1LocalCloud, Etape2Datacenter, Etape3SacNumerique, Etape4ChoixStockage]", context);
  return { steps, actions: context.window, unlocked };
}

test("l'étape local-cloud attend les trois manipulations", () => {
  const { steps, actions, unlocked } = createSteps();
  steps[0].init();
  actions.setM1Mode("cloud");
  actions.toggleM1Net();
  assert.equal(unlocked.has(1), false);
  actions.triggerM1Share();
  assert.equal(unlocked.has(1), true);
});

test("le datacenter attend cinq zones différentes", () => {
  const { steps, actions, unlocked } = createSteps();
  steps[1].init();
  for (const id of ["servers", "power", "cooling", "network"]) actions.inspectDcZone(id);
  actions.inspectDcZone("network");
  assert.equal(unlocked.has(2), false);
  actions.inspectDcZone("privacy");
  assert.equal(unlocked.has(2), true);
});

test("le sac numérique attend une réponse correcte pour chaque élément", () => {
  const { steps, actions, unlocked } = createSteps();
  steps[2].init();
  for (const [id, action] of [[1, "delete"], [2, "delete"], [3, "archive"], [4, "keep"], [5, "delete"], [6, "delete"]]) {
    actions.pickBagAction(id, action);
  }
  actions.pickBagAction(7, "delete");
  assert.equal(unlocked.has(3), false);
  actions.pickBagAction(7, "keep");
  assert.equal(unlocked.has(3), true);
});

test("les quatre situations doivent être correctement arbitrées", () => {
  const { steps, actions, unlocked } = createSteps();
  steps[3].init();
  for (const [id, action] of [[1, "local"], [2, "cloud"], [3, "local_priv"]]) actions.pickM4Case(id, action);
  actions.pickM4Case(4, "local");
  assert.equal(unlocked.has(4), false);
  actions.pickM4Case(4, "cloud");
  assert.equal(unlocked.has(4), true);
});
