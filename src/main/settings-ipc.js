// Settings read/write channel. Renderers may only change keys listed in
// VALIDATORS, and every value is sanitised before it reaches the store.
const { ipcMain, BrowserWindow } = require('electron');
const GuardMatch = require('../shared/guard-match');
const { COATS } = require('../shared/coats');
const { ACCESSORY_OPTIONS } = require('../shared/cat-art');

const accessoryIds = (slot) => ACCESSORY_OPTIONS[slot].map((option) => option.id);

const oneOf = (...allowed) => (value) => (allowed.includes(value) ? value : undefined);
const bool = (value) => (typeof value === 'boolean' ? value : undefined);
const numberIn = (min, max) => (value) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : undefined;
const intIn = (min, max) => (value) => {
  const clean = numberIn(min, max)(value);
  return clean === undefined ? undefined : Math.round(clean);
};

const VALIDATORS = {
  'window.visible': bool,
  'typing.enabled': bool,
  'timer.focusMinutes': intIn(1, 120),
  'breaks.enabled': bool,
  'breaks.minutes': intIn(1, 60),
  'breaks.style': oneOf('basket', 'corner'),
  'goals.dailySessions': intIn(1, 16),
  'app.launchAtLogin': bool,
  'cat.coat': oneOf(...COATS.map((coat) => coat.id)),
  'cat.accessories.hat': oneOf(...accessoryIds('hat')),
  'cat.accessories.glasses': oneOf(...accessoryIds('glasses')),
  'cat.accessories.neck': oneOf(...accessoryIds('neck')),
  'sounds.enabled': bool,
  'sounds.set': oneOf('classic', 'deep', 'crisp', 'soft', 'custom'),
  'sounds.volume': numberIn(0, 1),
  'sounds.purr': bool,
  'guard.mode': oneOf('off', 'gentle', 'strict'),
  'guard.action': oneOf('close', 'minimize'),
  'guard.sites': (value) => (Array.isArray(value) ? GuardMatch.normalizeList(value) : undefined),
};

function broadcast(store) {
  const settings = store.store;
  for (const win of BrowserWindow.getAllWindows()) {
    win.webContents.send('settings:changed', settings);
  }
}

function registerSettingsIpc(store, { onChange = () => {}, extraHandlers = {} } = {}) {
  ipcMain.handle('settings:get', () => store.store);

  ipcMain.handle('settings:set', (_event, key, value) => {
    const validate = VALIDATORS[key];
    if (!validate) throw new Error(`Unknown setting: ${key}`);
    const clean = validate(value);
    if (clean === undefined) throw new Error(`Invalid value for ${key}`);
    store.set(key, clean);
    onChange(key, clean);
    broadcast(store);
    return clean;
  });

  for (const [channel, handler] of Object.entries(extraHandlers)) {
    ipcMain.handle(channel, handler);
  }
}

module.exports = { registerSettingsIpc, broadcast, VALIDATORS };
