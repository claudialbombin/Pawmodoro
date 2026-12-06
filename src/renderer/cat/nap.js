// Nap breaks in the cat window. In the default style the full-screen break
// window takes over (and this window is hidden), so the basket nap here is
// what shows if the break screen is closed; in "stay in corner" mode the cat
// simply dozes at its desk while the break counts down on the clock.
(function () {
  'use strict';

  const { CatArt, RestTips, catView, timerDial } = window.Pawmodoro;
  const catEl = catView.element;
  const card = document.getElementById('nap-card');
  const tipEl = card.querySelector('.nap-tip');
  const skipButton = card.querySelector('.nap-skip');

  let napping = false;

  function enterNap(style) {
    napping = true;
    catEl.classList.add('sleepy');
    if (style === 'basket') {
      catEl.classList.add('napping');
      document.body.classList.add('napping');
      catEl.innerHTML = CatArt.renderSleepingCat(catView.getCoat());
      tipEl.textContent = RestTips.pick();
      card.classList.add('visible');
    } else {
      timerDial.showBubble('Break time 💤');
    }
  }

  function leaveNap() {
    if (!napping) return;
    napping = false;
    card.classList.remove('visible');
    catEl.classList.remove('napping', 'sleepy');
    document.body.classList.remove('napping');
    catView.render();
  }

  function onState(state) {
    const shouldNap = state.phase === 'break';
    if (shouldNap && !napping) enterNap(state.breakStyle);
    if (!shouldNap && napping) leaveNap();
  }

  skipButton.addEventListener('click', (event) => {
    event.stopPropagation();
    window.meow.timer.skipBreak();
  });

  window.meow.timer.onState(onState);
  window.meow.timer.getState().then(onState);

  window.meow.timer.onBreakComplete(() => {
    timerDial.showBubble('Stretch done — ready when you are!');
  });

  window.Pawmodoro.nap = { isNapping: () => napping };
})();
