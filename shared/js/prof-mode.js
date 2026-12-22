const ProfMode = (() => {
  const demo = new URLSearchParams(window.location.search).get("prof-demo") === "1";
  let adapter = null;
  let dialog = null;

  function isDemo() {
    return demo;
  }

  function isDemoOpen() {
    return Boolean(dialog?.open);
  }

  function bindAccess({
    badge, trigger, input, error, modal, submit, cancel, expected, isActive, onActivate,
    badgeArmedClass, triggerArmedClass, showTrigger = false, useTabIndex = false,
    hiddenModal = false, hiddenError = false, trimPassword = false,
    keepArmedWhenActive = false, onReopen
  }) {
    let armed = false;
    let timer = null;
    const invalidMessage = error.textContent;
    const setArmed = (value) => {
      armed = value;
      trigger.disabled = !value;
      if (badgeArmedClass) badge.classList.toggle(badgeArmedClass, value);
      if (triggerArmedClass) trigger.classList.toggle(triggerArmedClass, value);
      if (useTabIndex) {
        if (value) trigger.removeAttribute("tabindex");
        else trigger.setAttribute("tabindex", "-1");
      }
    };
    const setModal = (visible) => modal.classList.toggle(hiddenModal ? "hidden" : "open", hiddenModal ? !visible : visible);
    const setError = (visible) => error.classList.toggle(hiddenError ? "hidden" : "show", hiddenError ? !visible : visible);
    const close = () => setModal(false);
    const validate = () => {
      const password = typeof expected === "function" ? expected() : expected;
      if (!password) {
        error.textContent = "Le mode enseignant n'est pas configuré pour cette mission.";
        setError(true);
        return;
      }
      const value = trimPassword ? input.value.trim() : input.value;
      if (value !== password) {
        error.textContent = invalidMessage;
        setError(true);
        input.select();
        return;
      }
      clearTimeout(timer);
      if (!keepArmedWhenActive) setArmed(false);
      close();
      onActivate();
    };

    badge.addEventListener("click", () => {
      if (isActive() && onReopen) {
        onReopen();
        return;
      }
      setArmed(true);
      if (showTrigger) trigger.style.display = "inline-block";
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!keepArmedWhenActive || !isActive()) setArmed(false);
      }, 5000);
    });
    trigger.addEventListener("click", () => {
      if (isActive() && onReopen) {
        onReopen();
        return;
      }
      if (!armed || (triggerArmedClass && !trigger.classList.contains(triggerArmedClass))) return;
      input.value = "";
      setError(false);
      setModal(true);
      setTimeout(() => input.focus(), 50);
    });
    cancel.addEventListener("click", close);
    submit.addEventListener("click", validate);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") validate();
      if (event.key === "Escape") close();
    });
    modal.addEventListener("click", (event) => {
      if (event.target === modal) close();
    });
  }

  function bind(options) {
    adapter = options;
    if (demo) {
      window.parent.postMessage(
        { type: "mission-prof-demo-ready" },
        window.location.origin === "null" ? "*" : window.location.origin
      );
      return;
    }

    const unlockButton = document.querySelector(options.unlockSelector);
    if (!unlockButton) {
      console.error("Le bouton de déverrouillage professeur est introuvable.");
      return;
    }
    const quizButton = document.createElement("button");
    quizButton.type = "button";
    quizButton.className = unlockButton.className;
    quizButton.textContent = "🧪 Démonstration : quiz tout faux";
    unlockButton.after(quizButton);

    unlockButton.addEventListener("click", (event) => {
      if (!options.isActive()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      openDemo("unlock");
    }, true);
    quizButton.addEventListener("click", () => {
      if (options.isActive()) openDemo("quiz");
    });
  }

  function openDemo(initialAction) {
    if (dialog) return;
    const startedAt = Date.now();
    const previousFocus = document.activeElement;
    dialog = document.createElement("dialog");
    dialog.className = "prof-demo-dialog";
    dialog.dataset.profDemoOverlay = "";
    dialog.setAttribute("aria-label", "Démonstration professeur");
    dialog.innerHTML = `
      <div class="prof-demo-toolbar">
        <strong>🧪 Démonstration — aucune progression ni journal enregistré</strong>
        <button type="button" class="btn-secondary" data-demo-unlock disabled>🔓 Débloquer les cadenas</button>
        <button type="button" class="btn-secondary" data-demo-quiz disabled>Quiz : toutes les réponses fausses</button>
        <button type="button" class="btn-secondary" data-demo-close>Fermer la démonstration</button>
      </div>
      <p class="prof-demo-status" role="status">Chargement de la démonstration…</p>
      <iframe title="Mission en démonstration professeur"></iframe>
    `;
    document.body.appendChild(dialog);

    const frame = dialog.querySelector("iframe");
    const status = dialog.querySelector(".prof-demo-status");
    const unlock = dialog.querySelector("[data-demo-unlock]");
    const quiz = dialog.querySelector("[data-demo-quiz]");
    const close = dialog.querySelector("[data-demo-close]");
    let ready = false;
    const loadingTimeout = setTimeout(() => {
      if (!ready) status.textContent = "Le chargement de la démonstration a échoué. Ferme cette fenêtre et réessaie.";
    }, 15000);
    const run = (action) => {
      if (!ready) return;
      try {
        frame.contentWindow.ProfMode.runDemo(action);
        status.textContent = action === "quiz"
          ? "Bilan de démonstration : toutes les réponses sont fausses."
          : "Cadenas débloqués pour la démonstration.";
      } catch (error) {
        console.error("Impossible de lancer la démonstration :", error);
        status.textContent = "Impossible de lancer la démonstration. Ferme cette fenêtre et réessaie.";
      }
    };
    const onMessage = (event) => {
      if (event.origin !== window.location.origin || event.source !== frame.contentWindow ||
          event.data?.type !== "mission-prof-demo-ready") return;
      ready = true;
      clearTimeout(loadingTimeout);
      unlock.disabled = false;
      quiz.disabled = false;
      run("unlock");
      if (initialAction === "quiz") run("quiz");
    };
    window.addEventListener("message", onMessage);
    unlock.addEventListener("click", () => run("unlock"));
    quiz.addEventListener("click", () => run("quiz"));
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      window.removeEventListener("message", onMessage);
      clearTimeout(loadingTimeout);
      dialog.remove();
      dialog = null;
      options.resume?.(Date.now() - startedAt);
      document.dispatchEvent(new Event("prof-demo-closed"));
      previousFocus?.focus();
    }, { once: true });

    const url = new URL(window.location.href);
    url.searchParams.set("prof-demo", "1");
    url.hash = "";
    frame.src = url.href;
    dialog.showModal();
    close.focus();
  }

  function runDemo(action) {
    if (!demo || !adapter) throw new Error("La démonstration n'est pas initialisée.");
    if (action === "unlock") adapter.unlock();
    else if (action === "quiz") adapter.quiz();
    else throw new Error("Action professeur inconnue.");
  }

  return { bind, bindAccess, isDemo, isDemoOpen, runDemo };
})();

window.ProfMode = ProfMode;
