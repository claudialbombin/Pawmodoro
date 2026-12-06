// Menu-bar / system-tray icon. The menu is rebuilt on demand from a
// template supplied by main.js, so features can add their own entries.
const path = require('node:path');
const { Tray, Menu, nativeImage } = require('electron');

let tray = null;
let buildTemplate = () => [];

function iconPath() {
  const dir = path.join(__dirname, '..', '..', 'assets', 'icons');
  // macOS picks up the @2x variant automatically and tints "Template" images
  // to match the light or dark menu bar.
  return process.platform === 'darwin'
    ? path.join(dir, 'trayTemplate.png')
    : path.join(dir, 'tray.png');
}

function createTray(templateBuilder) {
  buildTemplate = templateBuilder;
  const image = nativeImage.createFromPath(iconPath());
  tray = new Tray(image);
  tray.setToolTip('Pawmodoro');
  refreshTray();
  return tray;
}

function refreshTray() {
  if (!tray) return;
  tray.setContextMenu(Menu.buildFromTemplate(buildTemplate()));
}

function popUpMenu(window) {
  Menu.buildFromTemplate(buildTemplate()).popup({ window });
}

function setTrayTitle(text) {
  // Only macOS shows text next to the tray icon.
  if (tray && process.platform === 'darwin') tray.setTitle(text);
}

module.exports = { createTray, refreshTray, popUpMenu, setTrayTitle };
