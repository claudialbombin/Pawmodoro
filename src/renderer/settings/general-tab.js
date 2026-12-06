// Settings tab: timer lengths, breaks, typing buddy and app behaviour.
(function () {
  'use strict';

  const { registerTab } = window.Pawmodoro.Settings;

  // A small number field that saves on change and clamps to its range.
  function numberField(el, set, key, value, min, max, suffix) {
    return el(
      'span',
      { class: 'number-field' },
      el('input', {
        type: 'number',
        min: String(min),
        max: String(max),
        value: String(value),
        'aria-label': key,
        onchange: (event) => {
          const next = Math.min(max, Math.max(min, Math.round(Number(event.target.value) || min)));
          event.target.value = String(next);
          set(key, next);
        },
      }),
      el('span', {}, suffix)
    );
  }

  registerTab({
    id: 'general',
    label: 'General',
    icon: '⚙️',
    order: 10,
    intro: 'How long you focus, how you rest and how your cat behaves.',
    render(body, { el, get, set, toggle, segmented }) {
      body.append(
        el(
          'section',
          { class: 'card' },
          el('h2', {}, 'Focus timer'),
          el(
            'div',
            { class: 'row' },
            el(
              'span',
              { class: 'row-text' },
              el('strong', {}, 'Focus length'),
              el('small', {}, 'You can also drag or scroll over the desk clock.')
            ),
            numberField(el, set, 'timer.focusMinutes', get('timer.focusMinutes'), 1, 120, 'min')
          ),
          el(
            'div',
            { class: 'row' },
            el(
              'span',
              { class: 'row-text' },
              el('strong', {}, 'Daily goal'),
              el('small', {}, 'Finished sessions per day that count as a great day.')
            ),
            numberField(
              el,
              set,
              'goals.dailySessions',
              get('goals.dailySessions'),
              1,
              16,
              'sessions'
            )
          )
        )
      );

      const breaksOn = get('breaks.enabled');
      body.append(
        el(
          'section',
          { class: 'card' },
          el('h2', {}, 'Nap breaks'),
          toggle(
            'breaks.enabled',
            'Take a break after each session',
            'Your cat naps with you while you rest.'
          ),
          breaksOn
            ? el(
                'div',
                { class: 'row' },
                el('span', { class: 'row-text' }, el('strong', {}, 'Break length')),
                numberField(el, set, 'breaks.minutes', get('breaks.minutes'), 1, 60, 'min')
              )
            : null,
          breaksOn
            ? el(
                'div',
                { class: 'row' },
                el(
                  'span',
                  { class: 'row-text' },
                  el('strong', {}, 'Break style'),
                  el(
                    'small',
                    {},
                    get('breaks.style') === 'basket'
                      ? 'A calm full-screen break: your pet naps in the middle while the time counts down.'
                      : 'The cat stays in its corner and the clock counts down quietly.'
                  )
                ),
                segmented('breaks.style', [
                  { value: 'basket', label: 'Full-screen nap' },
                  { value: 'corner', label: 'Stay in corner' },
                ])
              )
            : null
        )
      );

      const appCard = el(
        'section',
        { class: 'card' },
        el('h2', {}, 'Cat & app'),
        toggle('typing.enabled', 'Typing buddy', 'Your cat taps along whenever you press a key.'),
        toggle('window.visible', 'Show the cat', 'Hide it any time from the tray menu, too.')
      );
      if (window.meow.platform !== 'linux') {
        appCard.append(
          toggle('app.launchAtLogin', 'Open at login', 'Start Pawmodoro quietly when you sign in.')
        );
      }
      body.append(appCard);

      body.append(
        el(
          'section',
          { class: 'card note' },
          el('h2', {}, 'Privacy'),
          el(
            'p',
            { class: 'hint' },
            'Pawmodoro never reads what you type. It only notices that a key was pressed, to move the paws. ' +
              'Settings and stats stay on this computer; nothing is sent anywhere, and no account is needed.'
          )
        )
      );
    },
  });
})();
