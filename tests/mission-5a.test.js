const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const directory = path.join(__dirname, "..", "activites", "activite-5a-stockage-numerique");
const config = JSON.parse(fs.readFileSync(path.join(directory, "data.json"), "utf8"));
const files = [
  "etape-1-volumes-labo.js",
  "etape-2-frise.js",
  "etape-3-evolution.js",
  "etape-4-duel.js",
  "etape-5-conseiller.js"
];

function createSteps() {
  const elements = new Map();
  const unlocked = new Set();
  const element = (dataset = {}) => {
    const classes = new Set();
    const listeners = {};
    return {
      dataset, style: {}, textContent: "", innerHTML: "",
      classList: {
        add: (...names) => names.forEach((name) => classes.add(name)),
        remove: (...names) => names.forEach((name) => classes.delete(name)),
        contains: (name) => classes.has(name)
      },
      addEventListener: (type, callback) => { listeners[type] = callback; },
      trigger: (type, event = {}) => listeners[type](event)
    };
  };
  const tabs = ["hdd", "usb", "sd"].map((evo) => element({ evo }));
  const modern = [element({ modMb: "32000", modLabel: "Clé USB" })];
  const old = [element({ old: "k7" })];
  const groups = {
    ".evo-tab-btn": tabs,
    "#m3-tower-mod .choice-btn": modern,
    "#m3-tower-old .choice-btn": old
  };
  const context = vm.createContext({
    window: {},
    document: {
      getElementById(id) {
        if (!elements.has(id)) elements.set(id, element());
        return elements.get(id);
      },
      querySelectorAll: (selector) => groups[selector] || []
    },
    UI: { escapeHtml: (value) => value },
    MissionEngine: { unlockLock(number) { unlocked.add(number); } },
    requestAnimationFrame: (callback) => callback()
  });
  for (const file of files) {
    vm.runInContext(fs.readFileSync(path.join(directory, file), "utf8"), context, { filename: file });
  }
  const steps = vm.runInContext("[Etape1Volumes, Etape2Frise, Etape3Evolution, Etape4Duel, Etape5Conseiller]", context);
  return { steps, actions: context.window, document: context.document, tabs, old, unlocked };
}

test("les volumes nécessitent cinq unités et deux supports dont un ancien", () => {
  const { steps, actions, document, unlocked } = createSteps();
  steps[0].init(config);
  for (const unit of config.units) actions.revealUnit(unit.id);
  actions.pickLabSup("cd");
  actions.modFile("doc", 1);
  actions.pickLabSup("usb32");
  actions.modFile("doc", 1);
  assert.equal(unlocked.has(1), false);
  actions.pickLabSup("k7");
  actions.modFile("photo", 1);
  assert.equal(document.getElementById("m1-lab-alert").classList.contains("show"), true);
  assert.equal(unlocked.has(1), true);
});

test("la frise exige cinq supports dont la cassette et le disque dur", () => {
  const { steps, actions, unlocked } = createSteps();
  steps[1].init(config);
  for (const id of ["perfo", "ramac", "k7", "disquette", "cd"]) actions.inspectSupport(id);
  assert.equal(unlocked.has(2), false);
  actions.inspectSupport("hdd");
  assert.equal(unlocked.has(2), true);
});

test("l'évolution exige trois familles explorées et une comparaison", () => {
  const { steps, actions, tabs, old, unlocked } = createSteps();
  steps[2].init(config);
  for (const tab of tabs) {
    tab.trigger("click");
    actions.setM3Step(1);
  }
  assert.equal(unlocked.has(3), false);
  old[0].trigger("click");
  assert.equal(unlocked.has(3), true);
});

test("le duel exige le lancement des deux tests", () => {
  const { steps, document, unlocked } = createSteps();
  steps[3].init();
  document.getElementById("btn-test-speed").trigger("click");
  assert.equal(unlocked.has(4), false);
  document.getElementById("btn-test-shock").trigger("click");
  assert.equal(unlocked.has(4), true);
});

test("le conseiller exige cinq réponses correctes", () => {
  const { steps, actions, unlocked } = createSteps();
  steps[4].init(config);
  for (const item of config.conseillerCases.slice(0, -1)) actions.pickM5Case(item.id, item.answer);
  const last = config.conseillerCases.at(-1);
  actions.pickM5Case(last.id, config.conseillerChoices.find((choice) => choice.id !== last.answer).id);
  assert.equal(unlocked.has(5), false);
  actions.pickM5Case(last.id, last.answer);
  assert.equal(unlocked.has(5), true);
});
