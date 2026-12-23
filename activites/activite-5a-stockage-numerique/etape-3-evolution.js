const Etape3Evolution = (() => {
let m3Data = {};
let m3Family = "hdd";
let m3Step = 0;
const m3Explored = { hdd: false, usb: false, sd: false };
let m3TowerDone = false;
let tModMB = 32000;
let tModLabel = "1 Clé USB (32 Go)";
let tOldKey = "k7";

/* --- Mission 3 : Évolution & Tour des Supports --- */
function checkM3Unlock() {
  const famCount = ["hdd", "usb", "sd"].filter((k) => m3Explored[k]).length;
  const cFam = document.getElementById("m3-chk-families");
  cFam.textContent = `${famCount === 3 ? "✅" : "☐"} ${famCount} / 3 supports explorés (HDD, USB, SD)`;
  if (famCount === 3) cFam.classList.add("ok");

  const cTow = document.getElementById("m3-chk-tower");
  if (m3TowerDone) {
    cTow.classList.add("ok");
    cTow.textContent = "✅ Comparaison faite dans la Tour des Supports";
  }

  if (famCount === 3 && m3TowerDone) {
    MissionEngine.unlockLock(3);
  }
}

function renderMission3() {
  const fam = m3Data[m3Family];
  const steps = fam.steps;
  if (m3Step >= steps.length) m3Step = steps.length - 1;
  const cur = steps[m3Step];

  const slider = document.getElementById("m3-slider");
  slider.max = steps.length - 1;
  slider.value = m3Step;
  document.getElementById("m3-slider-label").textContent = `${cur.y} — ${cur.cap}`;

  const padX = 48;
  const baseY = 182;
  const topY = 30;
  const w = 500 - padX * 2;
  const pts = steps.map((st, i) => ({
    x: padX + (i / (steps.length - 1)) * w,
    y: baseY - (st.pct / 100) * (baseY - topY),
    st,
    i
  }));

  const polyPoints = pts.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPoints = `${padX},${baseY} ${polyPoints} ${pts[pts.length - 1].x},${baseY}`;

  let svg = `
    <line x1="30" y1="${baseY}" x2="475" y2="${baseY}" stroke="#94a3b8" stroke-width="2"/>
    <polygon points="${areaPoints}" fill="${fam.color}" opacity="0.14"/>
    <polyline points="${polyPoints}" fill="none" stroke="${fam.color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  `;

  pts.forEach((p) => {
    const isSel = p.i === m3Step;
    svg += `
      <g style="cursor:pointer;" onclick="setM3Step(${p.i})">
        <circle cx="${p.x}" cy="${p.y}" r="${isSel ? 10 : 7}" fill="${isSel ? fam.color : "#ffffff"}" stroke="${fam.color}" stroke-width="3"/>
        <text x="${p.x}" y="${p.y - 14}" text-anchor="middle" fill="#0f172a" font-size="${isSel ? 12.5 : 11}" font-weight="800" font-family="sans-serif">${p.st.cap}</text>
        <text x="${p.x}" y="${baseY + 20}" text-anchor="middle" fill="${isSel ? fam.color : "#475569"}" font-size="11.5" font-weight="800" font-family="sans-serif">${p.st.y}</text>
      </g>
    `;
  });
  document.getElementById("m3-chart-svg").innerHTML = svg;

  const card = document.getElementById("m3-detail-card");
  card.style.borderColor = fam.color;
  card.innerHTML = `
    <div>
      <span style="display:inline-block; background:${fam.color}; color:#fff; padding:3px 12px; border-radius:999px; font-size:0.84rem; font-weight:800;">${UI.escapeHtml(fam.title)} • ${UI.escapeHtml(cur.y)}</span>
      <div style="font-size:1.75rem; font-weight:900; margin-top:6px;">${UI.escapeHtml(cur.cap)}</div>
    </div>
    <div class="evo-mult-badge">${UI.escapeHtml(cur.mult)}</div>
    <div class="evo-reperes">
      <div class="evo-repere-pill">${UI.escapeHtml(cur.rep1)}</div>
      <div class="evo-repere-pill">${UI.escapeHtml(cur.rep2)}</div>
    </div>
  `;

  checkM3Unlock();
}

window.setM3Step = (idx) => {
  m3Step = idx;
  m3Explored[m3Family] = true;
  renderMission3();
};

const towerOlds = {
  k7: { name: "Cassettes K7", capMB: 0.5, thickM: 0.012, color: "#d97706" },
  floppy: { name: "Disquettes", capMB: 1.44, thickM: 0.0033, color: "#2563eb" },
  cd: { name: "CD-ROM", capMB: 700, thickM: 0.0012, color: "#7c3aed" }
};

function updateTower(record) {
  if (record) {
    m3TowerDone = true;
    checkM3Unlock();
  }
  const old = towerOlds[tOldKey];
  const count = Math.ceil(tModMB / old.capMB);
  const hM = count * old.thickM;

  document.getElementById("m3-tower-count").textContent = `${count.toLocaleString("fr-FR")} ${old.name}`;
  document.getElementById("m3-tower-height").textContent =
    hM >= 1000
      ? `Hauteur : ${(hM / 1000).toFixed(1).replace(".", ",")} km`
      : `Hauteur : ${hM.toFixed(1).replace(".", ",")} m`;

  let refName = "un élève de 5e (1,6 m)";
  let refH = 1.6;
  if (hM >= 100000) {
    refName = "la Station Spatiale ISS (400 km)";
    refH = 400000;
  } else if (hM >= 2000) {
    refName = "le Mont Blanc (4 808 m)";
    refH = 4808;
  } else if (hM >= 50) {
    refName = "la Tour Eiffel (330 m)";
    refH = 330;
  }

  const ratio = hM / refH;
  document.getElementById("m3-tower-text").innerHTML = `Pour égaler <strong>${UI.escapeHtml(tModLabel)}</strong>, cette pile atteint environ <strong>${
    ratio >= 1
      ? `${ratio.toFixed(1).replace(".", ",")} fois la hauteur de`
      : `${Math.round(ratio * 100)} % de`
  } ${refName}</strong> !`;

  const maxVal = Math.max(hM, refH);
  const pPx = Math.max(14, (hM / maxVal) * 130);
  const rPx = Math.max(18, (refH / maxVal) * 130);
  const gy = 165;

  document.getElementById("m3-tower-svg").innerHTML = `
    <rect x="60" y="${gy - pPx}" width="50" height="${pPx}" rx="3" fill="${old.color}" stroke="#1e293b" stroke-width="2"/>
    <text x="85" y="${gy - pPx - 6}" text-anchor="middle" fill="#1e3a8a" font-size="11" font-weight="800" font-family="sans-serif">${
      hM >= 1000 ? `${(hM / 1000).toFixed(1)} km` : `${hM.toFixed(0)} m`
    }</text>
    <text x="85" y="${gy + 16}" text-anchor="middle" fill="#1e293b" font-size="11" font-weight="700" font-family="sans-serif">Ta pile</text>
    <polygon points="210,${gy - rPx} 182,${gy} 238,${gy}" fill="#64748b"/>
    <text x="210" y="${gy + 16}" text-anchor="middle" fill="#1e293b" font-size="10.5" font-weight="700" font-family="sans-serif">${refName.split("(")[0]}</text>
  `;
}

function init(config) {
  m3Data = config.evolution;
  document.getElementById("m3-slider").addEventListener("input", (e) => {
    m3Step = parseInt(e.target.value, 10);
    m3Explored[m3Family] = true;
    renderMission3();
  });

  document.querySelectorAll(".evo-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      m3Family = btn.dataset.evo;
      m3Step = 0;
      document
        .querySelectorAll(".evo-tab-btn")
        .forEach((b) => b.classList.remove("active-hdd", "active-usb", "active-sd"));
      btn.classList.add(m3Data[m3Family].activeCls);
      renderMission3();
    });
  });

  document.querySelectorAll("#m3-tower-mod .choice-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#m3-tower-mod .choice-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      tModMB = parseFloat(b.dataset.modMb);
      tModLabel = b.dataset.modLabel;
      updateTower(true);
    });
  });

  document.querySelectorAll("#m3-tower-old .choice-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#m3-tower-old .choice-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      tOldKey = b.dataset.old;
      updateTower(true);
    });
  });
  renderMission3();
  updateTower(false);
}

return { init };
})();
