const Etape1Volumes = (() => {
let unitsData = [];
let labSupports = [];
let labFiles = [];
const m1Visited = new Set();
let activeLabSup = null;
let labCounts = { doc: 0, photo: 0, song: 0, movie: 0, game: 0 };
const labTestedSupports = new Set();

const UNIT_SVGS = {
  o: `<svg width="42" height="42" viewBox="0 0 48 48"><rect x="6" y="6" width="36" height="36" rx="8" fill="#2563eb"/><text x="24" y="32" text-anchor="middle" fill="#fff" font-size="24" font-weight="800" font-family="sans-serif">A</text></svg>`,
  ko: `<svg width="42" height="42" viewBox="0 0 48 48"><rect x="9" y="5" width="30" height="38" rx="4" fill="#059669"/><line x1="15" y1="15" x2="33" y2="15" stroke="#fff" stroke-width="3"/><line x1="15" y1="23" x2="33" y2="23" stroke="#fff" stroke-width="3"/><line x1="15" y1="31" x2="26" y2="31" stroke="#fff" stroke-width="3"/></svg>`,
  mo: `<svg width="42" height="42" viewBox="0 0 48 48"><rect x="5" y="10" width="38" height="28" rx="5" fill="#d97706"/><circle cx="17" cy="20" r="4" fill="#fff"/><path d="M9 34 L19 24 L27 31 L33 25 L40 34 Z" fill="#fef08a"/></svg>`,
  go: `<svg width="42" height="42" viewBox="0 0 48 48"><rect x="5" y="9" width="38" height="30" rx="5" fill="#ea580c"/><polygon points="20,17 33,24 20,31" fill="#fff"/></svg>`,
  to: `<svg width="42" height="42" viewBox="0 0 48 48"><rect x="6" y="10" width="36" height="28" rx="6" fill="#4f46e5"/><circle cx="24" cy="24" r="9" fill="#c7d2fe"/><circle cx="24" cy="24" r="3" fill="#4f46e5"/></svg>`
};

/* --- Mission 1 : Échelle des volumes & Labo --- */
function fmtKB(kb) {
  if (kb <= 0) return "0 Ko";
  if (kb < 1000) return `${Math.round(kb)} Ko`;
  if (kb < 1000000) return `${(kb / 1000).toFixed(2).replace(".", ",")} Mo`;
  if (kb < 1000000000) return `${(kb / 1000000).toFixed(2).replace(".", ",")} Go`;
  return `${(kb / 1000000000).toFixed(2).replace(".", ",")} To`;
}

function checkM1Unlock() {
  const chkUnits = document.getElementById("m1-chk-units");
  chkUnits.textContent = `${m1Visited.size === 5 ? "✅" : "☐"} ${m1Visited.size} / 5 unités explorées`;
  if (m1Visited.size === 5) chkUnits.classList.add("ok");

  const oldTested = labTestedSupports.has("k7") || labTestedSupports.has("floppy");
  const countSups = Math.min(labTestedSupports.size, 2);
  const labOk = labTestedSupports.size >= 2 && oldTested;
  const chkLab = document.getElementById("m1-chk-lab");
  chkLab.textContent = `${labOk ? "✅" : "☐"} ${countSups} / 2 supports testés (dont K7 ou Disquette)`;
  if (labOk) chkLab.classList.add("ok");

  if (m1Visited.size === 5 && labOk) {
    MissionEngine.unlockLock(1);
  }
}

function renderMission1Units() {
  document.getElementById("m1-units-grid").innerHTML = unitsData
    .map(
      (u) => `
    <button type="button" class="unit-card ${u.cls} ${m1Visited.has(u.id) ? "revealed" : ""}" onclick="revealUnit('${u.id}')">
      <div class="unit-title-pill">${UI.escapeHtml(u.title)}</div>
      <span class="unit-closed-hint">👆 Clique pour découvrir</span>
      <div class="unit-revealed-content">
        ${UNIT_SVGS[u.id] || ""}
        <div style="font-weight:800; font-size:0.86rem; color:#475569;">${UI.escapeHtml(u.rule)}</div>
        <div style="font-weight:700; font-size:0.86rem;">${UI.escapeHtml(u.repere)}</div>
      </div>
    </button>
  `
    )
    .join("");
  checkM1Unlock();
}

window.revealUnit = (id) => {
  m1Visited.add(id);
  renderMission1Units();
};

function renderLab() {
  document.getElementById("m1-lab-supports").innerHTML = labSupports
    .map(
      (s) =>
        `<button type="button" class="choice-btn ${s.id === activeLabSup.id ? "active" : ""}" onclick="pickLabSup('${s.id}')">${s.icon} ${UI.escapeHtml(s.name)} (${UI.escapeHtml(s.label)})</button>`
    )
    .join("");

  document.getElementById("m1-file-grid").innerHTML = labFiles
    .map(
      (f) => `
    <div class="file-card">
      <div style="font-size:0.88rem; font-weight:700;">${f.icon} ${UI.escapeHtml(f.name)}<br><small style="color:#64748b;">${UI.escapeHtml(f.label)}</small></div>
      <div style="display:flex; align-items:center; gap:6px;">
        <button type="button" class="step-btn" onclick="modFile('${f.key}', -1)">−</button>
        <strong style="min-width:20px; text-align:center;">${labCounts[f.key]}</strong>
        <button type="button" class="step-btn" onclick="modFile('${f.key}', 1)">+</button>
      </div>
    </div>
  `
    )
    .join("");

  const used = labFiles.reduce((s, f) => s + labCounts[f.key] * f.sizeKB, 0);
  const rem = Math.max(0, activeLabSup.capKB - used);
  const pct = Math.min((used / activeLabSup.capKB) * 100, 100);

  document.getElementById("m1-gauge-name").textContent = `${activeLabSup.icon} ${activeLabSup.name} (${activeLabSup.label})`;
  document.getElementById("m1-gauge-usage").textContent = `${fmtKB(used)} / ${activeLabSup.label} (${pct.toFixed(1).replace(".", ",")} %)`;
  document.getElementById("m1-gauge-rem").textContent = `Espace restant : ${fmtKB(rem)}`;

  const fill = document.getElementById("m1-gauge-fill");
  fill.style.width = `${pct}%`;
  fill.className = "gauge-fill" + (pct >= 90 ? " full" : pct >= 65 ? " warn" : "");
}

window.pickLabSup = (id) => {
  activeLabSup = labSupports.find((s) => s.id === id);
  window.clearLab();
};

window.clearLab = () => {
  labCounts = { doc: 0, photo: 0, song: 0, movie: 0, game: 0 };
  document.getElementById("m1-lab-alert").classList.remove("show");
  renderLab();
};

window.modFile = (key, delta) => {
  const file = labFiles.find((f) => f.key === key);
  const alertEl = document.getElementById("m1-lab-alert");
  alertEl.classList.remove("show");

  labTestedSupports.add(activeLabSup.id);
  checkM1Unlock();

  if (delta < 0) {
    if (labCounts[key] > 0) labCounts[key]--;
    renderLab();
    return;
  }

  const used = labFiles.reduce((s, f) => s + labCounts[f.key] * f.sizeKB, 0);
  if (used + file.sizeKB > activeLabSup.capKB) {
    alertEl.textContent = `😲 Ça déborde ! Impossible d'ajouter ${file.icon} ${file.name} (${file.label}) sur ${activeLabSup.name} (${activeLabSup.label}).`;
    alertEl.classList.add("show");
    return;
  }

  labCounts[key]++;
  renderLab();
};

function init(config) {
  unitsData = config.units;
  labSupports = config.labSupports;
  labFiles = config.labFiles;
  activeLabSup = labSupports[0];
  renderMission1Units();
  renderLab();
}

return { init };
})();
