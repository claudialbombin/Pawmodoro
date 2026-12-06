// Persistent settings and stats, kept as a JSON file in the user's app-data
// folder. Nothing is ever sent anywhere.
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
  goals: {
    dailySessions: 4,
  },
  app: {
    launchAtLogin: false,
  },
  stats: {
    // { 'YYYY-MM-DD': { minutes, sessions } }
    days: {},
  },
};

const str = (...values) => ({ type: 'string', enum: values });
const int = (minimum, maximum) => ({ type: 'integer', minimum, maximum });
const nullableNumber = { type: ['number', 'null'] };
const nullableString = { type: ['string', 'null'] };

// JSON schema checked by electron-store on every read and write. If the file
// on disk is corrupted or hand-edited into something invalid, it is reset to
// the defaults instead of crashing the app.
const schema = {
  window: {
    type: 'object',
    properties: {
      x: nullableNumber,
      y: nullableNumber,
      displayId: nullableNumber,
      visible: { type: 'boolean' },
    },
  },
  typing: { type: 'object', properties: { enabled: { type: 'boolean' } } },
  cat: {
    type: 'object',
    properties: {
      coat: { type: 'string' },
      accessories: {
        type: 'object',
        properties: {
          hat: { type: 'string' },
          glasses: { type: 'string' },
          neck: { type: 'string' },
        },
      },
    },
  },
  timer: {
    type: 'object',
    properties: {
      focusMinutes: int(1, 120),
      session: { type: 'object' },
    },
  },
  sounds: {
    type: 'object',
    properties: {
      enabled: { type: 'boolean' },
      set: str('classic', 'deep', 'crisp', 'soft', 'custom'),
      volume: { type: 'number', minimum: 0, maximum: 1 },
      purr: { type: 'boolean' },
      customFile: nullableString,
      customName: nullableString,
    },
  },
  breaks: {
    type: 'object',
    properties: {
      enabled: { type: 'boolean' },
      minutes: int(1, 60),
      style: str('basket', 'corner'),
    },
  },
  guard: {
    type: 'object',
    properties: {
      mode: str('off', 'gentle', 'strict'),
      action: str('close', 'minimize'),
      sites: { type: 'array', items: { type: 'string', maxLength: 60 } },
    },
  },
  goals: { type: 'object', properties: { dailySessions: int(1, 16) } },
  app: { type: 'object', properties: { launchAtLogin: { type: 'boolean' } } },
  stats: {
    type: 'object',
    properties: {
      days: {
        type: 'object',
        additionalProperties: {
          type: 'object',
          properties: { minutes: { type: 'number' }, sessions: { type: 'number' } },
        },
      },
    },
  },
};

let store = null;

function getStore() {
  if (!store) {
    store = new Store({ name: 'pawmodoro', defaults, schema, clearInvalidConfig: true });
  }
  return store;
}

module.exports = { getStore, defaults, schema };
