// Settings tab: focus guard mode and the list of distracting sites/apps.
(function () {
  'use strict';

  const { registerTab } = window.Pawmodoro.Settings;
  const { DEFAULT_SITES, normalizeEntry } = window.Pawmodoro.GuardMatch;

  const MODE_HELP = {
    off: 'The guard stays asleep. Nothing is checked during focus sessions.',
    gentle: 'Your cat shakes its head and reminds you, but nothing gets closed.',
    strict: 'Matching tabs or windows are closed (or minimized) as soon as they appear.',
  };

  registerTab({
    id: 'guard',
    label: 'Focus guard',
    icon: '🛡️',
    order: 40,
    intro: 'While a focus session runs, your cat keeps an eye out for the sites and apps you find distracting.',
    render(body, { el, get, set, segmented }) {
      const mode = get('guard.mode');

      body.append(
        el(
          'section',
          { class: 'card' },
          el('h2', {}, 'Mode'),
          segmented('guard.mode', [
            { value: 'off', label: 'Off' },
            { value: 'gentle', label: 'Gentle' },
            { value: 'strict', label: 'Strict' },
          ]),
          el('p', { class: 'hint' }, MODE_HELP[mode])
        )
      );

      if (mode === 'strict') {
        body.append(
          el(
            'section',
            { class: 'card' },
            el('h2', {}, 'When something distracting shows up'),
            segmented('guard.action', [
              { value: 'close', label: 'Close the tab or window' },
              { value: 'minimize', label: 'Minimize it' },
            ])
          )
        );
      }

      // --- distraction list -------------------------------------------------
      const sites = get('guard.sites') || [];
      const chips = el('ul', { class: 'chips', 'aria-label': 'Distracting sites and apps' });
      for (const site of sites) {
        chips.append(
          el(
            'li',
            { class: 'chip' },
            site,
            el(
              'button',
              {
                type: 'button',
                'aria-label': `Remove ${site}`,
                onclick: () => set('guard.sites', sites.filter((s) => s !== site)),
              },
              '×'
            )
          )
        );
      }
      if (!sites.length) chips.append(el('li', { class: 'empty' }, 'Nothing on the list yet.'));

      const input = el('input', {
        type: 'text',
        placeholder: 'e.g. YouTube, reddit.com, Slack',
        'aria-label': 'Add a site or app',
        maxlength: '120',
      });
      const add = () => {
        const value = normalizeEntry(input.value);
        input.value = '';
        if (value) set('guard.sites', [...sites, value]);
      };
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') add();
      });

      body.append(
        el(
          'section',
          { class: 'card' },
          el('h2', {}, 'Distraction list'),
          el(
            'p',
            { class: 'hint' },
            'Add words that appear in the tab or window title. Pasting a web address works too — it is trimmed to the site name.'
          ),
          chips,
          el(
            'div',
            { class: 'inline-form' },
            input,
            el('button', { type: 'button', class: 'primary', onclick: add }, 'Add')
          ),
          el(
            'button',
            { type: 'button', class: 'link', onclick: () => set('guard.sites', DEFAULT_SITES) },
            'Reset to the default list'
          )
        )
      );

      // --- honesty box --------------------------------------------------------
      const status = el('p', { class: 'hint' }, 'Checking what this system supports…');
      body.append(
        el(
          'section',
          { class: 'card note' },
          el('h2', {}, 'How it works (and its limits)'),
          el(
            'p',
            { class: 'hint' },
            'Pawmodoro only looks at window and tab titles — never page content or your browsing history. ' +
              'If a site does not put its name in the title, the guard will not notice it.'
          ),
          status
        )
      );
      window.meow.guard.status().then((info) => {
        status.textContent = info.supported ? `✅ ${info.note}` : `⚠️ Not available here: ${info.note}`;
      });
    },
  });
})();
