// Bridge between the sandboxed renderers and the main process.
// Only a small, explicit API is exposed; renderers never get Node access.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('meow', {
  platform: process.platform,
  window: {
    dragMove: (payload) => ipcRenderer.send('cat:drag-move', payload),
    dragEnd: () => ipcRenderer.send('cat:drag-end'),
    ignoreMouse: (ignore) => ipcRenderer.send('cat:ignore-mouse', ignore),
    contextMenu: () => ipcRenderer.send('cat:context-menu'),
  },
  // Fires once per key press anywhere on the system. No key information is
  // passed along, only the fact that a key went down.
  onKeyTap: (callback) => ipcRenderer.on('cat:key-tap', () => callback()),
  timer: {
    getState: () => ipcRenderer.invoke('timer:get-state'),
    toggle: () => ipcRenderer.send('timer:toggle'),
    stop: () => ipcRenderer.send('timer:stop'),
    setMinutes: (minutes) => ipcRenderer.send('timer:set-minutes', minutes),
    onState: (callback) => ipcRenderer.on('timer:state', (_event, state) => callback(state)),
    skipBreak: () => ipcRenderer.send('timer:skip-break'),
    onFocusComplete: (callback) => ipcRenderer.on('timer:focus-complete', () => callback()),
    onBreakComplete: (callback) => ipcRenderer.on('timer:break-complete', () => callback()),
  },
  guard: {
    status: () => ipcRenderer.invoke('guard:status'),
    onWarned: (callback) => ipcRenderer.on('guard:warned', (_event, info) => callback(info)),
    onBlocked: (callback) => ipcRenderer.on('guard:blocked', (_event, info) => callback(info)),
  },
  sounds: {
    chooseCustom: () => ipcRenderer.invoke('sounds:choose-custom'),
    getCustom: () => ipcRenderer.invoke('sounds:get-custom'),
    clearCustom: () => ipcRenderer.invoke('sounds:clear-custom'),
  },
  stats: {
    get: () => ipcRenderer.invoke('stats:get'),
    onUpdated: (callback) => ipcRenderer.on('stats:updated', (_event, summary) => callback(summary)),
  },
  appInfo: () => ipcRenderer.invoke('app:info'),
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    set: (key, value) => ipcRenderer.invoke('settings:set', key, value),
    onChanged: (callback) =>
      ipcRenderer.on('settings:changed', (_event, settings) => callback(settings)),
    onOpenTab: (callback) => ipcRenderer.on('settings:open-tab', (_event, tab) => callback(tab)),
  },
});
