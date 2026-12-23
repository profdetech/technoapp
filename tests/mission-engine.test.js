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

test("les configurations de 5B et du modèle respectent le contrat commun", () => {
  for (const activity of ["activite-5b-local-cloud-sobriete", "_template-mission"]) {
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
