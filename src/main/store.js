// Persistent settings, kept as a JSON file in the user's app-data folder.
const Store = require('electron-store');
const { DEFAULT_SITES } = require('../shared/guard-match');

const defaults = {
  window: {
    x: null,
    y: null,
    displayId: null,
    visible: true,
  },
  typing: {
    enabled: true,
  },
  timer: {
    focusMinutes: 25,
  },
  guard: {
    // 'off' | 'gentle' (warn only) | 'strict' (close or minimize)
    mode: 'gentle',
    action: 'close',
    sites: DEFAULT_SITES,
  },
};

let store = null;

function getStore() {
  if (!store) {
    store = new Store({ name: 'pawmodoro', defaults });
  }
  return store;
}

module.exports = { getStore, defaults };
