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
    onFocusComplete: (callback) => ipcRenderer.on('timer:focus-complete', () => callback()),
  },
});
