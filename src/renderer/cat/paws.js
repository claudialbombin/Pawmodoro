// Typing buddy: every key press makes the cat tap a paw on its keyboard,
// alternating left and right like a tiny typist, and sends a letter flying.
//
// The flying letters are picked at random: the app only learns that *a* key
// was pressed, never which one.
(function () {
  'use strict';

  const catEl = window.Pawmodoro.catView.element;
  const stage = document.getElementById('stage');
  const TAP_MS = 90;
  const LETTERS = 'abcdefghijklmnopqrstuvwxyz';
  const MAX_LETTERS = 12;
  let nextSide = 'left';
  const timers = { left: null, right: null };

  function flyLetter(side) {
    if (stage.querySelectorAll('.key-letter').length >= MAX_LETTERS) return;
    const letter = document.createElement('span');
    letter.className = 'key-letter';
    letter.textContent = LETTERS[Math.floor(Math.random() * LETTERS.length)];
    // Start just above the paw that tapped, then drift up and to the left.
    letter.style.right = `${side === 'left' ? 60 : 32}px`;
    letter.style.setProperty('--dx', `${-15 - Math.random() * 50}px`);
    letter.style.setProperty('--dy', `${-55 - Math.random() * 40}px`);
    letter.style.setProperty('--spin', `${(Math.random() - 0.5) * 70}deg`);
    letter.addEventListener('animationend', () => letter.remove());
    stage.appendChild(letter);
  }

  function tap() {
    const side = nextSide;
    nextSide = side === 'left' ? 'right' : 'left';
    catEl.classList.add(`tap-${side}`);
    clearTimeout(timers[side]);
    timers[side] = setTimeout(() => catEl.classList.remove(`tap-${side}`), TAP_MS);
    flyLetter(side);
    catEl.dispatchEvent(new CustomEvent('cat-tap', { detail: { side } }));
  }

  window.meow.onKeyTap(tap);

  // When the cat window itself has focus the global hook may not see the
  // keys (e.g. before macOS access is granted), so react to local ones too.
  window.addEventListener('keydown', (event) => {
    if (!event.repeat) tap();
  });

  window.Pawmodoro.paws = { tap };
})();
