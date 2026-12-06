// Cat window behaviour: draws the cat, lets the user drag it around and
// keeps the transparent parts of the window click-through.
(function () {
  'use strict';

  const { CatArt, Coats } = window.Pawmodoro;
  const catEl = document.getElementById('cat');
  const DRAG_THRESHOLD = 4;

  let currentCoat = Coats.byId(Coats.DEFAULT_COAT_ID);
  let currentAccessories = {};

  function render(coat, accessories) {
    if (coat) currentCoat = coat;
    if (accessories) currentAccessories = accessories;
    catEl.innerHTML = CatArt.renderCat(currentCoat, {
      extras: CatArt.renderAccessories(currentAccessories),
    });
  }

  // Redraw when the coat or accessories change in the settings window.
  let lastLook = '';
  function applySettings(settings) {
    const look = JSON.stringify(settings.cat);
    if (look === lastLook) return;
    lastLook = look;
    const coat = Coats.byId(settings.cat.coat);
    if (catEl.classList.contains('napping')) {
      currentCoat = coat;
      currentAccessories = settings.cat.accessories;
      catEl.innerHTML = CatArt.renderSleepingCat(coat);
    } else {
      render(coat, settings.cat.accessories);
    }
  }

  // --- blinking --------------------------------------------------------------
  function scheduleBlink() {
    const delay = 2500 + Math.random() * 4000;
    setTimeout(() => {
      catEl.classList.add('blink');
      setTimeout(() => catEl.classList.remove('blink'), 140);
      scheduleBlink();
    }, delay);
  }

  // --- dragging ----------------------------------------------------------------
  // A press that moves more than a few pixels becomes a drag; anything else is
  // left for other gestures (clicks, petting).
  let press = null;

  catEl.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    catEl.setPointerCapture(event.pointerId);
    press = {
      startX: event.screenX,
      startY: event.screenY,
      offsetX: event.clientX,
      offsetY: event.clientY,
      dragging: false,
    };
  });

  catEl.addEventListener('pointermove', (event) => {
    if (!press) return;
    const dx = event.screenX - press.startX;
    const dy = event.screenY - press.startY;
    if (!press.dragging && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
      press.dragging = true;
      catEl.classList.add('dragging');
      catEl.dispatchEvent(new CustomEvent('cat-drag-start'));
    }
    if (press.dragging) {
      window.meow.window.dragMove({
        screenX: event.screenX,
        screenY: event.screenY,
        offsetX: press.offsetX,
        offsetY: press.offsetY,
      });
    }
  });

  function endPress(event) {
    if (!press) return;
    if (press.dragging) {
      window.meow.window.dragEnd();
    } else if (event.type === 'pointerup') {
      catEl.dispatchEvent(new CustomEvent('cat-click'));
    }
    catEl.classList.remove('dragging');
    press = null;
  }

  catEl.addEventListener('pointerup', endPress);
  catEl.addEventListener('pointercancel', endPress);

  window.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    window.meow.window.contextMenu();
  });

  // --- click-through -------------------------------------------------------------
  // Clicks on empty, transparent parts of the window pass through to whatever
  // is underneath. Linux cannot forward mouse moves to ignored windows, so the
  // whole window stays clickable there.
  let ignoring = false;
  if (window.meow.platform !== 'linux') {
    document.addEventListener('mousemove', (event) => {
      if (press) return;
      const target = event.target;
      // The cat's box itself and the <svg> canvas are transparent; only the
      // drawn shapes (and other [data-hit] widgets) count as "something".
      const overSomething =
        Boolean(target.closest('[data-hit]')) &&
        target !== catEl &&
        target.tagName.toLowerCase() !== 'svg';
      if (overSomething === !ignoring) return;
      ignoring = !overSomething;
      window.meow.window.ignoreMouse(ignoring);
    });
  }

  render();
  scheduleBlink();
  window.meow.settings.get().then(applySettings);
  window.meow.settings.onChanged(applySettings);

  window.Pawmodoro.catView = { element: catEl, render, getCoat: () => currentCoat };
})();
