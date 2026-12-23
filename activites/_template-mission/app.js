MissionEngine.start({
  initActivity: () => {
    document.getElementById("btn-m1-demo").addEventListener("click", () => {
      const check = document.getElementById("m1-chk-action");
      check.classList.add("ok");
      check.textContent = "✅ Action réalisée";
      MissionEngine.unlockLock(1);
    });

    document.getElementById("btn-m2-demo").addEventListener("click", () => {
      const check = document.getElementById("m2-chk-action");
      check.classList.add("ok");
      check.textContent = "✅ Atelier validé";
      MissionEngine.unlockLock(2);
    });
  }
});
