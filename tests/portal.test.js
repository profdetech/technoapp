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

test("le badge bêta dépend du statut et reste distinct de la progression", () => {
  const grid = { innerHTML: "" };
  const warnings = [];
  const context = vm.createContext({
    document: {
      getElementById: (id) => id === "activities-grid" ? grid : null,
      querySelectorAll: () => [],
      addEventListener: () => {}
    },
    StorageManager: { getProgress: (id) => id === "beta" ? { completed: true, score: 3, total: 4 } : null },
    UI: { escapeHtml: (value) => String(value) },
    console: { warn: (...args) => warnings.push(args) }
  });
  const source = fs.readFileSync(path.join(__dirname, "..", "shared", "js", "portal.js"), "utf8");
  vm.runInContext(source, context);
  context.activities = [
    { id: "beta", statut: "beta", titre: "Bêta", niveau: "4ème", type: "Mission", description: "", path: "#" },
    { id: "stable", statut: "stable", titre: "Stable", niveau: "4ème", type: "Mission", description: "", path: "#" },
    { id: "absent", titre: "Absent", niveau: "4ème", type: "Mission", description: "", path: "#" },
    { id: "inconnu", statut: "invalide", titre: "Inconnu", niveau: "4ème", type: "Mission", description: "", path: "#" }
  ];

  vm.runInContext("renderActivities(activities)", context);

  const cards = grid.innerHTML.split('<article class="activity-card">').slice(1);
  assert.equal(cards.length, 4);
  assert.match(cards[0], /class="media-badge badge-beta">Bêta<\/span>/);
  assert.match(cards[0], /✅ Terminé \(3\/4\)/);
  assert.doesNotMatch(cards[1], /badge-beta/);
  assert.match(cards[2], /badge-beta/);
  assert.match(cards[3], /badge-beta/);
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0][1], "inconnu");
  assert.equal(warnings[0][2], "invalide");
});

test("le catalogue initialise les quatre portails avec toutes les missions en bêta", async () => {
  const root = path.join(__dirname, "..");
  const catalog = JSON.parse(fs.readFileSync(path.join(root, "catalog.json"), "utf8"));
  const source = fs.readFileSync(path.join(root, "shared", "js", "portal.js"), "utf8");
  assert.ok(catalog.activites.length > 0);
  assert.ok(catalog.activites.every((activity) => activity.statut === "beta"));

  for (const [page, level] of [["index.html", ""], ["index3.html", "3ème"], ["index4.html", "4ème"], ["index5.html", "5ème"]]) {
    const html = fs.readFileSync(path.join(root, page), "utf8");
    assert.match(html, /shared\/js\/portal\.js/);
    assert.match(html, /shared\/css\/portal\.css/);
    if (level) assert.ok(html.includes(`data-fixed-level="${level}"`));

    const grid = { innerHTML: "" };
    const count = { textContent: "" };
    const select = () => ({ appendChild: () => {} });
    const elements = { "activities-grid": grid, "results-count": count, "level-filter": select(), "theme-filter": select() };
    const context = vm.createContext({
      document: {
        body: { dataset: { fixedLevel: level } },
        getElementById: (id) => elements[id],
        createElement: () => ({}),
        querySelectorAll: () => [],
        addEventListener: () => {}
      },
      fetch: async () => ({ json: async () => catalog }),
      StorageManager: { getProgress: () => null },
      UI: { escapeHtml: (value) => String(value) }
    });
    vm.runInContext(source, context);
    await vm.runInContext("initPortal()", context);

    const expected = catalog.activites.filter((activity) => !level || activity.niveau === level).length;
    assert.equal((grid.innerHTML.match(/badge-beta/g) || []).length, expected, page);
    assert.equal((grid.innerHTML.match(/activity-card/g) || []).length, expected, page);
  }
});
