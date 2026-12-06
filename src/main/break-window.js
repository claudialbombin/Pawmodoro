// Full-screen break. In the default "nap" style a calm screen covers the
// display the cat is on: the pet sleeps in the middle, with the time left, a
// progress bar and a way to skip. The small cat window steps aside meanwhile
// and comes back, where it was, when the break ends.
const path = require('node:path');
const { BrowserWindow, screen } = require('electron');
const catWindow = require('./cat-window');

let breakWindow = null;
let catWasVisible = false;

function open(state) {
  const cat = catWindow.getCatWindow();
  const display = cat ? screen.getDisplayMatching(cat.getBounds()) : screen.getPrimaryDisplay();

  breakWindow = new BrowserWindow({
    ...display.bounds,
    frame: false,
    enableLargerThanScreen: true,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    hasShadow: false,
    show: false,
    backgroundColor: '#f3ecff',
    title: 'Break time',
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  // Same level as the cat, so the break also covers full-screen apps on macOS
  // (and the menu bar: set the bounds again once the window is that high up).
  breakWindow.setAlwaysOnTop(true, 'screen-saver');
  breakWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  breakWindow.setBounds(display.bounds);
  breakWindow.loadFile(path.join(__dirname, '..', 'renderer', 'break', 'index.html'));
  breakWindow.once('ready-to-show', () => {
    if (!breakWindow) return;
    breakWindow.show();
    breakWindow.setBounds(display.bounds);
    breakWindow.focus();
    breakWindow.webContents.send('timer:state', state);
  });
  breakWindow.on('closed', () => {
    breakWindow = null;
  });

  hideCat();
}

// The cat may still be appearing when a restored break opens, so this runs on
// every update while the break screen is up.
function hideCat() {
  const cat = catWindow.getCatWindow();
  if (cat && cat.isVisible()) {
    catWasVisible = true;
    cat.hide();
  }
}

function close() {
  const win = breakWindow;
  breakWindow = null;
  if (win && !win.isDestroyed()) win.close();
  const cat = catWindow.getCatWindow();
  if (cat && catWasVisible) cat.showInactive();
  catWasVisible = false;
}

// Called on every timer update.
function sync(state) {
  const wanted = state.phase === 'break' && state.breakStyle === 'basket';
  if (wanted && !breakWindow) open(state);
  else if (!wanted && breakWindow) close();
  if (breakWindow && !breakWindow.isDestroyed()) {
    hideCat();
    breakWindow.webContents.send('timer:state', state);
  }
}

module.exports = { sync };
