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
    removeAttribute() {},
    matches() { return false; },
    hasAttribute() { return false; },
    focus() {}
  };
  let activated = false;
  prof.bindAccess({
    badge: element, trigger: element, input: element, error: element, modal: element,
    submit: element, cancel: element, expected: "",
    isActive: () => activated,
    onActivate: () => { activated = true; },
    onDeactivate: () => { activated = false; }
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

test("l'ouverture attend l'adaptateur et la fermeture restaure le mode élève", () => {
  function element() {
    const listeners = {};
    return {
      listeners, textContent: "", style: {}, dataset: {},
      classList: { toggle() {}, contains() { return true; } },
      addEventListener(type, handler) { listeners[type] = handler; },
      click() { listeners.click?.({ target: this }); },
      matches() { return false; }, hasAttribute() { return false; },
      setAttribute() {}, removeAttribute() {}, focus() { this.focused = true; }
    };
  }
  const badge = element();
  const trigger = element();
  const input = element();
  const modal = element();
  const submit = element();
  const cancel = element();
  const error = element();
  const callbacks = [];
  const children = [];
  const documentEvents = [];
  const document = {
    activeElement: null,
    body: { appendChild(dialog) { children.push(dialog); } },
    dispatchEvent(event) { documentEvents.push(event.type); },
    createElement() {
      const dialog = element();
      const parts = {
        iframe: { contentWindow: {} },
        ".prof-demo-status": element(),
        "[data-demo-unlock]": element(),
        "[data-demo-quiz]": element(),
        "[data-demo-close]": element()
      };
      dialog.querySelector = (selector) => parts[selector];
      dialog.showModal = () => { dialog.open = true; };
      dialog.close = () => { dialog.open = false; dialog.listeners.close(); };
      dialog.remove = () => { children.splice(children.indexOf(dialog), 1); };
      return dialog;
    }
  };
  const window = {
    location: { protocol: "http:", hostname: "localhost", search: "", href: "http://localhost/mission", origin: "http://localhost" },
    addEventListener() {}, removeEventListener() {}
  };
  vm.runInNewContext(source, {
    window, document, URL, URLSearchParams, console, Event,
    localStorage: { getItem: () => "1" },
    setTimeout: (callback) => { callbacks.push(callback); return callbacks.length; },
    clearTimeout() {}
  });
  let active = false;
  let resumed = false;
  window.ProfMode.bindAccess({
    badge, trigger, input, modal, submit, cancel, error, expected: "prof",
    isActive: () => active, onActivate: () => { active = true; },
    onDeactivate: () => { active = false; }
  });
  callbacks.shift()();
  assert.equal(active, true);
  assert.equal(children.length, 0);
  window.ProfMode.bind({ resume: () => { resumed = true; } });
  assert.equal(children.length, 1);
  children[0].querySelector("[data-demo-close]").click();
  assert.equal(active, false);
  assert.equal(resumed, true);
  assert.deepEqual(documentEvents, ["prof-demo-closed"]);
  assert.equal(badge.focused, true);
  badge.click();
  trigger.click();
  assert.equal(active, true);
  assert.equal(children.length, 1);
});

function createManualAccess({ failToOpen = false, armTimeoutMs = 5000 } = {}) {
  function element() {
    const listeners = {};
    const classes = new Set();
    return {
      listeners, textContent: "", value: "", style: {}, dataset: {},
      classList: {
        toggle(name, enabled) { enabled ? classes.add(name) : classes.delete(name); },
        contains(name) { return classes.has(name); }
      },
      addEventListener(type, handler) { listeners[type] = handler; },
      click() { listeners.click?.({ target: this }); },
      matches() { return true; }, hasAttribute() { return false; },
      setAttribute() {}, removeAttribute() {}, focus() {}, select() {}
    };
  }
  const badge = element();
  const trigger = element();
  const input = element();
  const modal = element();
  const submit = element();
  const cancel = element();
  const error = element();
  const dialogs = [];
  const timers = new Map();
  let nextTimer = 0;
  const document = {
    activeElement: null,
    body: { appendChild(dialog) { dialogs.push(dialog); } },
    dispatchEvent() {},
    createElement() {
      const dialog = element();
      const parts = {
        iframe: { contentWindow: {} },
        ".prof-demo-status": element(),
        "[data-demo-unlock]": element(),
        "[data-demo-quiz]": element(),
        "[data-demo-close]": element()
      };
      dialog.querySelector = (selector) => parts[selector];
      dialog.showModal = () => {
        if (failToOpen) throw new Error("Ouverture impossible");
        dialog.open = true;
      };
      dialog.close = () => { dialog.open = false; };
      dialog.remove = () => { dialogs.splice(dialogs.indexOf(dialog), 1); };
      return dialog;
    }
  };
  const window = {
    location: { protocol: "https:", hostname: "example.test", search: "", href: "https://example.test/mission", origin: "https://example.test" },
    addEventListener() {}, removeEventListener() {}
  };
  vm.runInNewContext(source, {
    window, document, URL, URLSearchParams, Event,
    console: { error() {} },
    localStorage: { getItem: () => null },
    setTimeout: (callback, delay) => {
      const id = ++nextTimer;
      timers.set(id, { callback, delay });
      return id;
    },
    clearTimeout: (id) => timers.delete(id)
  });
  let active = false;
  window.ProfMode.bind({ resume() {} });
  window.ProfMode.bindAccess({
    badge, trigger, input, modal, submit, cancel, error, expected: "exemple",
    isActive: () => active, armTimeoutMs, onActivate: () => { active = true; },
    onDeactivate: () => { active = false; }
  });
  return {
    dialogs, modal, error, badge, trigger, input,
    advanceFiveSeconds() {
      for (const [id, timer] of timers) {
        if (timer.delay <= 5000) {
          timers.delete(id);
          timer.callback();
        }
      }
    },
    isActive: () => active,
    validate() {
      badge.click();
      trigger.click();
      input.value = "exemple";
      submit.click();
    }
  };
}

test("l'accès du moteur commun reste utilisable après cinq secondes", () => {
  const access = createManualAccess({ armTimeoutMs: null });
  access.badge.click();
  access.advanceFiveSeconds();
  assert.equal(access.trigger.disabled, false);
  access.trigger.click();
  assert.equal(access.modal.classList.contains("open"), true);

  const legacy = createManualAccess();
  legacy.badge.click();
  legacy.advanceFiveSeconds();
  assert.equal(legacy.trigger.disabled, true);
});

test("la validation par Entrée empêche l'activation du bouton de fermeture", () => {
  const access = createManualAccess();
  access.badge.click();
  access.trigger.click();
  access.input.value = "exemple";
  let prevented = false;
  access.input.listeners.keydown({
    key: "Enter",
    preventDefault() { prevented = true; }
  });
  assert.equal(prevented, true);
  assert.equal(access.dialogs.length, 1);
  assert.equal(access.dialogs[0].open, true);
});

test("une validation pendant la fermeture rouvre la démonstration", () => {
  const access = createManualAccess();
  access.validate();
  const previous = access.dialogs[0];
  previous.querySelector("[data-demo-close]").click();
  access.validate();
  assert.equal(access.dialogs.length, 1);
  previous.listeners.close();
  assert.equal(access.dialogs.length, 1);
  assert.notEqual(access.dialogs[0], previous);
  assert.equal(access.dialogs[0].open, true);
  assert.equal(access.isActive(), true);
});

test("une erreur d'ouverture est affichée sans activer le mode professeur", () => {
  const access = createManualAccess({ failToOpen: true });
  access.validate();
  assert.equal(access.dialogs.length, 0);
  assert.equal(access.isActive(), false);
  assert.equal(access.modal.classList.contains("open"), true);
  assert.equal(access.error.classList.contains("show"), true);
  assert.match(access.error.textContent, /Impossible d'ouvrir la démonstration/);
});
