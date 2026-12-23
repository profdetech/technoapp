// missions/serre-automatisee-3e/etape-6-binaire-8bits.js
// Compétence SFC 1.4.3a — Registre d'état 8 bits + conversions binaire <-> décimal (0 à 255)
// Cadenas : validation directe après réussite de Atelier A + B1 + B2 + B3.
// Règle stricte : la somme décimale est masquée par défaut dans B1, B2, B3 ;
// l'indice ne se débloque qu'après 1 erreur sur le défi actif ; le bac à sable s'ouvre après B1–B3.

(() => {
const DATA = {
  id: "step_6_binary_8bit",
  number: 6,
  title: "Encoder et décoder sur 8 bits (1 octet)",
  competency: "SFC 1.4.3a",
  padlockType: "direct_validation",
  memo: [
    "1 bit = 0 ou 1 ; 1 octet = 8 bits = 2⁸ = 256 combinaisons possibles (de 0 à 255).",
    "Convention d’écriture : bit de poids fort b7 à gauche (poids 128), bit de poids faible b0 à droite (poids 1).",
    "Méthode : additionner les poids des bits à 1 (binaire → décimal), ou soustraire successivement les plus grands poids possibles en partant de 128 (décimal → binaire)."
  ],
  weights: [128, 64, 32, 16, 8, 4, 2, 1],
  bitNames: ["b7", "b6", "b5", "b4", "b3", "b2", "b1", "b0"],
  workshopA: {
    byte: "01000101",
    instructions: "L’écran de maintenance affiche l’octet d’état 01000101 (de b7 à b0). Coche les éléments actuellement actifs (1).",
    bitsMap: [
      { bit: "b7", weight: 128, label: "Alerte température haute (≥ 34 °C)" },
      { bit: "b6", weight: 64, label: "Alerte réservoir vide" },
      { bit: "b5", weight: 32, label: "Mode manuel actif" },
      { bit: "b4", weight: 16, label: "Batterie faible (inférieure à 20 %)" },
      { bit: "b3", weight: 8, label: "Éclairage horticole allumé" },
      { bit: "b2", weight: 4, label: "Pompe d’arrosage active" },
      { bit: "b1", weight: 2, label: "Lucarne ouverte / en ouverture" },
      { bit: "b0", weight: 1, label: "Alimentation système active" }
    ],
    expectedBits: ["b6", "b2", "b0"],
    successFeedback: "Bien lu ! Bonus diagnostic : la pompe d’arrosage (b2 = 1) tourne alors que le réservoir est vide (b6 = 1). Dans un vrai programme, la chaîne d’information doit bloquer la pompe pour éviter de la griller !"
  },
  challenges: [
    {
      id: "B1",
      direction: "binary_to_decimal",
      prompt: "La sonde envoie l’octet de température 00011011. Saisis la valeur décimale (en °C).",
      inputByte: "00011011",
      expectedDecimal: 27,
      hint: "Repère les colonnes où se trouve un 1 (b4, b3, b1, b0) et additionne leurs poids."
    },
    {
      id: "B2",
      direction: "decimal_to_binary",
      prompt: "Règle les 8 interrupteurs pour coder une humidité du sol de 74 %.",
      inputDecimal: 74,
      expectedByte: "01001010",
      hint: "Quel est le plus grand poids inférieur ou égal à 74 ? C’est 64 (b6 = 1). Il reste ensuite 74 − 64 = 10 à coder."
    },
    {
      id: "B3",
      direction: "decimal_to_binary",
      prompt: "Règle les 8 interrupteurs pour coder une luminosité mesurée à 197.",
      inputDecimal: 197,
      expectedByte: "11000101",
      hint: "Commence par b7 = 1 (128). Il reste 197 − 128 = 69. Continue avec le plus grand poids qui tient dans 69."
    }
  ],
  finalSuccess: "Tous les cadenas sont ouverts ! Sur 1 octet (8 bits), tu peux représenter 256 valeurs entières de 0 (00000000) à 255 (11111111). Passe maintenant au quiz final pour obtenir ton Code Bilan !"
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sameSet = (a, b) => a.length === b.length && b.every((x) => a.includes(x));

let uidSeq = 0;

function createDefaultState() {
  return {
    workshopASelected: [],
    workshopADone: false,
    b1Input: "",
    b2Bits: [0, 0, 0, 0, 0, 0, 0, 0],
    b3Bits: [0, 0, 0, 0, 0, 0, 0, 0],
    done: { B1: false, B2: false, B3: false },
    errors: { B1: 0, B2: 0, B3: 0 },
    hintShown: { B1: false, B2: false, B3: false },
    sandboxBits: [0, 0, 0, 0, 0, 0, 0, 0],
    unlocked: false
  };
}

function mount(container, hooks = {}) {
  const uid = `serre_s6_${++uidSeq}`;
  let state = hooks.state ? { ...createDefaultState(), ...hooks.state } : createDefaultState();
  let msgs = { A: null, B1: null, B2: null, B3: null };
  let destroyed = false;

  const notify = () => {
    if (typeof hooks.onStateChange === "function") {
      hooks.onStateChange(structuredClone(state));
    }
  };

  function checkFinalUnlock() {
    if (state.workshopADone && state.done.B1 && state.done.B2 && state.done.B3 && !state.unlocked) {
      state.unlocked = true;
      notify();
      if (typeof hooks.onUnlock === "function") {
        hooks.onUnlock({ stepId: DATA.id, number: DATA.number });
      }
    }
  }

  function renderBitSwitches(groupKey, bitsArr, readOnly = false) {
    return `
      <div class="serre-byte-grid" role="group" aria-label="Octet 8 bits de b7 à b0">
        ${DATA.bitNames.map((name, i) => `
          <div class="serre-bit-col">
            <span class="serre-bit-name">${name}</span>
            <span class="serre-bit-weight">${DATA.weights[i]}</span>
            ${readOnly
              ? `<span class="serre-bit-static" aria-label="${name} poids ${DATA.weights[i]} vaut ${bitsArr[i]}">${bitsArr[i]}</span>`
              : `<button type="button" class="serre-bit-btn ${bitsArr[i] === 1 ? "is-one" : "is-zero"}"
                         data-bit-group="${groupKey}" data-bit-idx="${i}"
                         aria-pressed="${bitsArr[i] === 1}"
                         aria-label="${name}, poids ${DATA.weights[i]}, valeur actuelle ${bitsArr[i]}. Activer pour basculer.">
                   ${bitsArr[i]}
                 </button>`}
          </div>`).join("")}
      </div>`;
  }

  function checkWorkshopA() {
    if (sameSet(state.workshopASelected, DATA.workshopA.expectedBits)) {
      state.workshopADone = true;
      msgs.A = { type: "success", text: `✓ ${DATA.workshopA.successFeedback}` };
      checkFinalUnlock();
    } else {
      msgs.A = { type: "error", text: "✗ Compare chaque chiffre de gauche (b7) à droite (b0) avec 01000101 et coche uniquement les bits égaux à 1." };
    }
    notify();
    render();
  }

  function checkB1() {
    const raw = String(state.b1Input || "").trim();
    if (/^\d+$/.test(raw) && Number(raw) === 27) {
      state.done.B1 = true;
      msgs.B1 = { type: "success", text: "✓ Exact ! 00011011 = 16 + 8 + 2 + 1 = 27 °C." };
      checkFinalUnlock();
    } else {
      state.errors.B1++;
      msgs.B1 = { type: "error", text: "✗ Ce n’est pas la bonne valeur entière. Vérifie les colonnes où le bit vaut 1." };
    }
    notify();
    render();
  }

  function checkSwitchChallenge(id, bitsArr, expectedByte, okText) {
    if (bitsArr.join("") === expectedByte) {
      state.done[id] = true;
      msgs[id] = { type: "success", text: `✓ ${okText}` };
      checkFinalUnlock();
    } else {
      state.errors[id]++;
      msgs[id] = { type: "error", text: "✗ La combinaison d’interrupteurs ne correspond pas à la valeur demandée. Réessaie !" };
    }
    notify();
    render();
  }

  function renderChallengeBlock(ch) {
    const isDone = state.done[ch.id];
    const errCount = state.errors[ch.id];
    const hintUnlocked = errCount >= 1;
    const msg = msgs[ch.id];

    let bodyHtml = "";
    if (ch.id === "B1") {
      bodyHtml = `
        ${renderBitSwitches("B1_RO", ch.inputByte.split("").map(Number), true)}
        <label class="serre-inline-field" for="${uid}_b1_input">
          Température décimale (°C) :
          <input id="${uid}_b1_input" type="text" inputmode="numeric" value="${esc(state.b1Input)}" ${isDone ? "disabled" : ""} style="width:6em" />
        </label>`;
    } else if (ch.id === "B2") {
      bodyHtml = `
        ${renderBitSwitches("b2Bits", state.b2Bits, isDone)}
        <p class="serre-mono-byte">Octet saisi : <code>${state.b2Bits.join("")}</code></p>`;
    } else {
      bodyHtml = `
        ${renderBitSwitches("b3Bits", state.b3Bits, isDone)}
        <p class="serre-mono-byte">Octet saisi : <code>${state.b3Bits.join("")}</code></p>`;
    }

    return `
      <article class="serre-challenge ${isDone ? "is-done" : ""}">
        <h4>Défi ${ch.id} ${isDone ? "— ✓ Validé" : ""}</h4>
        <p>${esc(ch.prompt)}</p>
        ${bodyHtml}
        <div class="serre-actions-row">
          <button type="button" class="serre-btn-primary" data-check-ch="${ch.id}" ${isDone ? "disabled" : ""}>Vérifier ${ch.id}</button>
          ${hintUnlocked && !isDone
            ? `<button type="button" class="serre-btn" data-toggle-hint="${ch.id}">Indice : afficher la décomposition</button>`
            : ""}
        </div>
        ${state.hintShown[ch.id] && hintUnlocked && !isDone
          ? `<p class="serre-msg serre-msg-info">Indice : ${esc(ch.hint)}</p>`
          : ""}
        ${msg ? `<p class="serre-msg serre-msg-${msg.type}" role="status">${esc(msg.text)}</p>` : ""}
      </article>`;
  }

  function render() {
    if (destroyed) return;
    const allBDone = state.done.B1 && state.done.B2 && state.done.B3;

    const sandboxSum = state.sandboxBits.reduce((acc, b, i) => acc + (b ? DATA.weights[i] : 0), 0);
    const sandboxTerms = DATA.weights.filter((_, i) => state.sandboxBits[i] === 1);
    const sandboxHtml = allBDone ? `
      <section class="serre-zone" aria-labelledby="${uid}_sb_title">
        <h3 id="${uid}_sb_title">Bac à sable libre (0 à 255)</h3>
        <p>Explore librement toutes les combinaisons d’un octet : la somme décimale est affichée en direct.</p>
        ${renderBitSwitches("sandboxBits", state.sandboxBits, false)}
        <p class="serre-mono-byte">
          Octet : <code>${state.sandboxBits.join("")}</code> · Valeur décimale : <strong>${sandboxSum}</strong>
          (${sandboxTerms.length ? sandboxTerms.join(" + ") : "0"} = ${sandboxSum})
        </p>
      </section>` : `
      <p class="serre-locked-info">🔒 Le bac à sable libre (avec somme décimale en direct) s’ouvrira une fois les défis B1, B2 et B3 validés.</p>`;

    container.innerHTML = `
      <section class="serre-step" data-step-id="${esc(DATA.id)}">
        <header class="serre-step-header">
          <p class="serre-badge">Étape ${DATA.number} / 6 · ${esc(DATA.competency)} · ~11 min</p>
          <h2>${esc(DATA.title)}</h2>
          <details class="serre-memo">
            <summary>Mémo : binaire sur 8 bits (1 octet, de 0 à 255)</summary>
            <ul>${DATA.memo.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
          </details>
        </header>

        <section class="serre-zone">
          <h3>Atelier A — Registre d’état de la serre (8 drapeaux) ${state.workshopADone ? "— ✓ Validé" : ""}</h3>
          <p>${esc(DATA.workshopA.instructions)}</p>
          ${renderBitSwitches("A_RO", DATA.workshopA.byte.split("").map(Number), true)}
          <div class="serre-table-wrap">
            <table class="serre-table">
              <thead>
                <tr><th scope="col">Actif (1)</th><th scope="col">Bit</th><th scope="col">Poids</th><th scope="col">Signification quand le bit vaut 1</th></tr>
              </thead>
              <tbody>
                ${DATA.workshopA.bitsMap.map((row) => `
                  <tr>
                    <td>
                      <input type="checkbox" data-wa-bit="${row.bit}" aria-label="${esc(row.bit)} — ${esc(row.label)}"
                             ${state.workshopASelected.includes(row.bit) ? "checked" : ""} ${state.workshopADone ? "disabled" : ""} />
                    </td>
                    <td><code>${row.bit}</code></td>
                    <td>${row.weight}</td>
                    <td>${esc(row.label)}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
          <button type="button" class="serre-btn-primary" data-action="check-a" ${state.workshopADone ? "disabled" : ""}>Vérifier l’atelier A</button>
          ${msgs.A ? `<p class="serre-msg serre-msg-${msgs.A.type}" role="status">${esc(msgs.A.text)}</p>` : ""}
        </section>

        <section class="serre-zone">
          <h3>Atelier B — Rampe de conversion 8 bits (3 défis)</h3>
          <p class="serre-hint">La somme décimale reste masquée pendant les défis. Un indice est proposé après 1 erreur.</p>
          ${DATA.challenges.map((ch) => renderChallengeBlock(ch)).join("")}
        </section>

        ${sandboxHtml}

        ${state.unlocked
          ? `<p class="serre-msg serre-msg-success" role="status"><strong>🔓 Cadenas 6 ouvert !</strong> ${esc(DATA.finalSuccess)}</p>`
          : `<p class="serre-locked-info">🔒 Valide l’atelier A ainsi que B1, B2 et B3 pour ouvrir le dernier cadenas.</p>`}
      </section>
    `;

    bindEvents();
  }

  function bindEvents() {
    container.querySelectorAll("[data-wa-bit]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const bit = cb.dataset.waBit;
        if (cb.checked) {
          if (!state.workshopASelected.includes(bit)) state.workshopASelected.push(bit);
        } else {
          state.workshopASelected = state.workshopASelected.filter((x) => x !== bit);
        }
        notify();
      });
    });

    container.querySelector('[data-action="check-a"]')?.addEventListener("click", checkWorkshopA);

    container.querySelector(`#${uid}_b1_input`)?.addEventListener("input", (e) => {
      state.b1Input = e.target.value;
      notify();
    });

    container.querySelectorAll("[data-bit-group]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const group = btn.dataset.bitGroup;
        const idx = Number(btn.dataset.bitIdx);
        state[group][idx] = state[group][idx] === 1 ? 0 : 1;
        notify();
        render();
      });
    });

    container.querySelectorAll("[data-check-ch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.checkCh;
        if (id === "B1") checkB1();
        if (id === "B2") checkSwitchChallenge("B2", state.b2Bits, "01001010", "Exact ! 74 = 64 + 8 + 2 → 01001010.");
        if (id === "B3") checkSwitchChallenge("B3", state.b3Bits, "11000101", "Exact ! 197 = 128 + 64 + 4 + 1 → 11000101.");
      });
    });

    container.querySelectorAll("[data-toggle-hint]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.toggleHint;
        state.hintShown[id] = true;
        notify();
        render();
      });
    });
  }

  render();

  return {
    getState: () => structuredClone(state),
    reset: () => {
      state = createDefaultState();
      msgs = { A: null, B1: null, B2: null, B3: null };
      notify();
      render();
    },
    destroy: () => {
      destroyed = true;
      container.innerHTML = "";
    }
  };
}

window.Etape6Serre = {
  id: DATA.id,
  number: DATA.number,
  title: DATA.title,
  competency: DATA.competency,
  padlockType: DATA.padlockType,
  mount
};
})();