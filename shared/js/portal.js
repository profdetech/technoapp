/* ==========================================================================
   Portail d'activités — Rendu partagé (index, index5, index4, index3)
   Cartes média 16:9 avec banner.gif + fallback animé automatique
   ========================================================================== */

let allActivities = [];
let fixedLevel = "";

function normalizeLevel(lvl) {
  return String(lvl || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "");
}

function getLevelShort(act) {
  if (act.niveauCourt) return act.niveauCourt;
  const n = normalizeLevel(act.niveau);
  if (n.startsWith("5")) return "5e";
  if (n.startsWith("4")) return "4e";
  if (n.startsWith("3")) return "3e";
  if (n.startsWith("6")) return "6e";
  return act.niveau || "Cycle 4";
}

function getAccentKey(act) {
  const short = normalizeLevel(getLevelShort(act));
  if (short.startsWith("5")) return "5e";
  if (short.startsWith("4")) return "4e";
  if (short.startsWith("3")) return "3e";
  return "default";
}

function getTypeInfo(act) {
  if (act.type) {
    const isAct = /activit|d[eé]couverte/i.test(act.type);
    return { label: act.type, isActivity: isAct };
  }
  const isMission = /mission/i.test(act.titre || "") || /mission/i.test(act.id || "");
  return isMission
    ? { label: "🔐 Mission", isActivity: false }
    : { label: "📘 Activité", isActivity: true };
}

function isBeta(act) {
  if (act.statut === undefined || act.statut === "beta") return true;
  if (act.statut === "stable") return false;
  console.warn("Statut d'activité inconnu :", act.id, act.statut);
  return true;
}

function getBannerUrl(act) {
  if (act.banner) return act.banner;
  return `./activites/${act.id}/banner.gif`;
}

