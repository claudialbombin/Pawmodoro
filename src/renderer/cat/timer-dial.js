// The little desk clock: click to start/pause a focus session, drag up/down
// or scroll over it to choose how long the session lasts.
(function () {
  'use strict';

  const TimerMath = window.Pawmodoro.TimerMath;
  const clock = document.getElementById('clock');
  const face = clock.querySelector('.clock-minutes');
  const ring = clock.querySelector('.clock-ring-progress');
  const bubble = document.getElementById('clock-bubble');
  const RING_LENGTH = 2 * Math.PI * 17;
  const DRAG_THRESHOLD = 3;

  let state = null;
  let press = null;
  let bubbleTimer = null;

  ring.style.strokeDasharray = `${RING_LENGTH}`;

  function showBubble(text, sticky) {
    bubble.textContent = text;
    bubble.classList.add('visible');
    clearTimeout(bubbleTimer);
    if (!sticky) bubbleTimer = setTimeout(() => bubble.classList.remove('visible'), 1400);
  }

  function hideBubble() {
    clearTimeout(bubbleTimer);
    bubble.classList.remove('visible');
  }

  function render(next) {
    state = next;
    const idle = state.phase === 'idle';
    clock.dataset.phase = state.phase;
    clock.classList.toggle('paused', state.paused);
    clock.classList.toggle('running', state.running);
    face.textContent = idle ? state.focusMinutes : TimerMath.minutesLeft(state.remainingMs);
    const done = idle ? 0 : TimerMath.progress(state.remainingMs, state.durationMs);
    ring.style.strokeDashoffset = `${RING_LENGTH * done}`;
    clock.title = idle
      ? `Click to focus for ${state.focusMinutes} min · drag or scroll to change`
      : `${TimerMath.formatClock(state.remainingMs)} left · click to ${state.paused ? 'resume' : 'pause'}`;
    if (press && press.dragging) showBubble(`${state.focusMinutes} min`, true);
  }

  // --- pointer: click vs. vertical drag ----------------------------------------
  clock.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !state) return;
    event.stopPropagation();
    clock.setPointerCapture(event.pointerId);
    press = { y: event.clientY, startMinutes: state.focusMinutes, dragging: false };
  });

  clock.addEventListener('pointermove', (event) => {
    if (!press) return;
    const deltaY = event.clientY - press.y;
    if (!press.dragging && Math.abs(deltaY) > DRAG_THRESHOLD && state.phase === 'idle') {
      press.dragging = true;
      clock.classList.add('adjusting');
    }
    if (press.dragging) {
      const minutes = TimerMath.minutesFromDrag(press.startMinutes, deltaY);
      if (minutes !== state.focusMinutes) window.meow.timer.setMinutes(minutes);
    }
  });

  function endPress(event) {
    if (!press) return;
    const wasDrag = press.dragging;
    press = null;
    clock.classList.remove('adjusting');
    if (wasDrag) {
      hideBubble();
      return;
    }
    if (event.type !== 'pointerup') return;
    window.meow.timer.toggle();
  }

  clock.addEventListener('pointerup', endPress);
  clock.addEventListener('pointercancel', endPress);

  clock.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      if (!state || state.phase !== 'idle') return;
      const minutes = TimerMath.minutesFromWheel(state.focusMinutes, event.deltaY);
      window.meow.timer.setMinutes(minutes);
      showBubble(`${minutes} min`);
    },
    { passive: false }
  );

  clock.addEventListener('dblclick', (event) => {
    event.preventDefault();
  });

  clock.addEventListener('mouseenter', () => {
    if (state && state.phase !== 'idle') showBubble(TimerMath.formatClock(state.remainingMs));
  });

  window.meow.timer.onState(render);
  window.meow.timer.getState().then(render);

  window.meow.timer.onFocusComplete(() => {
    const catEl = window.Pawmodoro.catView.element;
    catEl.classList.add('cheer');
    showBubble('Done! 🎉');
    setTimeout(() => catEl.classList.remove('cheer'), 2400);
  });

  window.Pawmodoro.timerDial = { showBubble, hideBubble, getState: () => state };
})();
