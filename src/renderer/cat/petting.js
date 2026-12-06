// Petting: press and hold on the cat and it closes its eyes, purrs and
// sends little hearts floating up.
(function () {
  'use strict';

  const catEl = window.Pawmodoro.catView.element;
  const stage = document.getElementById('stage');
  const HOLD_MS = 450;
  const HEART_EVERY_MS = 320;
  const LINGER_MS = 700;

  let holdTimer = null;
  let heartTimer = null;
  let lingerTimer = null;
  let purring = false;
  let lastPoint = { x: 100, y: 90 };

  function spawnHeart() {
    const heart = document.createElement('span');
    heart.className = 'heart';
    heart.textContent = Math.random() < 0.8 ? '♥' : '❤';
    const jitter = (Math.random() - 0.5) * 40;
    heart.style.left = `${lastPoint.x + jitter}px`;
    heart.style.top = `${lastPoint.y - 10}px`;
    heart.style.setProperty('--drift', `${(Math.random() - 0.5) * 30}px`);
    heart.style.fontSize = `${12 + Math.random() * 8}px`;
    stage.append(heart);
    heart.addEventListener('animationend', () => heart.remove());
  }

  function startPurr() {
    if (purring) return;
    purring = true;
    clearTimeout(lingerTimer);
    catEl.classList.add('purring');
    spawnHeart();
    heartTimer = setInterval(spawnHeart, HEART_EVERY_MS);
    catEl.dispatchEvent(new CustomEvent('cat-purr-start'));
  }

  function stopPurr() {
    clearTimeout(holdTimer);
    holdTimer = null;
    if (!purring) return;
    purring = false;
    clearInterval(heartTimer);
    lingerTimer = setTimeout(() => catEl.classList.remove('purring'), LINGER_MS);
    catEl.dispatchEvent(new CustomEvent('cat-purr-stop'));
  }

  catEl.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    lastPoint = { x: event.clientX, y: event.clientY };
    clearTimeout(holdTimer);
    holdTimer = setTimeout(startPurr, HOLD_MS);
  });

  // Gentle strokes keep the hearts coming from under the cursor.
  catEl.addEventListener('pointermove', (event) => {
    if (purring) lastPoint = { x: event.clientX, y: event.clientY };
  });

  // Moving the cat around is not petting.
  catEl.addEventListener('cat-drag-start', stopPurr);
  catEl.addEventListener('pointerup', stopPurr);
  catEl.addEventListener('pointercancel', stopPurr);
  window.addEventListener('blur', stopPurr);

  window.Pawmodoro.petting = { isPurring: () => purring };
})();
