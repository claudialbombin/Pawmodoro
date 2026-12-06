// Entry point of the Electron main process: wires the cat window, the tray
// menu and the IPC channels together.
const { app, ipcMain, screen } = require('electron');
const { getStore } = require('./store');
const catWindow = require('./cat-window');
const tray = require('./tray');
const keyboard = require('./keyboard-listener');

const isDev = process.argv.includes('--dev');
const isTest = Boolean(process.env.MEOW_TEST);

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

function displayMenu() {
  const current = catWindow.currentDisplayId();
  return screen.getAllDisplays().map((display, index) => ({
    label: `Display ${index + 1} (${display.size.width}×${display.size.height})`,
    type: 'radio',
    checked: display.id === current,
    click: () => catWindow.moveToDisplay(display.id),
  }));
}

function setTypingBuddy(enabled) {
  getStore().set('typing.enabled', enabled);
  if (enabled) startTypingBuddy();
  else keyboard.stop();
  tray.refreshTray();
}

function startTypingBuddy() {
  keyboard.start({
    onKeyTap: () => catWindow.sendToCat('cat:key-tap'),
    promptForPermission: !isTest,
  });
}

function menuTemplate() {
  return [
    {
      label: catWindow.isVisible() ? 'Hide cat' : 'Show cat',
      click: () => {
        catWindow.toggleVisible();
        tray.refreshTray();
      },
    },
    {
      label: 'Typing buddy',
      type: 'checkbox',
      checked: getStore().get('typing.enabled'),
      click: (item) => setTypingBuddy(item.checked),
    },
    { label: 'Move to display', submenu: displayMenu() },
    { type: 'separator' },
    { label: 'Quit Pawmodoro', role: 'quit' },
  ];
}

function registerIpc() {
  ipcMain.on('cat:drag-move', (_event, payload) => catWindow.dragTo(payload));
  ipcMain.on('cat:drag-end', () => catWindow.finishDrag());
  ipcMain.on('cat:ignore-mouse', (event, ignore) => {
    const win = catWindow.getCatWindow();
    if (win && event.sender === win.webContents) {
      win.setIgnoreMouseEvents(Boolean(ignore), { forward: true });
    }
  });
  ipcMain.on('cat:context-menu', () => tray.popUpMenu(catWindow.getCatWindow()));
}

app.whenReady().then(() => {
  // A desktop pet should not take up a Dock slot; hiding the Dock icon is
  // also what lets the window float above full-screen apps on macOS.
  if (process.platform === 'darwin' && app.dock) app.dock.hide();

  const store = getStore();
  registerIpc();
  const win = catWindow.createCatWindow(store);
  if (isDev) win.webContents.openDevTools({ mode: 'detach' });
  tray.createTray(menuTemplate);
  if (store.get('typing.enabled')) startTypingBuddy();

  screen.on('display-added', tray.refreshTray);
  screen.on('display-removed', tray.refreshTray);
});

app.on('will-quit', () => keyboard.stop());

app.on('second-instance', () => catWindow.setVisible(true));

// The app lives in the tray, so closing windows never quits it.
app.on('window-all-closed', () => {});
