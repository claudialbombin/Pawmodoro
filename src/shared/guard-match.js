// Matching rules for the focus guard: a window or tab is "distracting" when
// its title contains one of the user's entries (ignoring case and accents),
// or, for browser tabs whose address is known, when the site's domain does.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.Pawmodoro = root.Pawmodoro || {};
    root.Pawmodoro.GuardMatch = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DEFAULT_SITES = ['YouTube', 'Reddit', 'Instagram', 'TikTok', 'Facebook', 'Netflix', 'Twitch'];

  // Accepts things people naturally paste, like "https://www.reddit.com/r/cats",
  // and turns them into the word most likely to appear in a tab title.
  function normalizeEntry(raw) {
    let value = String(raw || '').trim();
    if (!value) return '';
    const looksLikeUrl = /^[a-z]+:\/\//i.test(value) || /^www\./i.test(value) || /\.[a-z]{2,}(\/|$)/i.test(value);
    if (looksLikeUrl) {
      value = value.replace(/^[a-z]+:\/\//i, '').replace(/^www\./i, '');
      value = value.split('/')[0];
      // Keep the main name: "reddit.com" -> "reddit", "news.ycombinator.com" -> "ycombinator".
      const parts = value.split('.');
      value = parts.length >= 2 ? parts[parts.length - 2] : parts[0];
    }
    return value.slice(0, 60);
  }

  function normalizeList(entries) {
    const seen = new Set();
    const out = [];
    for (const entry of entries || []) {
      const value = normalizeEntry(entry);
      const key = value.toLowerCase();
      if (value && !seen.has(key)) {
        seen.add(key);
        out.push(value);
      }
    }
    return out;
  }

  // Lower case without accents, so "El Español" also matches "EL ESPANOL".
  function fold(text) {
    return String(text || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  // Letters and digits only: "El Español" -> "elespanol", "www.elespanol.com" -> "wwwelespanolcom".
  function compact(text) {
    return fold(text).replace(/[^a-z0-9]/g, '');
  }

  function hostOf(url) {
    try {
      return new URL(url).hostname;
    } catch {
      return '';
    }
  }

  function findMatch(title, entries, url) {
    const haystack = fold(title);
    const host = compact(hostOf(url));
    if (!haystack && !host) return null;
    for (const entry of entries || []) {
      const needle = fold(entry).trim();
      if (!needle) continue;
      if (haystack && haystack.includes(needle)) return entry;
      // Very short entries would match too many domains by accident.
      const word = compact(entry);
      if (host && word.length >= 3 && host.includes(word)) return entry;
    }
    return null;
  }

  return { DEFAULT_SITES, normalizeEntry, normalizeList, findMatch };
});
