const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "shared", "js", "prof-mode.js"), "utf8");

function createProfMode({ hostname = "127.0.0.1", enabled = false, search = "" } = {}) {
  const data = new Map(enabled ? [["antigravity_prof_local", "1"]] : []);
  const localStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key)
  };
  const callbacks = [];
  const window = { location: { protocol: "http:", hostname, search } };
  vm.runInNewContext(source, {
    window, localStorage, URLSearchParams, console,
    setTimeout: (callback) => { callbacks.push(callback); return callbacks.length; },
    clearTimeout: () => {}
  });
  return { prof: window.ProfMode, callbacks };
}

function bindAccess(prof) {
  const element = {
    textContent: "",
    classList: { toggle() {} },
    addEventListener() {},
    setAttribute() {},
    removeAttribute() {}
  };
  let activated = false;
  prof.bindAccess({
    badge: element, trigger: element, input: element, error: element, modal: element,
    submit: element, cancel: element, expected: "",
    isActive: () => activated,
    onActivate: () => { activated = true; }
  });
  return () => activated;
}

test("le mode local s'active pour la mission sans mot de passe", () => {
  const { prof, callbacks } = createProfMode({ enabled: true });
  const activated = bindAccess(prof);
  assert.equal(activated(), false);
  callbacks.forEach((callback) => callback());
  assert.equal(activated(), true);
  assert.equal(prof.isLocalDebugSession(), true);
});

test("le choix reste local et s'applique aux missions rechargées", () => {
  const { prof } = createProfMode({ enabled: true });
  prof.setLocalDebug(false);
  assert.equal(prof.isLocalDebug(), false);
  assert.equal(prof.isLocalDebugSession(), true);

  const remote = createProfMode({ hostname: "exemple.github.io", enabled: true });
  const activated = bindAccess(remote.prof);
  remote.callbacks.forEach((callback) => callback());
  assert.equal(remote.prof.isLocalDebugSession(), false);
  assert.equal(activated(), false);
  assert.throws(() => remote.prof.setLocalDebug(true), /serveur local/);
});

test("une démonstration isolée ne lance pas l'accès professeur automatique", () => {
  const { prof, callbacks } = createProfMode({ enabled: true, search: "?prof-demo=1" });
  const activated = bindAccess(prof);
  callbacks.forEach((callback) => callback());
  assert.equal(activated(), false);
});