function matchesFixedLevel(act, target) {
  if (!target) return true;
  const normTarget = normalizeLevel(target).replace(/eme$/, "e");
  const normAct = normalizeLevel(act.niveau).replace(/eme$/, "e");
  const normShort = normalizeLevel(act.niveauCourt).replace(/eme$/, "e");
  return normAct === normTarget || normShort === normTarget;
}
function sortByLevel(a, b) {
  const order = { "5": 0, "4": 1, "3": 2 };
  const normA = normalizeLevel(a.niveau || a.niveauCourt || "");
  const normB = normalizeLevel(b.niveau || b.niveauCourt || "");
  const keyA = normA.charAt(0);
  const keyB = normB.charAt(0);
  const rankA = order[keyA] ?? 99;
  const rankB = order[keyB] ?? 99;
  if (rankA !== rankB) return rankA - rankB;
  return (a.code || a.id || "").localeCompare(b.code || b.id || "");
}
async function initPortal() {
  fixedLevel = document.body.dataset.fixedLevel || "";

  try {
    const res = await fetch("./catalog.json");
    const catalog = await res.json();

    const titleEl = document.getElementById("portal-title");
    const descEl = document.getElementById("portal-desc");
    if (!fixedLevel) {
      if (titleEl && catalog.titre) titleEl.textContent = catalog.titre;
      if (descEl && catalog.description) descEl.textContent = catalog.description;
    }

    const raw = catalog.activites || [];
    allActivities = raw.filter((a) => matchesFixedLevel(a, fixedLevel));

    // Trier par niveau : 5ème, 4ème, 3ème, puis les autres
    allActivities.sort(sortByLevel);

    populateFilters(allActivities);
    renderActivities(allActivities);
  } catch (err) {
    const grid = document.getElementById("activities-grid");
    if (grid) {
      grid.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">⚠️</div>
          <h2>Impossible de charger <code>catalog.json</code></h2>
          <p>Lancez un serveur local ou publiez sur GitHub Pages pour consulter le catalogue.</p>
        </div>
      `;
    }
  }
}

function populateFilters(items) {
  const levelSel = document.getElementById("level-filter");
  if (levelSel && !fixedLevel) {
    const levels = [...new Set(items.map((a) => a.niveau).filter(Boolean))];
    levels.forEach((lvl) => {
      const opt = document.createElement("option");
      opt.value = lvl;
      opt.textContent = lvl;
      levelSel.appendChild(opt);
    });
  }

  const themeSel = document.getElementById("theme-filter");
  if (themeSel) {
    const themes = [...new Set(items.map((a) => a.theme).filter(Boolean))];
    themes.forEach((thm) => {
      const opt = document.createElement("option");
      opt.value = thm;
      opt.textContent = thm;
      themeSel.appendChild(opt);
    });
  }
}

function renderActivities(items) {
  const grid = document.getElementById("activities-grid");
  const countEl = document.getElementById("results-count");
  if (!grid) return;

  if (countEl) {
    countEl.textContent =
      items.length === 0
        ? "0 activité"
        : items.length === 1
          ? "1 activité"
          : `${items.length} activités`;
  }

  if (!items.length) {
    const emptyLevel = fixedLevel && allActivities.length === 0;
    const emptyMsg = emptyLevel
      ? `Les activités de ${fixedLevel} arrivent bientôt !`
      : "Aucune activité ne correspond à votre recherche.";
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🧭</div>
        <h2>${UI.escapeHtml(emptyMsg)}</h2>
        <p>${emptyLevel ? '<a href="./index.html" class="btn" style="margin-top:0.8rem;">Voir toutes les activités</a>' : "Essayez de modifier ou d'effacer vos filtres."}</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = items
    .map((act, index) => {
      const progress = StorageManager.getProgress(act.id);
      const statusHtml = progress?.completed
        ? `<span class="card-status-float">✅ Terminé (${progress.score}/${progress.total})</span>`
        : "";

      const levelShort = getLevelShort(act);
      const accent = getAccentKey(act);
      const typeInfo = getTypeInfo(act);
      const icon = act.icone || (typeInfo.isActivity ? "📘" : "🚀");
      const bannerUrl = getBannerUrl(act);

      return `
        <article class="activity-card">
          <div class="card-media" data-accent="${UI.escapeHtml(accent)}">
            <div class="media-fallback" aria-hidden="true">
              <span class="fallback-icon">${UI.escapeHtml(icon)}</span>
            </div>
            <img
              src="${UI.escapeHtml(bannerUrl)}"
              alt=""
              loading="lazy"
              decoding="async"
              width="320"
              height="180"
              onerror="this.closest('.card-media').classList.add('media-missing'); this.remove();"
              onload="this.closest('.card-media').classList.add('media-ready');"
            />
            <div class="media-scrim" aria-hidden="true"></div>
            <div class="floating-badges">
              <div class="floating-badges-left">
                <span class="media-badge badge-level">${UI.escapeHtml(levelShort)}</span>
                ${isBeta(act) ? '<span class="media-badge badge-beta">Bêta</span>' : ""}
              </div>
              <span class="media-badge badge-type ${typeInfo.isActivity ? "is-activity" : ""}">${UI.escapeHtml(typeInfo.label)}</span>
            </div>
            ${statusHtml}
          </div>
          <div class="card-body">
            ${act.theme ? `<span class="card-theme-pill">${UI.escapeHtml(act.theme)}</span>` : ""}
            <h2>${UI.escapeHtml(act.titre)}</h2>
            <div class="card-description">
              <p id="description-${index}" class="is-collapsed">${UI.escapeHtml(act.description)}</p>
              <button type="button" class="description-toggle" aria-controls="description-${index}" aria-expanded="false" hidden>Lire la suite</button>
            </div>
            <div class="card-footer">
              <a class="btn" href="${UI.escapeHtml(act.path)}">Ouvrir →</a>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  updateDescriptionToggles();

  // Précharger les bannières GIF des activités visibles
  document.querySelectorAll('.activity-card img').forEach((img) => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = img.src;
    document.head.appendChild(link);
  });
}

function updateDescriptionToggles() {
  document.querySelectorAll(".card-description").forEach((description) => {
    const text = description.querySelector("p");
    const button = description.querySelector(".description-toggle");
    const expanded = button.getAttribute("aria-expanded") === "true";

    text.classList.add("is-collapsed");
    const overflows = text.scrollHeight > text.clientHeight + 1;
    button.hidden = !overflows;
    button.setAttribute("aria-expanded", String(expanded && overflows));
    button.textContent = expanded && overflows ? "Réduire" : "Lire la suite";
    if (expanded && overflows) text.classList.remove("is-collapsed");
  });
}

function applyFilters() {
  const q = (document.getElementById("search-input")?.value || "").trim().toLowerCase();
  const lvl = document.getElementById("level-filter")?.value || "";
  const thm = document.getElementById("theme-filter")?.value || "";

  const filtered = allActivities.filter((a) => {
    const matchQ =
      !q ||
      (a.titre || "").toLowerCase().includes(q) ||
      (a.description || "").toLowerCase().includes(q) ||
      (a.code || "").toLowerCase().includes(q) ||
      (a.theme || "").toLowerCase().includes(q);
    const matchLvl = !lvl || a.niveau === lvl;
    const matchThm = !thm || a.theme === thm;
    return matchQ && matchLvl && matchThm;
  });

  renderActivities(filtered);
}

document.addEventListener("DOMContentLoaded", () => {
  if (ProfMode.isLocalHost()) {
    const container = document.querySelector(".portal-header .container");
    const button = document.createElement("button");
    const status = document.createElement("p");
    button.type = "button";
    button.id = "local-prof-toggle";
    button.className = "local-prof-toggle";
    status.className = "local-prof-status";
    status.setAttribute("role", "status");
    const renderMode = () => {
      const active = ProfMode.isLocalDebug();
      button.textContent = `Mode professeur local : ${active ? "activé" : "désactivé"}`;
      button.setAttribute("aria-pressed", String(active));
      status.textContent = active
        ? "Mode professeur automatique et journaux Sheets bloqués. Rechargez les missions déjà ouvertes."
        : "Mode élève normal. Rechargez les missions déjà ouvertes ; les journaux Sheets peuvent être envoyés.";
    };
    button.addEventListener("click", () => {
      try {
        ProfMode.setLocalDebug(!ProfMode.isLocalDebug());
        renderMode();
      } catch (error) {
        console.error("Impossible de modifier le mode professeur local :", error);
        status.textContent = "Impossible d'enregistrer ce choix dans le navigateur.";
      }
    });
    window.addEventListener("storage", (event) => {
      if (event.key === "antigravity_prof_local" || event.key === null) renderMode();
    });
    container.append(button, status);
    renderMode();
  }
  document.getElementById("activities-grid")?.addEventListener("click", (event) => {
    const button = event.target.closest(".description-toggle");
    if (!button) return;
    const text = document.getElementById(button.getAttribute("aria-controls"));
    const expanded = button.getAttribute("aria-expanded") === "true";
    text.classList.toggle("is-collapsed", expanded);
    button.setAttribute("aria-expanded", String(!expanded));
    button.textContent = expanded ? "Lire la suite" : "Réduire";
  });
  document.getElementById("search-input")?.addEventListener("input", applyFilters);
  document.getElementById("level-filter")?.addEventListener("change", applyFilters);
  document.getElementById("theme-filter")?.addEventListener("change", applyFilters);
  window.addEventListener("resize", updateDescriptionToggles);
  initPortal();
});
