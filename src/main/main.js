// Entry point of the Electron main process: wires the cat window, the tray
// menu and the IPC channels together.
const { app, ipcMain, screen, Notification } = require('electron');
const { getStore } = require('./store');
const catWindow = require('./cat-window');
const breakWindow = require('./break-window');
const tray = require('./tray');
const keyboard = require('./keyboard-listener');
const { FocusTimer } = require('./timer');
const TimerMath = require('../shared/timer-math');
const { FocusGuard } = require('./focus-guard');
const { openSettings } = require('./settings-window');
const { registerSettingsIpc, broadcast } = require('./settings-ipc');
const customSound = require('./custom-sound');
const Stats = require('./stats');

let timer = null;
let guard = null;

const isDev = process.argv.includes('--dev');
const isTest = Boolean(process.env.MEOW_TEST);

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

// Key sounds are triggered by typing in *other* apps, so the cat window never
// gets the user gesture Chromium normally wants before playing audio.
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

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

function timerMenu() {
  const state = timer.snapshot();
  if (state.phase === 'idle') {
    return [
      { label: `Start focus (${state.focusMinutes} min)`, click: () => timer.start() },
      { label: 'Take a break now', click: () => timer.startBreak() },
    ];
  }
  if (state.phase === 'break') {
    return [
      state.paused
        ? { label: 'Resume break', click: () => timer.resume() }
        : { label: 'Pause break', click: () => timer.pause() },
      { label: 'Skip break', click: () => timer.skipBreak() },
    ];
  }
  return [
    state.paused
      ? { label: 'Resume', click: () => timer.resume() }
      : { label: 'Pause', click: () => timer.pause() },
    { label: 'Stop session', click: () => timer.stop() },
  ];
}

function notify(title, body) {
  if (Notification.isSupported() && !isTest) {
    new Notification({ title, body, silent: true }).show();
  }
}

function setupTimer(store) {
  timer = new FocusTimer(store);
  let lastPhase = null;
  let lastPaused = null;
  timer.on('state', (state) => {
    catWindow.sendToCat('timer:state', state);
    breakWindow.sync(state);
    if (guard) guard.update(state);
    tray.setTrayTitle(state.phase === 'idle' ? '' : TimerMath.formatClock(state.remainingMs));
    // Rebuilding the menu every second is wasteful; only do it on changes.
    if (state.phase !== lastPhase || state.paused !== lastPaused) {
      lastPhase = state.phase;
      lastPaused = state.paused;
      tray.refreshTray();
    }
  });
  timer.on('focus-complete', ({ durationMs }) => {
    recordSession(store, durationMs);
    catWindow.sendToCat('timer:focus-complete');
    const { enabled, minutes } = timer.breakSettings();
    notify(
      'Focus session done',
      enabled ? `Nice work! Enjoy a ${minutes}-minute break.` : 'Nice work!'
    );
  });
  timer.on('break-complete', () => {
    catWindow.sendToCat('timer:break-complete');
    notify('Break is over', 'Ready for another round when you are.');
  });
  timer.restore();
}

function statsSummary() {
  const store = getStore();
  return Stats.summary(store.get('stats.days'), store.get('goals.dailySessions'));
}

function recordSession(store, durationMs) {
  const days = Stats.recordFocus(store.get('stats.days'), Stats.dateKey(), durationMs / 60000);
  store.set('stats.days', days);
  const summary = statsSummary();
  catWindow.sendToCat('stats:updated', summary);
  broadcast(store);
}

function applyLaunchAtLogin(enabled) {
  // Linux has no standard API for this; the option is hidden there.
  if (process.platform === 'linux') return;
  app.setLoginItemSettings({ openAtLogin: enabled, openAsHidden: true });
}

// Side effects for settings changed from the settings window.
function onSettingChanged(key, value) {
  if (key.startsWith('guard.')) guard.update(timer.snapshot());
  if (key === 'typing.enabled') {
    if (value) startTypingBuddy();
    else keyboard.stop();
  }
  if (key === 'timer.focusMinutes') timer.setFocusMinutes(value);
  if (key === 'window.visible') catWindow.setVisible(value);
  if (key === 'app.launchAtLogin') applyLaunchAtLogin(value);
  tray.refreshTray();
}

function setupGuard(store) {
  guard = new FocusGuard(store);
  guard.on('warned', ({ site }) => {
    catWindow.sendToCat('guard:warned', { site });
    notify('Focus guard', `${site} can wait until your session ends.`);
  });
  guard.on('blocked', ({ site, action }) => {
    catWindow.sendToCat('guard:blocked', { site, action });
  });
  guard.on('error', () => {
    notify(
      'Focus guard needs permission',
      'Allow Pawmodoro to control your computer and browsers in your system settings.'
    );
  });
}

function setGuardMode(mode) {
  getStore().set('guard.mode', mode);
  guard.update(timer.snapshot());
  tray.refreshTray();
}

function guardMenu() {
  const mode = getStore().get('guard.mode');
  const option = (value, label) => ({
    label,
    type: 'radio',
    checked: mode === value,
    click: () => setGuardMode(value),
  });
  return [
    option('off', 'Off'),
    option('gentle', 'Gentle (just remind me)'),
    option('strict', 'Strict (close distractions)'),
    { type: 'separator' },
    { label: 'Edit distraction list…', click: () => openSettings('guard') },
  ];
}

function menuTemplate() {
  return [
    ...timerMenu(),
    { type: 'separator' },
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
    { label: 'Focus guard', submenu: guardMenu() },
    { label: 'Move to display', submenu: displayMenu() },
    { type: 'separator' },
    { label: 'Stats…', click: () => openSettings('stats') },
    { label: 'Settings…', click: () => openSettings('general') },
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

  ipcMain.handle('timer:get-state', () => timer.snapshot());
  ipcMain.on('timer:toggle', () => timer.toggle());
  ipcMain.on('timer:stop', () => timer.stop());
  ipcMain.on('timer:skip-break', () => timer.skipBreak());
  ipcMain.on('timer:set-minutes', (_event, minutes) => timer.setFocusMinutes(minutes));
}

app.whenReady().then(() => {
  // A desktop pet should not take up a Dock slot; hiding the Dock icon is
  // also what lets the window float above full-screen apps on macOS.
  if (process.platform === 'darwin' && app.dock) app.dock.hide();

  const store = getStore();
  setupGuard(store);
  setupTimer(store);
  registerIpc();
  registerSettingsIpc(store, {
    onChange: onSettingChanged,
    extraHandlers: {
      'stats:get': () => statsSummary(),
      'app:info': () => ({ version: app.getVersion(), platform: process.platform }),
      'guard:status': () => guard.status(),
      'sounds:choose-custom': async (event) => {
        const result = await customSound.chooseCustomSound(store, event);
        if (result.ok) broadcast(store);
        return result;
      },
      'sounds:get-custom': () => customSound.readCustomSound(store),
      'sounds:clear-custom': async () => {
        await customSound.clearCustomSound(store);
        broadcast(store);
      },
    },
  });
  const win = catWindow.createCatWindow(store);
  if (isDev) win.webContents.openDevTools({ mode: 'detach' });
  tray.createTray(menuTemplate);
  if (store.get('typing.enabled')) startTypingBuddy();

  screen.on('display-added', tray.refreshTray);
  screen.on('display-removed', tray.refreshTray);
});

app.on('will-quit', () => {
  keyboard.stop();
  if (timer) timer.persist();
});

app.on('second-instance', () => catWindow.setVisible(true));

// The app lives in the tray, so closing windows never quits it.
app.on('window-all-closed', () => {});
