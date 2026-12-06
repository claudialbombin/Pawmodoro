// Picks the window helper for the current operating system.
const platforms = {
  darwin: () => require('./darwin'),
  win32: () => require('./win32'),
  linux: () => require('./linux'),
};

const unsupported = {
  listWindows: async () => [],
  closeWindow: async () => {},
  minimizeWindow: async () => {},
  available: async () => ({ supported: false, note: 'Not supported on this system.' }),
};

module.exports = (platforms[process.platform] || (() => unsupported))();
