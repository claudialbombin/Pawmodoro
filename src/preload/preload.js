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
});
