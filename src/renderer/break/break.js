// The full-screen break: the pet naps in the middle while the time left and a
// progress bar count down. Skipping is always one click (or Esc) away.
(function () {
  'use strict';

  const { CatArt, TimerMath, RestTips } = window.Pawmodoro;
  const pet = document.getElementById('break-pet');
  const timeEl = document.getElementById('break-time');
  const bar = document.getElementById('break-bar');
  const fill = document.getElementById('break-fill');

  let last = null;
  let receivedAt = 0;

  function coatFrom(settings) {
    const { Coats } = window.Pawmodoro;
    const id = settings && settings.cat && settings.cat.coat;
    return Coats ? Coats.byId(id) : CatArt.DEFAULT_COAT;
  }

  function drawPet(settings) {
    pet.innerHTML = CatArt.renderSleepingCat(coatFrom(settings));
  }

  // The main process sends an update every second; in between, keep the bar
  // moving smoothly from the last known value.
  function render() {
    if (!last) return;
    const elapsed = last.running ? Date.now() - receivedAt : 0;
    const left = Math.max(0, last.remainingMs - elapsed);
    const done = last.durationMs ? 1 - left / last.durationMs : 0;
    timeEl.textContent = TimerMath.formatClock(left);
    fill.style.width = `${Math.min(100, Math.max(0, done * 100))}%`;
    bar.setAttribute('aria-valuenow', String(Math.round(done * 100)));
  }

  function onState(state) {
    last = state;
    receivedAt = Date.now();
    render();
  }

  window.meow.timer.onState(onState);
  window.meow.timer.getState().then(onState);
  setInterval(render, 250);

  document.getElementById('break-tip').textContent = RestTips.pick();
  drawPet(null);
  window.meow.settings
    .get()
    .then(drawPet)
    .catch(() => {});
  window.meow.settings.onChanged(drawPet);

  const skip = () => window.meow.timer.skipBreak();
  document.getElementById('break-skip').addEventListener('click', skip);
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') skip();
  });
})();
