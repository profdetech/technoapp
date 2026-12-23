const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

test("les vignettes gardent le niveau et le type sans badge de code mission", () => {
  const grid = { innerHTML: "" };
  const count = { textContent: "" };
  const elements = { "activities-grid": grid, "results-count": count };
  const context = vm.createContext({
    document: {
      getElementById: (id) => elements[id],
      querySelectorAll: () => [],
      addEventListener: () => {}
    },
    StorageManager: { getProgress: () => null },
    UI: { escapeHtml: (value) => String(value) }
  });
  const source = fs.readFileSync(path.join(__dirname, "..", "shared", "js", "portal.js"), "utf8");
  vm.runInContext(source, context);
  context.activities = [
    { id: "activite-4a", code: "4A", titre: "Mission 4A", niveau: "4ème", type: "Mission", description: "", path: "#" },
    { id: "activite-5g", code: "5G", titre: "Mission 5G", niveau: "5ème", type: "Mission", description: "", path: "#" }
  ];

  vm.runInContext("renderActivities(activities)", context);

  assert.doesNotMatch(grid.innerHTML, /badge-code/);
  assert.equal((grid.innerHTML.match(/badge-level/g) || []).length, 2);
  assert.equal((grid.innerHTML.match(/badge-type/g) || []).length, 2);
  assert.match(grid.innerHTML, /Mission 4A/);
  assert.match(grid.innerHTML, /Mission 5G/);
  assert.equal(count.textContent, "2 activités");
});
