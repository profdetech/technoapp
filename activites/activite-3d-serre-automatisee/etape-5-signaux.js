// missions/serre-automatisee-3e/etape-5-signaux.js
// Compétence SFC 1.4.3a — Signaux logique, analogique, numérique + numérisation 8 bits
// Cadenas : QCM de 3 questions (3/3 requis) débloqué après classement 5/5 + test du mode 8 bits.

(() => {
const DATA = {
  id: "step_5_signals",
  number: 5,
  title: "Distinguer logique, analogique et numérique",
  competency: "SFC 1.4.3a",
  padlockType: "qcm_after_activity",
  memo: [
    "Signal logique : ne prend que 2 états (0 ou 1, tout ou rien).",
    "Signal analogique : varie de manière continue (infinité de valeurs intermédiaires entre un minimum et un maximum).",
    "Signal numérique : suite de valeurs discrètes et quantifiées (paliers codés en binaire), issue par exemple d’un convertisseur analogique-numérique (CAN)."
  ],
  signalTypes: [
    { id: "logique", label: "Logique" },
    { id: "analogique", label: "Analogique" },
    { id: "numerique", label: "Numérique" }
  ],
  cards: [
    { id: "sig_1", name: "Bouton-poussoir manuel", desc: "Appuyé (1) ou relâché (0)", expected: "logique", wave: "square" },
    { id: "sig_2", name: "Capteur de fin de course de lucarne", desc: "En butée (1) ou non touché (0)", expected: "logique", wave: "pulse" },
    { id: "sig_3", name: "Flotteur de niveau d’eau minimal", desc: "Niveau suffisant (1) ou alerte bas (0)", expected: "logique", wave: "step_hl" },
    { id: "sig_4", name: "Tension directe de la sonde CTN", desc: "Varie continûment de 0 V à 5 V", expected: "analogique", wave: "analog" },
    { id: "sig_5", name: "Mesure de T° en sortie du convertisseur (CAN)", desc: "Valeurs quantifiées transmises sur 8 bits", expected: "numerique", wave: "stair" }
  ],
  curvePointsC: [16, 21, 29, 31, 25, 19],
  resolutions: [
    { id: "res_2bit", label: "Bas (4 paliers / 2 bits)", levels: 4, stepC: 10, stepDisplay: "10 °C", desc: "Très imprécis, grands escaliers visibles." },
    { id: "res_4bit", label: "Moyen (16 paliers / 4 bits)", levels: 16, stepC: 2.5, stepDisplay: "2,5 °C", desc: "Précision intermédiaire." },
    { id: "res_8bit", label: "Fin (256 paliers / 8 bits)", levels: 256, stepC: 0.15625, stepDisplay: "≈ 0,16 °C", desc: "Les paliers épousent presque parfaitement la courbe continue." }
  ],
  feedback: {
    success: "Exact ! Les signaux tout-ou-rien sont logiques, les tensions continues sont analogiques et les suites de valeurs quantifiées sont numériques. Le QCM cadenas est débloqué.",
    hintFloatSwitch: "Ce flotteur indique seulement si le niveau minimal est atteint ou non : il n’y a que 2 états possibles.",
    hintProbeVsAdc: "Regarde bien la différence entre la tension continue qui varie sans saut et la suite de valeurs en escalier issues du convertisseur."
  },
  padlockQcm: [
    {
      id: "s5_q1",
      prompt: "Combien d’états distincts un signal logique peut-il prendre ?",
      options: [
        { id: "A", label: "Une infinité de valeurs." },
        { id: "B", label: "Exactement 2 états (0 ou 1)." },
        { id: "C", label: "8 états." }
      ],
      correctOptionId: "B",
      errorFeedback: "Un signal logique est un signal tout-ou-rien : vrai/faux, haut/bas, ouvert/fermé."
    },
    {
      id: "s5_q2",
      prompt: "Quelle représentation graphique correspond à un signal analogique ?",
      options: [
        { id: "A", label: "Une courbe continue sans interruption ni paliers." },
        { id: "B", label: "Une suite d’impulsions entre 0 et 1." },
        { id: "C", label: "Une série de nombres hexadécimaux." }
      ],
      correctOptionId: "A",
      errorFeedback: "Analogique signifie continu : la grandeur physique peut prendre toute valeur intermédiaire."
    },
    {
      id: "s5_q3",
      prompt: "Que fait un convertisseur analogique-numérique (CAN) dans la serre ?",
      options: [
        { id: "A", label: "Il transforme un texte LCD en tension continue." },
        { id: "B", label: "Il remplace la batterie solaire." },
        { id: "C", label: "Il échantillonne et quantifie une tension continue en valeurs numériques binaires." }
      ],
      correctOptionId: "C",
      errorFeedback: "Le microcontrôleur ne comprend que des nombres binaires : il faut numériser le signal analogique de la sonde."
    }
  ]
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function waveSvg(kind, alt) {
  let path = "";
  let extra = "";
  if (kind === "square") {
    path = `<polyline points="20,66 55,66 55,22 100,22 100,66 140,66 140,22 185,22 185,66 210,66" fill="none" stroke="#0f172a" stroke-width="2.5" />`;
    extra = `<text x="6" y="26" font-size="10" fill="#334155">1</text><text x="6" y="69" font-size="10" fill="#334155">0</text>`;
  } else if (kind === "pulse") {
    path = `<polyline points="20,66 105,66 105,22 155,22 155,66 210,66" fill="none" stroke="#0f172a" stroke-width="2.5" />`;
    extra = `<text x="6" y="26" font-size="10" fill="#334155">1</text><text x="6" y="69" font-size="10" fill="#334155">0</text>`;
  } else if (kind === "step_hl") {
    path = `<polyline points="20,22 125,22 125,66 210,66" fill="none" stroke="#0f172a" stroke-width="2.5" />`;
    extra = `<text x="6" y="26" font-size="10" fill="#334155">1</text><text x="6" y="69" font-size="10" fill="#334155">0</text>`;
  } else if (kind === "analog") {
    path = `<path d="M20,60 C55,58 75,18 115,32 C150,44 175,14 210,48" fill="none" stroke="#1d4ed8" stroke-width="2.5" />`;
    extra = `<text x="3" y="24" font-size="9" fill="#334155">5V</text><text x="3" y="69" font-size="9" fill="#334155">0V</text>`;
  } else {
    path = `<polyline points="20,56 64,56 64,42 108,42 108,24 152,24 152,58 210,58" fill="none" stroke="#15803d" stroke-width="2.5" />`;
    extra = `
      <text x="22" y="51" font-size="7.5" font-family="monospace" fill="#0f172a">00010110</text>
      <text x="66" y="37" font-size="7.5" font-family="monospace" fill="#0f172a">00011011</text>
      <text x="110" y="19" font-size="7.5" font-family="monospace" fill="#0f172a">00011101</text>
      <text x="155" y="53" font-size="7.5" font-family="monospace" fill="#0f172a">00010011</text>`;
  }
  return `
    <svg viewBox="0 0 220 82" role="img" aria-label="${esc(alt)}"
         style="width:100%;max-width:240px;height:auto;display:block;background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;">
      <line x1="20" y1="22" x2="210" y2="22" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3 3" />
      <line x1="20" y1="44" x2="210" y2="44" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3 3" />
      <line x1="20" y1="66" x2="210" y2="66" stroke="#cbd5e1" stroke-width="1.2" />
      <line x1="20" y1="12" x2="20" y2="70" stroke="#cbd5e1" stroke-width="1.2" />
      ${extra}
      ${path}
    </svg>`;
}

function interpolateCurve(pts, u) {
  // u dans [0, 1] -> interpolation linéaire douce entre les 6 points
  const scaled = u * (pts.length - 1);
  const idx = Math.min(pts.length - 2, Math.floor(scaled));
  const frac = scaled - idx;
  return pts[idx] + (pts[idx + 1] - pts[idx]) * frac;
}

function digitizationSvg(resObj) {
  const x0 = 46, x1 = 620, yTop = 20, yBot = 190;
  const toX = (u) => x0 + u * (x1 - x0);
  const toY = (c) => yBot - (c / 40) * (yBot - yTop);

  // Courbe continue (analogique)
  const smoothPts = [];
  for (let i = 0; i <= 60; i++) {
    const u = i / 60;
    smoothPts.push(`${toX(u).toFixed(1)},${toY(interpolateCurve(DATA.curvePointsC, u)).toFixed(1)}`);
  }

  // Courbe en escalier (quantifiée)
  const samples = 24;
  const stairParts = [];
  for (let i = 0; i < samples; i++) {
    const uA = i / samples;
    const uB = (i + 1) / samples;
    const raw = interpolateCurve(DATA.curvePointsC, uA);
    const q = Math.min(40, Math.floor(raw / resObj.stepC) * resObj.stepC);
    const xa = toX(uA).toFixed(1);
    const xb = toX(uB).toFixed(1);
    const y = toY(q).toFixed(1);
    stairParts.push(`${i === 0 ? "M" : "L"}${xa},${y} L${xb},${y}`);
  }

  const yGrid = [0, 10, 20, 30, 40].map((v) => `
    <line x1="${x0}" y1="${toY(v)}" x2="${x1}" y2="${toY(v)}" stroke="#e2e8f0" stroke-width="1" />
    <text x="${x0 - 8}" y="${toY(v) + 4}" text-anchor="end" font-size="10.5" fill="#475569">${v} °C</text>`).join("");

  const xGrid = [0, 1, 2, 3, 4, 5, 6].map((h) => `
    <text x="${toX(h / 6)}" y="${yBot + 18}" text-anchor="middle" font-size="10.5" fill="#475569">${h} h</text>`).join("");

  return `
    <svg viewBox="0 0 650 225" role="img" aria-label="Courbe analogique de température comparée aux paliers quantifiés en ${esc(resObj.label)}"
         style="width:100%;max-width:660px;height:auto;display:block;margin:0 auto;background:#ffffff;border:1px solid #cbd5e1;border-radius:10px;">
      ${yGrid}
      <line x1="${x0}" y1="${yTop}" x2="${x0}" y2="${yBot}" stroke="#334155" stroke-width="1.5" />
      <line x1="${x0}" y1="${yBot}" x2="${x1}" y2="${yBot}" stroke="#334155" stroke-width="1.5" />
      ${xGrid}
      <polyline points="${smoothPts.join(" ")}" fill="none" stroke="#1d4ed8" stroke-width="2.5" opacity="0.85" />
      <path d="${stairParts.join(" ")}" fill="none" stroke="#15803d" stroke-width="2.5" />
      <text x="${x1 - 4}" y="16" text-anchor="end" font-size="10" fill="#1d4ed8">— Courbe continue (analogique)</text>
      <text x="${x1 - 4}" y="30" text-anchor="end" font-size="10" fill="#15803d">▭ Paliers quantifiés (pas ${esc(resObj.stepDisplay)})</text>
    </svg>`;
}

let uidSeq = 0;

function createDefaultState() {
  return {
    classifications: { sig_1: "", sig_2: "", sig_3: "", sig_4: "", sig_5: "" },
    selectedResId: "res_2bit",
    visited8Bit: false,
    activityDone: false,
    qcmAnswers: { s5_q1: "", s5_q2: "", s5_q3: "" },
    unlocked: false
  };
}

function mount(container, hooks = {}) {
  const uid = `serre_s5_${++uidSeq}`;
  let state = hooks.state ? { ...createDefaultState(), ...hooks.state } : createDefaultState();
  let messages = [];
  let qcmResult = null;
  let destroyed = false;

  const notify = () => {
    if (typeof hooks.onStateChange === "function") {
      hooks.onStateChange(structuredClone(state));
    }
  };

  function validateActivity() {
    const msgs = [];
    const missing = DATA.cards.some((c) => !state.classifications[c.id]);
    const floatWrong = state.classifications.sig_3 && state.classifications.sig_3 !== "logique";
    const probeAdcWrong = (state.classifications.sig_4 && state.classifications.sig_4 !== "analogique")
      || (state.classifications.sig_5 && state.classifications.sig_5 !== "numerique");
    const allClassOk = DATA.cards.every((c) => state.classifications[c.id] === c.expected);

    if (missing) msgs.push({ type: "error", text: "✗ Classe les 5 signaux de la serre (Logique, Analogique ou Numérique)." });
    if (floatWrong) msgs.push({ type: "error", text: `✗ Flotteur de niveau : ${DATA.feedback.hintFloatSwitch}` });
    if (probeAdcWrong) msgs.push({ type: "error", text: `✗ Sonde vs convertisseur : ${DATA.feedback.hintProbeVsAdc}` });
    if (!missing && !allClassOk && !floatWrong && !probeAdcWrong) {
      msgs.push({ type: "error", text: "✗ Vérifie le classement de chaque signal en observant le nombre d’états et l’allure de sa courbe." });
    }
    if (!state.visited8Bit) {
      msgs.push({ type: "error", text: "✗ Dans la Zone B, clique sur « Fin (256 paliers / 8 bits) » pour observer la numérisation avant de passer au cadenas." });
    }

    if (allClassOk && state.visited8Bit) {
      state.activityDone = true;
      msgs.push({ type: "success", text: `✓ ${DATA.feedback.success}` });
      notify();
      if (typeof hooks.onActivityComplete === "function") {
        hooks.onActivityComplete({ stepId: DATA.id, number: DATA.number });
      }
    } else {
      notify();
    }
    messages = msgs;
    render();
  }

  function validateQcm() {
    let score = 0;
    const details = DATA.padlockQcm.map((q) => {
      const ok = state.qcmAnswers[q.id] === q.correctOptionId;
      if (ok) score++;
      return { id: q.id, ok, feedback: ok ? "Bonne réponse." : q.errorFeedback };
    });
    qcmResult = { score, total: DATA.padlockQcm.length, details };
    if (score === DATA.padlockQcm.length) {
      state.unlocked = true;
      notify();
      if (typeof hooks.onUnlock === "function") {
        hooks.onUnlock({ stepId: DATA.id, number: DATA.number, score });
      }
    } else {
      notify();
    }
    render();
  }

  function render() {
    if (destroyed) return;
    const resObj = DATA.resolutions.find((r) => r.id === state.selectedResId) || DATA.resolutions[0];

    const cardsHtml = DATA.cards.map((c) => `
      <fieldset class="serre-fieldset serre-signal-card">
        <legend>${esc(c.name)}</legend>
        <p>${esc(c.desc)}</p>
        ${waveSvg(c.wave, `Allure du signal : ${c.name}`)}
        <div class="serre-toggle-group" role="group" aria-label="Nature du signal pour ${esc(c.name)}">
          ${DATA.signalTypes.map((t) => {
            const active = state.classifications[c.id] === t.id;
            return `<button type="button" class="serre-pill ${active ? "is-active" : ""}" aria-pressed="${active}"
                            data-sig="${c.id}" data-type="${t.id}">${esc(t.label)}</button>`;
          }).join("")}
        </div>
      </fieldset>`).join("");

    const qcmHtml = state.activityDone ? `
      <section class="serre-padlock" aria-labelledby="${uid}_qcm_title">
        <h3 id="${uid}_qcm_title">Cadenas de l’étape 5 — QCM (3/3 requis)</h3>
        ${DATA.padlockQcm.map((q, i) => {
          const res = qcmResult?.details.find((d) => d.id === q.id);
          return `
            <fieldset class="serre-fieldset">
              <legend>${i + 1}. ${esc(q.prompt)}</legend>
              ${q.options.map((opt) => `
                <label class="serre-radio">
                  <input type="radio" name="${uid}_${q.id}" value="${esc(opt.id)}" ${state.qcmAnswers[q.id] === opt.id ? "checked" : ""} />
                  <span><strong>${esc(opt.id)}.</strong> ${esc(opt.label)}</span>
                </label>`).join("")}
              ${res ? `<p class="serre-msg serre-msg-${res.ok ? "success" : "error"}">${res.ok ? "✓" : "✗"} ${esc(res.feedback)}</p>` : ""}
            </fieldset>`;
        }).join("")}
        <button type="button" class="serre-btn-primary" data-action="check-qcm">Valider le cadenas 5</button>
        ${qcmResult ? `<p class="serre-msg serre-msg-${state.unlocked ? "success" : "error"}" role="status">
          Score : ${qcmResult.score} / ${qcmResult.total}. ${state.unlocked ? "Cadenas 5 ouvert : l’étape 6 est débloquée !" : "Corrige les réponses signalées."}
        </p>` : ""}
      </section>` : `
      <p class="serre-locked-info">🔒 Le QCM cadenas se débloquera après classement exact des 5 signaux et test du niveau 8 bits.</p>`;

    container.innerHTML = `
      <section class="serre-step" data-step-id="${esc(DATA.id)}">
        <header class="serre-step-header">
          <p class="serre-badge">Étape ${DATA.number} / 6 · ${esc(DATA.competency)} · ~11 min</p>
          <h2>${esc(DATA.title)}</h2>
          <details class="serre-memo">
            <summary>Mémo : signaux logique, analogique et numérique</summary>
            <ul>${DATA.memo.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
          </details>
        </header>

        <section class="serre-zone">
          <h3>Zone A — Banc de test visuel (5 signaux)</h3>
          <div class="serre-grid-2">${cardsHtml}</div>
        </section>

        <section class="serre-zone">
          <h3>Zone B — Module « Numériser la température »</h3>
          <div class="serre-mode-bar" role="radiogroup" aria-label="Résolution de quantification">
            ${DATA.resolutions.map((r) => `
              <button type="button" role="radio" aria-checked="${r.id === resObj.id}"
                      class="serre-btn ${r.id === resObj.id ? "is-active" : ""}" data-res-id="${r.id}">${esc(r.label)}</button>`).join("")}
          </div>
          <p><strong>Pas de quantification :</strong> ${esc(resObj.stepDisplay)} — ${esc(resObj.desc)}</p>
          ${digitizationSvg(resObj)}
          ${resObj.id === "res_8bit"
            ? `<p class="serre-note">✓ Mode 8 bits consulté ! Exemple de valeur entière codée sur 8 bits : <strong>27 °C</strong> → octet <code>00011011</code> (prochaine étape : décoder un octet complet).</p>`
            : `<p class="serre-hint">Clique sur « Fin (256 paliers / 8 bits) » pour comparer la précision de numérisation.</p>`}
          <button type="button" class="serre-btn-primary" data-action="check-activity">Passer au cadenas</button>
          <div aria-live="polite">
            ${messages.map((m) => `<p class="serre-msg serre-msg-${m.type}" role="status">${esc(m.text)}</p>`).join("")}
          </div>
        </section>

        ${qcmHtml}
      </section>
    `;

    bindEvents();
  }

  function bindEvents() {
    container.querySelectorAll("[data-sig]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.classifications[btn.dataset.sig] = btn.dataset.type;
        notify();
        render();
      });
    });

    container.querySelectorAll("[data-res-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedResId = btn.dataset.resId;
        if (state.selectedResId === "res_8bit") state.visited8Bit = true;
        notify();
        render();
      });
    });

    container.querySelector('[data-action="check-activity"]')?.addEventListener("click", validateActivity);

    DATA.padlockQcm.forEach((q) => {
      container.querySelectorAll(`input[name="${uid}_${q.id}"]`).forEach((radio) => {
        radio.addEventListener("change", () => {
          state.qcmAnswers[q.id] = radio.value;
          notify();
        });
      });
    });

    container.querySelector('[data-action="check-qcm"]')?.addEventListener("click", validateQcm);
  }

  render();

  return {
    getState: () => structuredClone(state),
    reset: () => {
      state = createDefaultState();
      messages = [];
      qcmResult = null;
      notify();
      render();
    },
    destroy: () => {
      destroyed = true;
      container.innerHTML = "";
    }
  };
}

window.Etape5Serre = {
  id: DATA.id,
  number: DATA.number,
  title: DATA.title,
  competency: DATA.competency,
  padlockType: DATA.padlockType,
  mount
};
})();