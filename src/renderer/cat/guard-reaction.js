// The cat shakes its head when the focus guard spots a distraction.
(function () {
  'use strict';

  const catEl = window.Pawmodoro.catView.element;
  const { showBubble } = window.Pawmodoro.timerDial;

  function shake() {
    catEl.classList.remove('shake');
    // Force a reflow so the animation restarts if it is already running.
    void catEl.offsetWidth;
    catEl.classList.add('shake');
    setTimeout(() => catEl.classList.remove('shake'), 900);
  }

  window.meow.guard.onWarned(({ site }) => {
    shake();
    showBubble(`Psst… ${site} can wait 🐾`);
  });

  window.meow.guard.onBlocked(({ site, action }) => {
    shake();
    showBubble(action === 'minimize' ? `Tucked ${site} away 🐾` : `Closed ${site}. Back to it!`);
  });
})();
