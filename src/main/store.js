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
  cat: {
    coat: 'ginger',
    accessories: {
      hat: 'none',
      glasses: 'none',
      neck: 'none',
    },
  },
  timer: {
    focusMinutes: 25,
  },
  sounds: {
    // Off by default: key sounds play for every key press on the system.
    enabled: false,
    set: 'classic', // 'classic' | 'deep' | 'crisp' | 'soft' | 'custom'
    volume: 0.5,
    purr: true,
    customFile: null,
    customName: null,
  },
  breaks: {
    enabled: true,
    minutes: 5,
    // 'basket': the cat naps in its basket with a rest idea.
    // 'corner': the cat stays put and the break just counts down quietly.
    style: 'basket',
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
