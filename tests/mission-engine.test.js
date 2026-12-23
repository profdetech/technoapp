const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const source = fs.readFileSync(path.join(root, "shared", "js", "mission-engine.js"), "utf8");
const context = vm.createContext({ window: {}, StudentId: { sanitize: (value) => value } });
vm.runInContext(`${source}\nthis.engine = MissionEngine;`, context);
const { validateConfig } = context.engine;
const loadConfig = (activity) => JSON.parse(fs.readFileSync(path.join(root, "activites", activity, "data.json"), "utf8"));

test("les configurations des missions migrées et du modèle respectent le contrat commun", () => {
  for (const activity of ["activite-4a-capteurs-logiques", "activite-5a-stockage-numerique", "activite-5b-local-cloud-sobriete", "activite-5c-poids-fichiers", "activite-5d-sauvegarde-securite", "activite-3d-serre-automatisee", "_template-mission"]) {
    assert.doesNotThrow(() => validateConfig(loadConfig(activity)));
  }
});

test("le quiz final est distinct des huit cadenas d'activité au maximum", () => {
  const config = loadConfig("_template-mission");
  config.cadenas = {};
  config.etapes = ["Quiz final"];
  assert.doesNotThrow(() => validateConfig(config));

  for (let number = 1; number <= 8; number++) {
    config.cadenas[number] = { ...loadConfig("_template-mission").cadenas["1"] };
  }
  config.etapes = [...Array(8).fill("Activité"), "Quiz final"];
  assert.doesNotThrow(() => validateConfig(config));

  config.cadenas["9"] = { ...config.cadenas["1"] };
  config.etapes.unshift("Activité supplémentaire");
  assert.throws(() => validateConfig(config), /étapes invalides/);
});

test("les réponses et identifiants de quiz doivent être cohérents avec le bilan", () => {
  const config = loadConfig("_template-mission");
  config.quiz[1].id = config.quiz[0].id;
  assert.throws(() => validateConfig(config), /question de quiz invalide/);
  config.quiz[1].id = 1;
  config.quiz[0].ans = config.quiz[0].opts.length;
  assert.throws(() => validateConfig(config), /question de quiz invalide/);

  config.quiz = Array.from({ length: 16 }, (_, id) => ({ ...config.quiz[1], id }));
  assert.doesNotThrow(() => validateConfig(config));
  config.quiz.push({ ...config.quiz[0], id: 16 });
  assert.throws(() => validateConfig(config), /1 à 16 questions/);
});

test("un cadenas invalide est rejeté au lieu de démarrer partiellement", () => {
  const config = loadConfig("_template-mission");
  config.cadenas["1"].ans = -1;
  assert.throws(() => validateConfig(config), /QCM du cadenas 1 invalide/);
  config.cadenas["1"] = { type: "validation", attente: "Valide", suivant: "Suivre", ok: "Bravo" };
  assert.doesNotThrow(() => validateConfig(config));
  delete config.cadenas["2"];
  assert.throws(() => validateConfig(config), /cadenas doivent être numérotés/);
});

test("la configuration chargée est transmise à l'initialisation des simulateurs", async () => {
  const config = loadConfig("activite-5a-stockage-numerique");
  let received;
  const elements = new Map();
  const scope = vm.createContext({
    window: {},
    document: {
      getElementById(id) {
        if (!elements.has(id)) elements.set(id, { style: {}, addEventListener() {} });
        return elements.get(id);
      }
    },
    fetch: async () => ({ ok: true, json: async () => config }),
    StudentId: { sanitize: (value) => value, bind() {} },
    MissionCore: { renderStepper() {} },
    UI: { escapeHtml: (value) => value },
    capture: (value) => { received = value; }
  });
  const instrumented = source.replace("return { start, unlockLock, isLockSolved, completeLock, validateConfig };", `
    window.testInit = () => {
      activityOptions = { initActivity: capture };
      initLocks = () => {};
      prepareShuffledQuiz = () => {};
      renderQuizQ = () => {};
      initProfMode = () => {};
      return initMission();
    };
    return { start, unlockLock, isLockSolved, completeLock, validateConfig };
  `);
  vm.runInContext(instrumented, scope);
  await scope.window.testInit();
  assert.equal(received, config);
});

