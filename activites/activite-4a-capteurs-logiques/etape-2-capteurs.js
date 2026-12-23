const Etape2Capteurs = (() => {
/* --- Mission 2 : Galerie des 5 capteurs --- */
const sensorsData = [
  {
    id: "btn",
    name: "1. Bouton-poussoir / Fin de course",
    use: "Ex : détecter la fermeture complète d'un portail.",
    actionOff: "👆 Appuyer sur le bouton",
    actionOn: "✋ Relâcher le bouton",
    state: 0,
    svg: (on) => `<svg width="160" height="80" viewBox="0 0 160 80">
      <rect x="35" y="45" width="90" height="26" rx="5" fill="#334155"/>
      <rect x="55" y="${on ? 36 : 20}" width="50" height="${on ? 12 : 26}" rx="4" fill="${on ? "#16a34a" : "#ef4444"}"/>
      <text x="80" y="63" text-anchor="middle" fill="#fff" font-size="11" font-weight="800" font-family="sans-serif">${on ? "CONTACT = 1" : "REPOS = 0"}</text>
    </svg>`
  },
  {
    id: "pir",
    name: "2. Capteur PIR (Infrarouge)",
    use: "Ex : détecter la présence humaine (alarme, éclairage).",
    actionOff: "🚶 Faire passer une personne",
    actionOn: "🚫 Faire partir la personne",
    state: 0,
    svg: (on) => `<svg width="160" height="80" viewBox="0 0 160 80">
      <rect x="15" y="20" width="50" height="44" rx="6" fill="#16a34a"/>
      <circle cx="40" cy="42" r="14" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
      ${
        on
          ? `<path d="M68 42 Q85 28 100 42 Q85 56 68 42" fill="none" stroke="#ea580c" stroke-width="2.5" stroke-dasharray="3 3"/>
      <circle cx="125" cy="24" r="8" fill="#1e293b"/>
      <line x1="125" y1="32" x2="125" y2="56" stroke="#1e293b" stroke-width="4"/>
      <line x1="125" y1="56" x2="115" y2="72" stroke="#1e293b" stroke-width="3"/>
      <line x1="125" y1="56" x2="135" y2="72" stroke="#1e293b" stroke-width="3"/>`
          : `<text x="115" y="46" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="700" font-family="sans-serif">Personne</text>`
      }
    </svg>`
  },
  {
    id: "ils",
    name: "3. Capteur ILS (Magnétique)",
    use: "Ex : alarme de fenêtre sans contact mécanique.",
    actionOff: "🧲 Approcher l'aimant",
    actionOn: "🧲 Éloigner l'aimant",
    state: 0,
    svg: (on) => `<svg width="160" height="80" viewBox="0 0 160 80">
      <rect x="15" y="30" width="66" height="22" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
      <line x1="20" y1="41" x2="48" y2="${on ? 41 : 36}" stroke="#334155" stroke-width="3"/>
      <line x1="76" y1="41" x2="48" y2="${on ? 41 : 46}" stroke="#334155" stroke-width="3"/>
      <rect x="${on ? 92 : 122}" y="26" width="30" height="30" rx="4" fill="#dc2626"/>
      <text x="${on ? 107 : 137}" y="45" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" font-family="sans-serif">N</text>
    </svg>`
  },
  {
    id: "line",
    name: "4. Suiveur de ligne IR",
    use: "Ex : robot qui suit une piste noire sur fond blanc.",
    actionOff: "⬛ Passer sur la ligne noire",
    actionOn: "⬜ Passer sur fond blanc",
    state: 0,
    svg: (on) => `<svg width="160" height="80" viewBox="0 0 160 80">
      <rect x="10" y="52" width="140" height="20" rx="4" fill="${on ? "#0f172a" : "#f1f5f9"}" stroke="#94a3b8"/>
      <rect x="55" y="10" width="50" height="24" rx="4" fill="#2563eb"/>
      <line x1="72" y1="34" x2="72" y2="52" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="3 2"/>
      <line x1="88" y1="52" x2="88" y2="34" stroke="${on ? "#64748b" : "#22c55e"}" stroke-width="2.5"/>
      <text x="80" y="66" text-anchor="middle" fill="${on ? "#fff" : "#334155"}" font-size="10" font-weight="800" font-family="sans-serif">${on ? "LIGNE NOIRE (1)" : "FOND BLANC (0)"}</text>
    </svg>`
  },
  {
    id: "obs",
    name: "5. Détecteur d'obstacle IR",
    use: "Ex : robot aspirateur ou robot éviteur d'obstacles.",
    actionOff: "🧱 Placer un obstacle",
    actionOn: "💨 Retirer l'obstacle",
    state: 0,
    svg: (on) => `<svg width="160" height="80" viewBox="0 0 160 80">
      <rect x="12" y="22" width="44" height="36" rx="5" fill="#7c3aed"/>
      <circle cx="56" cy="33" r="4" fill="#ef4444"/>
      <circle cx="56" cy="47" r="4" fill="#0f172a"/>
      <line x1="60" y1="33" x2="${on ? 114 : 148}" y2="33" stroke="#ef4444" stroke-width="2" stroke-dasharray="4 3"/>
      ${
        on
          ? `<line x1="114" y1="47" x2="60" y2="47" stroke="#16a34a" stroke-width="2.5"/>
      <rect x="116" y="14" width="28" height="52" rx="4" fill="#ea580c"/>`
          : `<text x="115" y="54" text-anchor="middle" fill="#94a3b8" font-size="10" font-weight="700" font-family="sans-serif">Voie libre</text>`
      }
    </svg>`
  }
];

const m2Tested = new Set();

function renderSensors() {
  document.getElementById("sensors-grid").innerHTML = sensorsData
    .map(
      (s) => `
    <div class="sensor-card ${m2Tested.has(s.id) ? "tested" : ""}">
      <div class="sensor-top">
        <strong style="font-size:0.96rem;">${s.name}</strong>
        <span class="sensor-state-pill ${s.state ? "on" : ""}">Sortie : ${s.state}</span>
      </div>
      <div class="sensor-svg-box">${s.svg(s.state === 1)}</div>
      <p style="font-size:0.86rem; color:var(--text-muted);">${s.use}</p>
      <button type="button" class="sensor-btn ${s.state ? "active" : ""}" onclick="toggleSensor('${s.id}')">
        ${s.state ? s.actionOn : s.actionOff}
      </button>
    </div>
  `
    )
    .join("");

  const chk = document.getElementById("m2-chk-sensors");
  const c = Math.min(m2Tested.size, 4);
  chk.textContent = `${c >= 4 ? "✅" : "☐"} ${c} / 4 capteurs testés`;
  if (c >= 4) {
    chk.classList.add("ok");
    MissionEngine.unlockLock(2);
  }
}

window.toggleSensor = (id) => {
  const s = sensorsData.find((x) => x.id === id);
  s.state = s.state === 0 ? 1 : 0;
  m2Tested.add(id);
  renderSensors();
};

function init() {
  renderSensors();
}

return { init };
})();
