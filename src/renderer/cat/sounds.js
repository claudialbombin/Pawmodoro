// Plays the chosen keyboard sound on every tap, and a purr while petting.
(function () {
  'use strict';

  const catEl = window.Pawmodoro.catView.element;
  const engine = window.Pawmodoro.SoundEngine.createEngine();
  let sounds = { enabled: false, set: 'classic', volume: 0.5, purr: true };
  let loadedCustom = null;

  async function applySettings(settings) {
    sounds = settings.sounds;
    // (Re)load the custom clip only when it actually changed.
    if (sounds.customFile && sounds.customName !== loadedCustom) {
      loadedCustom = sounds.customName;
      try {
        await engine.loadCustom(await window.meow.sounds.getCustom());
      } catch (error) {
        console.warn('Could not decode the custom sound:', error);
      }
    } else if (!sounds.customFile) {
      loadedCustom = null;
      engine.loadCustom(null);
    }
  }

  catEl.addEventListener('cat-tap', () => {
    if (sounds.enabled) engine.playKey(sounds.set, sounds.volume);
  });

  catEl.addEventListener('cat-purr-start', () => {
    if (sounds.purr) engine.startPurr(sounds.volume);
  });
  catEl.addEventListener('cat-purr-stop', () => engine.stopPurr());

  window.meow.settings.get().then(applySettings);
  window.meow.settings.onChanged(applySettings);
})();
