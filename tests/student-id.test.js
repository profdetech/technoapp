const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function createForm() {
  function element() {
    const listeners = {};
    return {
      value: "", textContent: "", style: {}, attributes: {}, disabled: false,
      addEventListener(type, handler) { listeners[type] = handler; },
      dispatch(type, event = {}) { listeners[type]?.(event); },
      setAttribute(name, value) { this.attributes[name] = value; },
      focus() { this.focused = true; }
    };
  }
  const input = element();
  const counter = element();
  const error = element();
  error.textContent = "Format invalide";
  const button = element();
  const example = element();
  const gate = {
    dataset: { example: "AB12" },
    querySelector(selector) {
      return {
        ".start-progress-info": null,
        "#start-id-example": example,
        "#start-student-id": input
      }[selector];
    }
  };
  const elements = {
    "start-gate": gate,
    "start-student-id": input,
    "start-id-counter": counter,
    "start-id-error": error,
    "btn-start-mission": button
  };
  const document = { getElementById: (id) => elements[id] };
  const context = vm.createContext({ document });
  for (const file of ["mission-core.js", "student-id.js"]) {
    const source = fs.readFileSync(path.join(__dirname, "..", "shared", "js", file), "utf8");
    vm.runInContext(source, context);
  }
  const started = [];
  context.onStart = (id) => started.push(id);
  vm.runInContext("StudentId.bind(onStart)", context);
  return { input, counter, error, button, started };
}

test("PROF normalisé est réservé et le formulaire redevient valide", () => {
  const { input, error, button, started } = createForm();
  input.value = "próf";
  input.dispatch("input");
  assert.equal(input.value, "PROF");
  assert.equal(button.disabled, true);
  assert.equal(input.attributes["aria-invalid"], "true");
  assert.equal(error.textContent, "Cet identifiant est réservé au mode professeur.");
  assert.equal(error.style.display, "block");
  input.dispatch("keydown", { key: "Enter" });
  assert.deepEqual(started, []);

  input.value = "ab12";
  input.dispatch("input");
  assert.equal(button.disabled, false);
  assert.equal(error.style.display, "none");
  input.dispatch("keydown", { key: "Enter" });
  assert.deepEqual(started, ["AB12"]);
});

test("le démarrage revérifie une valeur modifiée sans événement input", () => {
  const { input, error, button, started } = createForm();
  input.value = "AB12";
  input.dispatch("input");
  input.value = "prof";
  button.dispatch("click");
  assert.deepEqual(started, []);
  assert.equal(button.disabled, true);
  assert.equal(error.textContent, "Cet identifiant est réservé au mode professeur.");
  assert.equal(input.focused, true);
});

test("les écrans d'identification importés conservent leur formulaire jusqu'à l'adaptation commune", () => {
  const gate = {
    dataset: { example: "AB12", sharedForm: "false" },
    innerHTML: "formulaire source"
  };
  const context = vm.createContext({
    document: { getElementById: (id) => id === "start-gate" ? gate : null }
  });
  const source = fs.readFileSync(path.join(__dirname, "..", "shared", "js", "student-id.js"), "utf8");
  vm.runInContext(source, context);

  assert.equal(gate.innerHTML, "formulaire source");
});
