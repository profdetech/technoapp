const Etape1SignalTor = (() => {
/* --- Mission 1 : Oscilloscope TOR --- */
let torState = 0;
let torToggles = 0;
const oscHistory = new Array(45).fill(0);

const torBtn = document.getElementById("tor-push-btn");
const torStateVal = document.getElementById("tor-state-val");
const torVoltVal = document.getElementById("tor-volt-val");
const torStateBox = document.getElementById("tor-state-box");
const torVoltBox = document.getElementById("tor-volt-box");
const oscLine = document.getElementById("oscillo-line");

function setTorState(val) {
  if (val !== torState) {
    torState = val;
    torToggles++;
    const chk = document.getElementById("m1-chk-toggles");
    const shown = Math.min(torToggles, 4);
    chk.textContent = `${shown >= 4 ? "✅" : "☐"} ${shown} / 4 basculements effectués`;
    if (shown >= 4) {
      chk.classList.add("ok");
      MissionEngine.unlockLock(1);
    }
  }
  torBtn.classList.toggle("pressed", torState === 1);
  torStateVal.textContent = torState;
  torVoltVal.textContent = torState === 1 ? "3,3 V" : "0 V";
  torStateBox.classList.toggle("high", torState === 1);
  torVoltBox.classList.toggle("high", torState === 1);
}

function init() {
  torBtn.addEventListener("click", () => setTorState(torState === 0 ? 1 : 0));

  setInterval(() => {
    oscHistory.shift();
    oscHistory.push(torState);
    const pts = [];
    const startX = 50;
    const stepX = 10;
    for (let i = 0; i < oscHistory.length; i++) {
      const x = startX + i * stepX;
      const y = oscHistory[i] === 1 ? 30 : 120;
      if (i > 0 && oscHistory[i] !== oscHistory[i - 1]) {
        const prevY = oscHistory[i - 1] === 1 ? 30 : 120;
        pts.push(`${x},${prevY}`);
      }
      pts.push(`${x},${y}`);
    }
    oscLine.setAttribute("points", pts.join(" "));
  }, 120);
}

return { init };
})();
