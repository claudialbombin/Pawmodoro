// Settings tab: keyboard sound sets, custom clip, volume and purring.
(function () {
  'use strict';

  const { registerTab } = window.Pawmodoro.Settings;
  const { SOUND_SETS, createEngine } = window.Pawmodoro.SoundEngine;
  const engine = createEngine();

  const DESCRIPTIONS = {
    classic: 'A balanced, clicky office keyboard.',
    deep: 'Low and thocky, like a heavy mechanical board.',
    crisp: 'Short, bright and snappy.',
    soft: 'Muted and quiet — the library-friendly one.',
  };

  // Plays a short typing flourish so the set can be heard before choosing it.
  function preview(setId, volume) {
    [0, 120, 210, 330, 420].forEach((delay) =>
      setTimeout(() => engine.playKey(setId, volume), delay)
    );
  }

  registerTab({
    id: 'sounds',
    label: 'Sounds',
    icon: '🎹',
    order: 30,
    intro: 'Give every key press a satisfying click. All sounds are generated on your computer.',
    render(body, { el, get, set, toggle, toast }) {
      const current = get('sounds.set');
      const volume = get('sounds.volume');

      body.append(
        el(
          'section',
          { class: 'card' },
          toggle('sounds.enabled', 'Keyboard sounds', 'Play a sound each time you press a key.'),
          toggle('sounds.purr', 'Purring', 'Your cat purrs softly while you pet it.'),
          el(
            'label',
            { class: 'row' },
            el('span', { class: 'row-text' }, el('strong', {}, 'Volume'), el('small', {}, `${Math.round(volume * 100)}%`)),
            el('input', {
              type: 'range',
              min: '0',
              max: '1',
              step: '0.05',
              value: String(volume),
              'aria-label': 'Volume',
              onchange: (event) => set('sounds.volume', Number(event.target.value)),
            })
          )
        )
      );

      const grid = el('div', { class: 'sound-grid' });
      for (const [id, info] of Object.entries(SOUND_SETS)) {
        grid.append(
          el(
            'div',
            { class: id === current ? 'sound-option active' : 'sound-option' },
            el('strong', {}, info.name),
            el('small', {}, DESCRIPTIONS[id]),
            el(
              'div',
              { class: 'sound-actions' },
              el('button', { type: 'button', class: 'secondary', onclick: () => preview(id, volume) }, '▶ Listen'),
              el(
                'button',
                { type: 'button', class: id === current ? 'primary' : 'secondary', onclick: () => set('sounds.set', id) },
                id === current ? 'Selected' : 'Use'
              )
            )
          )
        );
      }

      // --- custom clip -----------------------------------------------------------
      const customName = get('sounds.customName');
      const customCard = el(
        'div',
        { class: current === 'custom' ? 'sound-option custom active' : 'sound-option custom' },
        el('strong', {}, 'Your own sound'),
        el('small', {}, customName ? `Using “${customName}”` : 'Pick a short audio clip (WAV, MP3, OGG…, up to 2 MB).'),
        el(
          'div',
          { class: 'sound-actions' },
          el(
            'button',
            {
              type: 'button',
              class: 'secondary',
              onclick: async () => {
                const result = await window.meow.sounds.chooseCustom();
                if (result.ok) toast(`Using “${result.name}”`);
                else if (result.reason !== 'canceled') toast(result.reason);
              },
            },
            customName ? 'Replace…' : 'Choose file…'
          ),
          customName
            ? el(
                'button',
                {
                  type: 'button',
                  class: current === 'custom' ? 'primary' : 'secondary',
                  onclick: () => set('sounds.set', 'custom'),
                },
                current === 'custom' ? 'Selected' : 'Use'
              )
            : null,
          customName
            ? el('button', { type: 'button', class: 'link', onclick: () => window.meow.sounds.clearCustom() }, 'Remove')
            : null
        )
      );
      grid.append(customCard);

      body.append(el('section', { class: 'card' }, el('h2', {}, 'Sound set'), grid));
    },
  });
})();
