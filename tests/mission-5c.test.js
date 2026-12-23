const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const directory = path.join(root, "activites", "activite-5c-poids-fichiers");
const config = JSON.parse(fs.readFileSync(path.join(directory, "data.json"), "utf8"));

function createSteps() {
  const elements = new Map();
  const groups = new Map();
  const unlocked = new Set();
  const completed = new Set();
  let selectedLab = null;
  const canvasContext = new Proxy({}, {
    get(target, key) {
      if (key === "createLinearGradient") return () => ({ addColorStop() {} });
      return target[key] || (() => {});
    }
  });
  function element(dataset = {}) {
    const listeners = {};
    const classes = new Set();
    return {
      dataset, style: {}, value: "", checked: false, disabled: false, width: 220, height: 130,
      className: "", textContent: "", innerHTML: "",
      classList: {
        add: (...names) => names.forEach((name) => classes.add(name)),
        remove: (...names) => names.forEach((name) => classes.delete(name)),
        toggle(name, enabled) { if (enabled) classes.add(name); else classes.delete(name); }
      },
      getContext: () => canvasContext,
      addEventListener(type, callback) { listeners[type] = callback; },
      dispatch(type) { if (listeners[type] && !this.disabled) listeners[type](); }
    };
  }
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, element());
      return elements.get(id);
    },
    querySelectorAll(selector) { return groups.get(selector) || []; },
    querySelector(selector) { return selector === 'input[name="labChallenge"]:checked' ? selectedLab : null; },
    createElement() { return element(); }
  };
  for (const [selector, key, values] of [
    [".unit-card", "unit", ["o", "ko", "mo", "go"]],
    [".file-choice-btn", "file", ["text", "audio", "photo", "video"]],
    [".order-item", "id", ["photo", "video", "texte", "musique"]]
  ]) groups.set(selector, values.map((value) => element({ [key]: value })));
  document.getElementById("photoDefSlider").value = "0";
  document.getElementById("videoDefSlider").value = "0";
  document.getElementById("videoDurSlider").value = "1";
  document.getElementById("jpegSlider").value = "4";
  for (const id of ["checkOrderBtn", "checkLabBtn", "checkCompMissionBtn"]) document.getElementById(id).disabled = true;
  const context = vm.createContext({
    document,
    MissionEngine: {
      unlockLock: (n) => unlocked.add(n),
      completeLock: (n) => completed.add(n),
      isLockSolved: (n) => completed.has(n)
    }
  });
  for (const file of ["etape-1-poids.js", "etape-2-definition.js", "etape-3-compression.js"]) {
    vm.runInContext(fs.readFileSync(path.join(directory, file), "utf8"), context, { filename: file });
  }
  vm.runInContext("Etape1Poids.init(); Etape2Definition.init(); Etape3Compression.init();", context);
  return { document, groups, unlocked, completed, selectLab: (value) => { selectedLab = { value }; } };
}

test("le classement exige trois unités et trois fichiers, puis l'ordre correct", () => {
  const { document, groups, unlocked, completed } = createSteps();
  groups.get(".unit-card")[1].dispatch("click");
  groups.get(".unit-card")[2].dispatch("click");
  groups.get(".file-choice-btn")[1].dispatch("click");
  assert.equal(unlocked.has(1), false);
  groups.get(".file-choice-btn")[2].dispatch("click");
  assert.equal(unlocked.has(1), true);
  for (const index of [0, 1, 2, 3]) groups.get(".order-item")[index].dispatch("click");
  document.getElementById("checkOrderBtn").dispatch("click");
  assert.equal(completed.has(1), false);
  document.getElementById("resetOrderBtn").dispatch("click");
  for (const index of [2, 0, 3, 1]) groups.get(".order-item")[index].dispatch("click");
  document.getElementById("checkOrderBtn").dispatch("click");
  assert.equal(completed.has(1), true);
});

