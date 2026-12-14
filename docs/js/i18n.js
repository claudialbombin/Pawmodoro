// EN / ES language toggle for the website. English is the default; the
// visitor's choice is remembered in localStorage (no cookies).
//
// Markup hooks:
//   data-i18n="key"             -> textContent
//   data-i18n-html="key"        -> innerHTML (for <em>, <br>)
//   data-i18n-placeholder="key" -> placeholder attribute
//   data-i18n-aria="key"        -> aria-label attribute
//   data-i18n-content="key"     -> content attribute (meta tags)
(function () {
  'use strict';

  const STORAGE_KEY = 'pawmodoro-lang';
  const SUPPORTED = ['en', 'es'];
  const DEFAULT_LANG = 'en';
  const dictionaries = {};
  let current = DEFAULT_LANG;

  function lookup(dict, key) {
    return key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), dict);
  }

  function t(key, fallback) {
    const value = lookup(dictionaries[current] || {}, key);
    return typeof value === 'string' ? value : fallback;
  }

  async function load(lang) {
    if (!dictionaries[lang]) {
      const response = await fetch(`i18n/${lang}.json`, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`Could not load ${lang} translations`);
      dictionaries[lang] = await response.json();
    }
    return dictionaries[lang];
  }

  function apply(root = document) {
    const dict = dictionaries[current];
    if (!dict) return;
    const each = (attr, fn) =>
      root.querySelectorAll(`[${attr}]`).forEach((el) => {
        const value = lookup(dict, el.getAttribute(attr));
        if (typeof value === 'string') fn(el, value);
      });
    each('data-i18n', (el, value) => {
      el.textContent = value;
    });
    each('data-i18n-html', (el, value) => {
      el.innerHTML = value;
    });
    each('data-i18n-placeholder', (el, value) => el.setAttribute('placeholder', value));
    each('data-i18n-aria', (el, value) => el.setAttribute('aria-label', value));
    each('data-i18n-content', (el, value) => el.setAttribute('content', value));
  }

  function updateToggle() {
    document.querySelectorAll('[data-lang]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === current));
    });
  }

  async function setLanguage(lang, { remember = true } = {}) {
    if (!SUPPORTED.includes(lang)) lang = DEFAULT_LANG;
    try {
      await load(lang);
    } catch (error) {
      console.warn(error);
      return;
    }
    current = lang;
    document.documentElement.lang = lang;
    apply();
    updateToggle();
    if (remember) {
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch {
        // Private browsing modes may block storage; the toggle still works.
      }
    }
  }

  function storedLanguage() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  document.querySelectorAll('[data-lang]').forEach((button) => {
    button.addEventListener('click', () => setLanguage(button.dataset.lang));
  });

  window.Pawmodoro = window.Pawmodoro || {};
  window.Pawmodoro.i18n = { t, setLanguage, apply, current: () => current };

  updateToggle();
  const saved = storedLanguage();
  if (saved && saved !== DEFAULT_LANG) setLanguage(saved, { remember: false });
})();
