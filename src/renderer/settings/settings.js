// Settings window shell: a sidebar of tabs and a panel. Each tab lives in its
// own file and registers itself with Pawmodoro.Settings.registerTab().
(function () {
  'use strict';

  const tabs = [];
  const nav = document.getElementById('tabs');
  const panel = document.getElementById('panel');
  const toastEl = document.getElementById('toast');
  let settings = {};
  let activeTab = null;
  let toastTimer = null;

  // Minimal element builder: el('button', { class: 'x', onclick }, 'Label')
  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === undefined || value === null || value === false) continue;
      if (key.startsWith('on') && typeof value === 'function') {
        node.addEventListener(key.slice(2), value);
      } else if (key === 'class') {
        node.className = value;
      } else if (key === 'html') {
        node.innerHTML = value;
      } else if (value === true) {
        node.setAttribute(key, '');
      } else {
        node.setAttribute(key, value);
      }
    }
    for (const child of children.flat()) {
      if (child === null || child === undefined || child === false) continue;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return node;
  }

  function get(path) {
    return path.split('.').reduce((obj, key) => (obj == null ? undefined : obj[key]), settings);
  }

  async function set(key, value) {
    try {
      const clean = await window.meow.settings.set(key, value);
      return clean;
    } catch (error) {
      toast('Could not save that setting.');
      console.error(error);
      return undefined;
    }
  }

  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 1800);
  }

  // A labelled on/off switch bound to a boolean setting.
  function toggle(key, label, hint) {
    const input = el('input', {
      type: 'checkbox',
      role: 'switch',
      checked: Boolean(get(key)),
      onchange: (event) => set(key, event.target.checked),
    });
    input.dataset.key = key;
    return el(
      'label',
      { class: 'row toggle' },
      el('span', { class: 'row-text' }, el('strong', {}, label), hint ? el('small', {}, hint) : null),
      el('span', { class: 'switch' }, input, el('span', { class: 'switch-knob' }))
    );
  }

  // A row of mutually exclusive buttons bound to a string setting.
  function segmented(key, options) {
    const group = el('div', { class: 'segmented', role: 'radiogroup' });
    for (const option of options) {
      group.append(
        el(
          'button',
          {
            type: 'button',
            role: 'radio',
            'aria-checked': String(get(key) === option.value),
            class: get(key) === option.value ? 'active' : '',
            onclick: async () => {
              await set(key, option.value);
            },
          },
          option.label
        )
      );
    }
    return group;
  }

  const ctx = { el, get, set, toast, toggle, segmented };

  function registerTab(definition) {
    tabs.push({ order: 100, ...definition });
  }

  function renderNav() {
    nav.innerHTML = '';
    tabs.sort((a, b) => a.order - b.order);
    for (const tab of tabs) {
      nav.append(
        el(
          'button',
          {
            type: 'button',
            class: tab.id === (activeTab && activeTab.id) ? 'active' : '',
            'data-tab': tab.id,
            onclick: () => open(tab.id),
          },
          el('span', { class: 'tab-icon', 'aria-hidden': 'true' }, tab.icon),
          tab.label
        )
      );
    }
  }

  function open(id) {
    const tab = tabs.find((t) => t.id === id) || tabs[0];
    if (!tab) return;
    activeTab = tab;
    panel.innerHTML = '';
    panel.append(
      el('header', { class: 'panel-head' }, el('h1', {}, tab.label), tab.intro ? el('p', {}, tab.intro) : null)
    );
    const body = el('div', { class: 'panel-body' });
    panel.append(body);
    tab.render(body, ctx);
    renderNav();
    history.replaceState(null, '', `#${tab.id}`);
  }

  // Re-render the active tab when settings change, unless the user is typing
  // in one of its text fields (that would steal their cursor).
  function refresh() {
    if (!activeTab) return;
    const typing = panel.contains(document.activeElement) && document.activeElement.matches('input[type=text], input[type=number], textarea');
    if (typing) return;
    const scroll = panel.scrollTop;
    open(activeTab.id);
    panel.scrollTop = scroll;
  }

  async function boot() {
    settings = await window.meow.settings.get();
    const brand = document.getElementById('brand-cat');
    if (window.Pawmodoro.CatArt) {
      const coat = window.Pawmodoro.Coats ? window.Pawmodoro.Coats.byId(get('cat.coat')) : undefined;
      brand.innerHTML = window.Pawmodoro.CatArt.renderCat(coat, { desk: false });
    }
    open(location.hash.slice(1));
    window.meow.appInfo().then((info) => {
      document.getElementById('version').textContent = `Version ${info.version}`;
    });
    window.meow.settings.onChanged((next) => {
      settings = next;
      refresh();
      if (activeTab && activeTab.onSettings) activeTab.onSettings(settings);
    });
    window.meow.settings.onOpenTab((id) => open(id));
  }

  window.Pawmodoro.Settings = { registerTab, ...ctx };
  document.addEventListener('DOMContentLoaded', boot);
})();