test("un ancien score reste visible jusqu'au prochain bilan", () => {
  let saved = { completed: true, score: 7, total: 10, percent: 70 };
  const scope = vm.createContext({
    window: {},
    StudentId: { sanitize: (value) => value },
    StorageManager: {
      getProgress: () => saved,
      saveProgress: (_, result) => { saved = result; }
    }
  });
  const instrumented = source.replace("return { start, unlockLock, isLockSolved, completeLock, validateConfig };", `
    window.testSave = (student, result) => {
      config = { id: "mission" };
      missionStarted = true;
      currentStudentId = student;
      lockSolved[1] = true;
      saveMissionProgress(result);
    };
    return { start, unlockLock, isLockSolved, completeLock, validateConfig };
  `);
  vm.runInContext(instrumented, scope);
  scope.window.testSave("T5A1");
  assert.equal(saved.completed, true);
  assert.equal(saved.score, 7);
  assert.equal(saved.completedLocks[0], 1);
  scope.window.testSave("T5A2");
  assert.equal(saved.score, 7);
  scope.window.testSave("T5A2", { completed: true, score: 9, total: 10, percent: 90 });
  assert.equal(saved.score, 9);
  assert.equal(saved.legacyResult, undefined);
});

test("les confirmations facultatives protègent la génération et la réinitialisation", async () => {
  const config = loadConfig("activite-5c-poids-fichiers");
  const elements = new Map();
  let allowed = false;
  let generated = 0;
  let cleared = 0;
  let reloaded = 0;
  const scope = vm.createContext({
    window: { location: { reload() { reloaded++; } } },
    document: {
      getElementById(id) {
        if (!elements.has(id)) elements.set(id, {
          style: {}, classList: { add() {}, remove() {} },
          addEventListener(type, callback) { this[type] = callback; }
        });
        return elements.get(id);
      }
    },
    fetch: async () => ({ ok: true, json: async () => config }),
    StudentId: { sanitize: (value) => value, bind() {} },
    StorageManager: { clearProgress() { cleared++; } },
    MissionCore: { renderStepper() {} },
    UI: { escapeHtml: (value) => value },
    confirmAction: () => allowed,
    generate: () => { generated++; }
  });
  const instrumented = source.replace("return { start, unlockLock, isLockSolved, completeLock, validateConfig };", `
    window.testInit = () => {
      activityOptions = { initActivity() {}, confirmGenerateCode: confirmAction, confirmRestartMission: confirmAction };
      initLocks = () => {};
      prepareShuffledQuiz = () => {};
      renderQuizQ = () => {};
      initProfMode = () => {};
      generateAndDisplayBilanCode = generate;
      return initMission();
    };
    return { start, unlockLock, isLockSolved, completeLock, validateConfig };
  `);
  vm.runInContext(instrumented, scope);
  await scope.window.testInit();
  await elements.get("btn-finish-generate-code").click();
  await elements.get("btn-restart-mission").click();
  assert.equal(generated, 0);
  assert.equal(cleared, 0);
  allowed = true;
  await elements.get("btn-finish-generate-code").click();
  await elements.get("btn-restart-mission").click();
  assert.equal(generated, 1);
  assert.equal(cleared, 1);
  assert.equal(reloaded, 1);
});

test("l'option de journalisation par fichier ne modifie pas les autres missions", () => {
  let sent;
  const scope = vm.createContext({
    window: { location: { pathname: "/activites/mission/index.html" } },
    StudentId: { sanitize: (value) => value },
    MissionCore: { sendSheetLog(options) { sent = options; } }
  });
  const instrumented = source.replace("return { start, unlockLock, isLockSolved, completeLock, validateConfig };", `
    window.testLog = (logging) => {
      config = { logging, missionId: "5C", titre: "Mission" };
      sendSheetLog("connexion", { idEleve: "T5C1" });
    };
    return { start, unlockLock, isLockSolved, completeLock, validateConfig };
  `);
  vm.runInContext(instrumented, scope);
  scope.window.testLog({ page: "fichier" });
  assert.equal(sent.payload.page, "index.html");
  scope.window.testLog({ titre: "Titre historique" });
  assert.equal(sent.title, "Titre historique");
  assert.equal(Object.hasOwn(sent.payload, "page"), false);
  scope.window.testLog({});
  assert.equal(sent.title, "Mission");
});
