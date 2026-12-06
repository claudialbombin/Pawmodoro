// The frameless, transparent, always-on-top window the cat lives in.
const path = require('node:path');
const { BrowserWindow, screen } = require('electron');

// Extra room above the cat leaves space for hats and speech bubbles.
const CAT_SIZE = { width: 230, height: 230 };
const EDGE_MARGIN = 24;

let catWindow = null;
let store = null;

function findDisplay(displayId) {
  return (
    screen.getAllDisplays().find((d) => d.id === displayId) || screen.getPrimaryDisplay()
  );
}

function defaultPosition(display) {
  const { x, y, width, height } = display.workArea;
  return {
    x: Math.round(x + width - CAT_SIZE.width - EDGE_MARGIN),
    y: Math.round(y + height - CAT_SIZE.height - EDGE_MARGIN),
  };
}

// Keep at least part of the cat on screen, e.g. after a monitor is unplugged
// or the resolution changes.
function clampToDisplay(pos, display) {
  const { x, y, width, height } = display.workArea;
  return {
    x: Math.min(Math.max(pos.x, x - CAT_SIZE.width / 2), x + width - CAT_SIZE.width / 2),
    y: Math.min(Math.max(pos.y, y), y + height - CAT_SIZE.height / 2),
  };
}

function initialBounds(saved) {
  const display = findDisplay(saved.displayId);
  const hasSaved = Number.isFinite(saved.x) && Number.isFinite(saved.y);
  const pos = hasSaved ? clampToDisplay(saved, display) : defaultPosition(display);
  return { ...CAT_SIZE, ...pos };
}

function rememberPosition() {
  if (!catWindow || catWindow.isDestroyed()) return;
  const [x, y] = catWindow.getPosition();
  const display = screen.getDisplayMatching(catWindow.getBounds());
  store.set('window.x', x);
  store.set('window.y', y);
  store.set('window.displayId', display.id);
}

function createCatWindow(appStore) {
  store = appStore;
  const saved = store.get('window');

  catWindow = new BrowserWindow({
    ...initialBounds(saved),
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    hasShadow: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    show: false,
    title: 'Pawmodoro',
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
    },
  });

  // 'screen-saver' is the highest level, which keeps the cat above
  // full-screen apps on macOS; other platforms treat it as plain top-most.
  catWindow.setAlwaysOnTop(true, 'screen-saver');
  catWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  catWindow.loadFile(path.join(__dirname, '..', 'renderer', 'cat', 'index.html'));

  catWindow.once('ready-to-show', () => {
    if (saved.visible !== false) catWindow.showInactive();
  });

  catWindow.on('moved', rememberPosition);
  catWindow.on('closed', () => {
    catWindow = null;
  });

  screen.on('display-removed', () => {
    if (!catWindow) return;
    const display = screen.getDisplayMatching(catWindow.getBounds());
    const pos = clampToDisplay(
      { x: catWindow.getPosition()[0], y: catWindow.getPosition()[1] },
      display
    );
    catWindow.setPosition(pos.x, pos.y);
    rememberPosition();
  });

  return catWindow;
}

function getCatWindow() {
  return catWindow && !catWindow.isDestroyed() ? catWindow : null;
}

// Called repeatedly while the user drags the cat: the renderer reports the
// pointer's screen position and where inside the window the drag started.
function dragTo({ screenX, screenY, offsetX, offsetY }) {
  const win = getCatWindow();
  if (!win) return;
  win.setPosition(Math.round(screenX - offsetX), Math.round(screenY - offsetY));
}

function finishDrag() {
  rememberPosition();
}

function isVisible() {
  const win = getCatWindow();
  return Boolean(win && win.isVisible());
}

function setVisible(visible) {
  const win = getCatWindow();
  if (!win) return;
  if (visible) win.showInactive();
  else win.hide();
  store.set('window.visible', visible);
}

function toggleVisible() {
  setVisible(!isVisible());
}

function moveToDisplay(displayId) {
  const win = getCatWindow();
  if (!win) return;
  const pos = defaultPosition(findDisplay(displayId));
  win.setPosition(pos.x, pos.y);
  rememberPosition();
  setVisible(true);
}

function currentDisplayId() {
  const win = getCatWindow();
  if (!win) return null;
  return screen.getDisplayMatching(win.getBounds()).id;
}

function sendToCat(channel, payload) {
  const win = getCatWindow();
  if (win) win.webContents.send(channel, payload);
}

module.exports = {
  CAT_SIZE,
  createCatWindow,
  getCatWindow,
  dragTo,
  finishDrag,
  isVisible,
  setVisible,
  toggleVisible,
  moveToDisplay,
  currentDisplayId,
  sendToCat,
};
