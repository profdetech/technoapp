const ProfMode = (() => {
  const demo = new URLSearchParams(window.location.search).get("prof-demo") === "1";
  const localDebugKey = "antigravity_prof_local";
  const localDebugSession = isLocalDebug();
  let adapter = null;
  let access = null;
  let pendingDemo = false;
  let dialog = null;
  let reopenAfterClose = false;

  function isLocalHost() {
    return ["http:", "https:"].includes(window.location.protocol) &&
      ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
  }

  function isLocalDebug() {
    if (!isLocalHost()) return false;
    try {
      return localStorage.getItem(localDebugKey) === "1";
    } catch (error) {
      console.error("Impossible de lire le mode professeur local :", error);
      return false;
    }
  }

  function setLocalDebug(enabled) {
    if (!isLocalHost()) throw new Error("Le mode professeur local nécessite un serveur local.");
    if (enabled) localStorage.setItem(localDebugKey, "1");
    else localStorage.removeItem(localDebugKey);
  }

  function isLocalDebugSession() {
    return localDebugSession;
  }

  function isDemo() {
    return demo;
  }

  function isDemoOpen() {
    return Boolean(dialog?.open);
  }

  function requestDemo() {
    if (demo) return;
    if (dialog) {
      if (!dialog.open) reopenAfterClose = true;
      return;
    }
    if (!adapter) {
      pendingDemo = true;
      return;
    }
    openDemo();
  }

  function bindAccess({
    badge, trigger, input, error, modal, submit, cancel, expected, isActive, onActivate, onDeactivate,
    badgeArmedClass, triggerArmedClass, showTrigger = false, useTabIndex = false,
    hiddenModal = false, hiddenError = false, trimPassword = false,
    keepArmedWhenActive = false, armTimeoutMs = 5000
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
    const activate = () => {
      onActivate();
      try {
        requestDemo();
      } catch (openError) {
        onDeactivate();
        console.error("Impossible d'ouvrir la démonstration professeur :", openError);
        error.textContent = "Impossible d'ouvrir la démonstration. Recharge la page et réessaie.";
        setError(true);
        setModal(true);
      }
    };
    access = {
      activate,
      deactivate: () => {
        setArmed(false);
        onDeactivate();
      },
      focus: () => badge.focus()
    };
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
      activate();
    };

    const arm = () => {
      setArmed(true);
      if (showTrigger) trigger.style.display = "inline-block";
      clearTimeout(timer);
      if (armTimeoutMs !== null) {
        timer = setTimeout(() => {
          if (!keepArmedWhenActive || !isActive()) setArmed(false);
        }, armTimeoutMs);
      }
    };
    badge.addEventListener("click", arm);
    if (!badge.matches("button, a[href], input")) {
      if (!badge.hasAttribute("tabindex")) badge.tabIndex = 0;
      badge.setAttribute("role", "button");
      badge.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          arm();
        }
      });
    }
    trigger.addEventListener("click", () => {
      if (!armed || (triggerArmedClass && !trigger.classList.contains(triggerArmedClass))) return;
      if (localDebugSession && !demo) {
        clearTimeout(timer);
        if (!keepArmedWhenActive) setArmed(false);
        activate();
        return;
      }
      input.value = "";
      setError(false);
      setModal(true);
      setTimeout(() => input.focus(), 50);
    });
    cancel.addEventListener("click", close);
    submit.addEventListener("click", validate);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        validate();
      }
      if (event.key === "Escape") close();
    });
    modal.addEventListener("click", (event) => {
      if (event.target === modal) close();
    });
    if (localDebugSession && !demo) {
      setTimeout(() => {
        if (isActive()) return;
        if (keepArmedWhenActive) setArmed(true);
        activate();
      }, 0);
    }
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

    if (pendingDemo) {
      pendingDemo = false;
      openDemo();
    }
  }

  function openDemo() {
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
    };
    window.addEventListener("message", onMessage);
    unlock.addEventListener("click", () => run("unlock"));
    quiz.addEventListener("click", () => run("quiz"));
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      const reopen = reopenAfterClose;
      reopenAfterClose = false;
      window.removeEventListener("message", onMessage);
      clearTimeout(loadingTimeout);
      dialog.remove();
      dialog = null;
      adapter.resume?.(Date.now() - startedAt);
      access.deactivate();
      document.dispatchEvent(new Event("prof-demo-closed"));
      if (previousFocus?.isConnected && previousFocus.getClientRects().length) previousFocus.focus();
      else access.focus();
      if (reopen) access.activate();
    }, { once: true });

    const url = new URL(window.location.href);
    url.searchParams.set("prof-demo", "1");
    url.hash = "";
    frame.src = url.href;
    try {
      dialog.showModal();
    } catch (error) {
      window.removeEventListener("message", onMessage);
      clearTimeout(loadingTimeout);
      dialog.remove();
      dialog = null;
      throw error;
    }
    close.focus();
  }

  function runDemo(action) {
    if (!demo || !adapter) throw new Error("La démonstration n'est pas initialisée.");
    if (action === "unlock") adapter.unlock();
    else if (action === "quiz") adapter.quiz();
    else throw new Error("Action professeur inconnue.");
  }

  return {
    bind, bindAccess, isDemo, isDemoOpen, isLocalHost,
    isLocalDebug, isLocalDebugSession, setLocalDebug, runDemo
  };
})();

window.ProfMode = ProfMode;