test("le laboratoire exige une manipulation photo et une vidéo 4K d'au moins 60 minutes", () => {
  const { document, unlocked, completed, selectLab } = createSteps();
  document.getElementById("compRawBtn").dispatch("click");
  document.getElementById("modeVideoBtn").dispatch("click");
  document.getElementById("videoDefSlider").value = "3";
  document.getElementById("videoDurSlider").value = "59";
  document.getElementById("videoDurSlider").dispatch("input");
  assert.equal(unlocked.has(2), false);
  document.getElementById("videoDurSlider").value = "60";
  document.getElementById("videoDurSlider").dispatch("input");
  assert.equal(unlocked.has(2), true);
  selectLab("a");
  document.getElementById("checkLabBtn").dispatch("click");
  assert.equal(completed.has(2), false);
  selectLab("b");
  document.getElementById("checkLabBtn").dispatch("click");
  assert.equal(completed.has(2), true);
});

test("la compression exige les deux expériences et les deux choix corrects", () => {
  const { document, unlocked, completed } = createSteps();
  document.getElementById("toggleRleBtn").dispatch("click");
  assert.equal(unlocked.has(3), false);
  document.getElementById("jpegSlider").dispatch("input");
  assert.equal(unlocked.has(3), true);
  document.getElementById("compMatchA").value = "avec";
  document.getElementById("compMatchB").value = "avec";
  document.getElementById("checkCompMissionBtn").dispatch("click");
  assert.equal(completed.has(3), false);
  document.getElementById("compMatchA").value = "sans";
  document.getElementById("checkCompMissionBtn").dispatch("click");
  assert.equal(completed.has(3), true);
});

test("un ancien bilan 5C valide est repris avec ses réponses et ses cadenas forcés", () => {
  const context = vm.createContext({ window: {}, MissionEngine: { start() {} } });
  vm.runInContext(fs.readFileSync(path.join(root, "shared", "js", "mission-core.js"), "utf8"), context);
  vm.runInContext(fs.readFileSync(path.join(directory, "app.js"), "utf8"), context);
  const core = vm.runInContext("MissionCore", context);
  const code = core.buildBilanCode({
    missionId: "5C", idEleve: "T5C1", score: 6, nbQ: 8, dureeMin: 5,
    bitsStr: "10111110", forcedHex2: "05", jjhhmm: "010101", sel4: "AAAA"
  });
  let saved = { studentId: "T5C1", completed: true, completedLocks: [], score: 6, total: 8, bilanCode: code };
  context.StorageManager = { getProgress: () => saved, saveProgress: (_, value) => { saved = value; } };
  context.migrerAncienBilan(config);
  assert.deepEqual(Array.from(saved.completedLocks), [1, 2, 3]);
  assert.deepEqual(Array.from(saved.forcedLocks), [1, 3]);
  assert.equal(saved.percent, 75);
  assert.deepEqual(Array.from(saved.quizResults, (result) => result.ok), [true, false, true, true, true, true, true, false]);
  assert.equal(saved.bilanCode, code);

  const invalid = { studentId: "T5C1", completed: true, score: 5, total: 8, bilanCode: code };
  saved = invalid;
  context.migrerAncienBilan(config);
  assert.equal(saved, invalid);
});

test("les défis restent manipulables dans la démonstration professeur", () => {
  const elements = new Map();
  let options;
  const context = vm.createContext({
    MissionEngine: { start(value) { options = value; } },
    ProfMode: { isDemo: () => true },
    document: {
      getElementById(id) {
        if (!elements.has(id)) elements.set(id, {
          disabled: true, style: {}, classList: { add() {}, remove() {} }
        });
        return elements.get(id);
      }
    }
  });
  vm.runInContext(fs.readFileSync(path.join(directory, "app.js"), "utf8"), context);
  for (let number = 1; number <= 3; number++) options.onLockCompleted(number, true);
  for (const id of ["checkOrderBtn", "checkLabBtn", "checkCompMissionBtn"]) {
    assert.equal(elements.get(id).disabled, false);
  }
});
