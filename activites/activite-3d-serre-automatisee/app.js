MissionEngine.start({
  profCode: "profdetech",
  confirmGenerateCode: () => UI.confirm({
    title: "Générer ton Code Bilan ?",
    message: "Le quiz sera définitivement verrouillé après cette génération.",
    confirmLabel: "Générer le code"
  }),
  confirmRestartMission: () => window.confirm("Recommencer toute la mission depuis le début ?"),
  initActivity: () => {
    const selectedActors = new Set();
    document.querySelectorAll(".actor-choice").forEach((button) => {
      button.addEventListener("click", () => {
        button.classList.toggle("selected");
        const key = button.dataset.actor || button.dataset.use;
        if (button.classList.contains("selected")) selectedActors.add(key);
        else selectedActors.delete(key);
      });
    });

    document.getElementById("btn-step1").addEventListener("click", () => {
      const requiredActors = ["eleve", "prof", "agent"];
      const sondeSelected = selectedActors.has("sonde");
      const useSelected = ["mesures", "seuils", "ouvrir", "eau"].every((key) => selectedActors.has(key));
      const uxValid = document.getElementById("ux-error").value === "ok" &&
        document.getElementById("ux-access").value === "ok";
      const feedback = document.getElementById("step1-feedback");
      if (requiredActors.every((key) => selectedActors.has(key)) && useSelected && !sondeSelected && uxValid) {
        feedback.className = "activity-feedback show ok";
        feedback.textContent = "Audit utilisateur validé : les 3 acteurs, les 4 cas d'utilisation et les améliorations sont exacts.";
        document.getElementById("m1-chk-action").className = "check-item ok";
        document.getElementById("m1-chk-action").textContent = "✅ 3 acteurs placés";
        MissionEngine.unlockLock(1);
      } else {
        feedback.className = "activity-feedback show ko";
        feedback.textContent = sondeSelected
          ? "Erreur : la sonde est un composant interne, pas un acteur."
          : "Complète les 3 acteurs, les 4 cas d'utilisation et les 2 améliorations.";
      }
    });

    document.getElementById("btn-step2").addEventListener("click", () => {
      const raw = document.getElementById("repair-index").value.trim().replace(",", ".");
      const repairIndex = Number(raw);
      const model = document.querySelector('input[name="model-choice"]:checked')?.value;
      const feedback = document.getElementById("step2-feedback");
      if (repairIndex === 8.2 && model === "eco") {
        feedback.className = "activity-feedback show ok";
        feedback.textContent = "Choix validé : 82 / 100 = 8,2 / 10. EcoSerre est la seule solution conforme.";
        document.getElementById("m2-chk-action").className = "check-item ok";
        document.getElementById("m2-chk-action").textContent = "✅ 15 critères évalués";
        MissionEngine.unlockLock(2);
      } else {
        feedback.className = "activity-feedback show ko";
        feedback.textContent = "Vérifie l'indice (82 / 10) et retire les modèles qui dépassent une exigence éliminatoire.";
      }
    });

    document.getElementById("btn-step3").addEventListener("click", () => {
      const cards = [...document.querySelectorAll("#energy-chain .chain-card")];
      const valid = cards.every((card) => card.querySelector("select").value === "ok");
      const feedback = document.getElementById("step3-feedback");
      if (valid) {
        feedback.className = "activity-feedback show ok";
        feedback.textContent = "Chaîne d'énergie validée : ALIMENTER → DISTRIBUER → CONVERTIR → TRANSMETTRE.";
        document.getElementById("m3-chk-action").className = "check-item ok";
        document.getElementById("m3-chk-action").textContent = "✅ 4 blocs ordonnés";
        MissionEngine.unlockLock(3);
      } else {
        feedback.className = "activity-feedback show ko";
        feedback.textContent = "Une fonction ou un constituant est incorrect. Écarte les constituants de la chaîne d'information.";
      }
    });

    const temp = document.getElementById("greenhouse-temp");
    const tempValue = document.getElementById("temp-value");
    const fdcHigh = document.getElementById("fdc-high");
    const fdcLow = document.getElementById("fdc-low");
    const display = document.getElementById("greenhouse-display");
    const scenarios = new Set();

    fdcHigh.addEventListener("change", () => { if (fdcHigh.checked) fdcLow.checked = false; updateGreenhouse(); });
    fdcLow.addEventListener("change", () => { if (fdcLow.checked) fdcHigh.checked = false; updateGreenhouse(); });
    temp.addEventListener("input", () => { tempValue.textContent = `${temp.value} °C`; updateGreenhouse(); });

    function updateGreenhouse() {
      const t = Number(temp.value);
      if (t >= 34 && fdcHigh.checked) display.textContent = "ALERTE CHALEUR — Lucarne ouverte";
      else if (t > 26 && !fdcHigh.checked) display.textContent = "Ventilation : OUVERTURE";
      else if (t > 26 && fdcHigh.checked) display.textContent = "Lucarne OUVERTE";
      else if (t < 22 && !fdcLow.checked) display.textContent = "Ventilation : FERMETURE";
      else if (t < 22 && fdcLow.checked) display.textContent = "Lucarne FERMÉE";
      else display.textContent = "Température OK — maintien de l'état";
    }

    document.getElementById("sc-open").addEventListener("click", () => {
      temp.value = 28; tempValue.textContent = "28 °C"; fdcHigh.checked = false; fdcLow.checked = true; updateGreenhouse();
      if (display.textContent === "Ventilation : OUVERTURE") scenarios.add("open");
    });
    document.getElementById("sc-stop").addEventListener("click", () => {
      temp.value = 28; tempValue.textContent = "28 °C"; fdcHigh.checked = true; fdcLow.checked = false; updateGreenhouse();
      if (display.textContent === "Lucarne OUVERTE") scenarios.add("stop");
    });
    document.getElementById("sc-alert").addEventListener("click", () => {
      temp.value = 34; tempValue.textContent = "34 °C"; fdcHigh.checked = true; fdcLow.checked = false; updateGreenhouse();
      if (display.textContent.startsWith("ALERTE")) scenarios.add("alert");
    });

    document.getElementById("btn-step4").addEventListener("click", () => {
      const feedback = document.getElementById("step4-feedback");
      if (scenarios.size === 3) {
        feedback.className = "activity-feedback show ok";
        feedback.textContent = "Chaîne d'information validée : ouverture, butée haute et alerte chaleur sont sécurisées.";
        document.getElementById("m4-chk-action").className = "check-item ok";
        document.getElementById("m4-chk-action").textContent = "✅ 3 scénarios testés";
        MissionEngine.unlockLock(4);
      } else {
        feedback.className = "activity-feedback show ko";
        feedback.textContent = `Scénarios testés : ${scenarios.size} / 3. Clique sur les trois boutons rouges ci-dessus.`;
      }
    });

    let resolution256 = false;
    document.getElementById("btn-256").addEventListener("click", () => {
      resolution256 = true;
      const feedback = document.getElementById("step5-feedback");
      feedback.className = "activity-feedback show ok";
      feedback.textContent = "Résolution 8 bits consultée : 256 paliers, de 0 à 255.";
    });

    document.getElementById("btn-step5").addEventListener("click", () => {
      const choices = [...document.querySelectorAll(".signal-choice")].map((select) => select.value);
      const decimal = document.getElementById("byte-decimal").value;
      const binary = document.getElementById("byte-binary").value.trim();
      const feedback = document.getElementById("step5-feedback");
      if (choices.join("|") === "logique|analogique|numerique" && decimal === "27" && binary === "01001010" && resolution256) {
        feedback.className = "activity-feedback show ok";
        feedback.textContent = "Signaux et conversions validés : 00011011 = 27 et 74 = 01001010.";
        document.getElementById("m5-chk-action").className = "check-item ok";
        document.getElementById("m5-chk-action").textContent = "✅ Signaux classés";
        MissionEngine.unlockLock(5);
      } else {
        feedback.className = "activity-feedback show ko";
        feedback.textContent = "Vérifie les 3 natures de signaux, la résolution 8 bits, 27 en décimal et 01001010 en binaire.";
      }
    });
  }
});
