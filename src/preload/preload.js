// Bridge between the sandboxed renderers and the main process.
// Only a small, explicit API is exposed; renderers never get Node access.
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('meow', {
  platform: process.platform,
});
