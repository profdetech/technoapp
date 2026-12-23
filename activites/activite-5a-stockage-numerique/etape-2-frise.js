const Etape2Frise = (() => {
let m2Supports = [];
const m2Visited = new Set();
let m2ActiveId = null;

const SUPPORT_SVGS = {
  perfo: `<svg width="68" height="50" viewBox="0 0 90 65"><rect x="10" y="10" width="70" height="45" rx="3" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/><rect x="20" y="20" width="8" height="5" fill="#1e293b"/><rect x="36" y="20" width="8" height="5" fill="#1e293b"/><rect x="52" y="32" width="8" height="5" fill="#1e293b"/><rect x="28" y="38" width="8" height="5" fill="#1e293b"/></svg>`,
  ramac: `<svg width="68" height="50" viewBox="0 0 90 65"><rect x="16" y="6" width="58" height="53" rx="4" fill="#cbd5e1" stroke="#334155" stroke-width="2.5"/><rect x="22" y="12" width="30" height="40" fill="#93c5fd" stroke="#1d4ed8"/><line x1="25" y1="22" x2="49" y2="22" stroke="#1e3a8a" stroke-width="2"/><line x1="25" y1="32" x2="49" y2="32" stroke="#1e3a8a" stroke-width="2"/><line x1="25" y1="42" x2="49" y2="42" stroke="#1e3a8a" stroke-width="2"/><rect x="57" y="14" width="11" height="9" fill="#ef4444"/></svg>`,
  k7: `<svg width="68" height="50" viewBox="0 0 90 65"><rect x="8" y="10" width="74" height="46" rx="5" fill="#334155" stroke="#0f172a" stroke-width="2.5"/><rect x="14" y="15" width="62" height="22" rx="2" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/><rect x="24" y="21" width="42" height="12" rx="6" fill="#1e293b"/><circle cx="32" cy="27" r="4.5" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5"/><circle cx="58" cy="27" r="4.5" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5"/><line x1="36" y1="27" x2="54" y2="27" stroke="#b45309" stroke-width="2.5"/><polygon points="22,56 26,44 64,44 68,56" fill="#475569" stroke="#1e293b" stroke-width="1.5"/><circle cx="33" cy="51" r="2" fill="#0f172a"/><circle cx="57" cy="51" r="2" fill="#0f172a"/></svg>`,
  disquette: `<svg width="68" height="50" viewBox="0 0 90 65"><path d="M20 6 H66 L72 12 V59 H20 Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.5"/><rect x="32" y="6" width="24" height="18" fill="#cbd5e1"/><rect x="27" y="34" width="36" height="25" fill="#ffffff"/></svg>`,
  cd: `<svg width="68" height="50" viewBox="0 0 90 65"><circle cx="45" cy="32" r="26" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2.5"/><circle cx="45" cy="32" r="7" fill="#ffffff" stroke="#4f46e5" stroke-width="2"/></svg>`,
  hdd: `<svg width="68" height="50" viewBox="0 0 90 65"><rect x="16" y="6" width="58" height="53" rx="5" fill="#e2e8f0" stroke="#334155" stroke-width="2.5"/><circle cx="42" cy="32" r="18" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><circle cx="42" cy="32" r="5" fill="#334155"/><line x1="64" y1="48" x2="46" y2="36" stroke="#ea580c" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  usb: `<svg width="68" height="50" viewBox="0 0 90 65"><rect x="14" y="21" width="20" height="22" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><rect x="34" y="16" width="42" height="32" rx="6" fill="#059669" stroke="#064e3b" stroke-width="2.5"/></svg>`,
  microsd: `<svg width="68" height="50" viewBox="0 0 90 65"><path d="M28 8 H62 V57 H28 V30 L34 24 V8 Z" fill="#1e293b"/><rect x="38" y="14" width="18" height="11" fill="#f59e0b"/><text x="45" y="46" text-anchor="middle" fill="#38bdf8" font-size="10" font-weight="800" font-family="sans-serif">SD</text></svg>`,
  ssd: `<svg width="68" height="50" viewBox="0 0 90 65"><rect x="12" y="14" width="66" height="36" rx="6" fill="#065f46" stroke="#064e3b" stroke-width="2.5"/><rect x="20" y="22" width="18" height="20" fill="#1e293b"/><rect x="42" y="22" width="18" height="20" fill="#1e293b"/><rect x="64" y="22" width="8" height="20" fill="#f59e0b"/></svg>`,
  cloud: `<svg width="68" height="50" viewBox="0 0 90 65"><path d="M24 50 H66 A12 12 0 0 0 68 27 A16 16 0 0 0 36 21 A12 12 0 0 0 24 50 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="2.5"/></svg>`
};

/* --- Mission 2 : Frise historique --- */
function renderMission2() {
  document.getElementById("m2-timeline-grid").innerHTML = m2Supports
    .map(
      (s) => `
    <button type="button" class="tl-btn ${s.id === m2ActiveId ? "active" : ""} ${m2Visited.has(s.id) ? "visited" : ""}" onclick="inspectSupport('${s.id}')">
      ${s.star ? '<span class="tl-star" title="Obligatoire">⭐</span>' : ""}
      <span class="tl-check">✅</span>
      <span class="tl-year">${UI.escapeHtml(s.year)}</span>
      ${SUPPORT_SVGS[s.id] || ""}
      <span class="tl-name">${UI.escapeHtml(s.name)}</span>
    </button>
  `
    )
    .join("");

  const detail = document.getElementById("m2-support-detail");
  if (!m2ActiveId) {
    detail.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:18px; color:#475569; font-weight:700;">👆 Clique sur un support dans la frise ci-dessus pour lire sa fiche détaillée !</div>`;
  } else {
    const cur = m2Supports.find((s) => s.id === m2ActiveId);
    detail.innerHTML = `
      <div class="support-visual-box">
        <div style="transform:scale(1.3); margin:6px 0;">${SUPPORT_SVGS[cur.id] || ""}</div>
        <span class="tech-badge ${cur.techCls}">${UI.escapeHtml(cur.tech)}</span>
      </div>
      <div>
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <span class="tl-year" style="font-size:0.86rem; padding:4px 10px;">${UI.escapeHtml(cur.year)}</span>
          <h3 style="font-size:1.3rem;">${UI.escapeHtml(cur.name)} ${cur.star ? "⭐" : ""}</h3>
        </div>
        <div class="detail-cap-box">
          <div style="font-size:1.12rem; font-weight:800; color:#1d4ed8;">Capacité : ${UI.escapeHtml(cur.cap)}</div>
          <div style="font-weight:600; margin-top:3px;">${UI.escapeHtml(cur.repere)}</div>
        </div>
        <div class="anecdote-box"><strong>💡 Anecdote :</strong> ${UI.escapeHtml(cur.anecdote)}</div>
      </div>
    `;
  }

  const chkCount = document.getElementById("m2-chk-count");
  const chkK7 = document.getElementById("m2-chk-k7");
  const chkHdd = document.getElementById("m2-chk-hdd");

  chkCount.textContent = `${m2Visited.size >= 5 ? "✅" : "☐"} ${Math.min(m2Visited.size, 5)} / 5 supports explorés`;
  if (m2Visited.size >= 5) chkCount.classList.add("ok");
  if (m2Visited.has("k7")) {
    chkK7.classList.add("ok");
    chkK7.textContent = "✅ Cassette K7 ⭐ inspectée";
  }
  if (m2Visited.has("hdd")) {
    chkHdd.classList.add("ok");
    chkHdd.textContent = "✅ Disque Dur HDD ⭐ inspecté";
  }

  if (m2Visited.size >= 5 && m2Visited.has("k7") && m2Visited.has("hdd")) {
    MissionEngine.unlockLock(2);
  }
}

window.inspectSupport = (id) => {
  m2ActiveId = id;
  m2Visited.add(id);
  renderMission2();
};

function init(config) {
  m2Supports = config.supportsHistoriques;
  renderMission2();
}

return { init };
})();
