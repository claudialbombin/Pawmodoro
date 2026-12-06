// Global "a key was pressed" signal for the typing buddy.
//
// Privacy: the hook only reports *that* a key went down. Key codes are kept
// in memory for a moment solely to ignore auto-repeat while a key is held,
// and are never stored, logged or sent anywhere. No text is ever read.
const { systemPreferences } = require('electron');

const MIN_TAP_INTERVAL_MS = 35;
const PERMISSION_POLL_MS = 5000;

let hook = null;
let running = false;
let onTap = () => {};
let lastTap = 0;
let permissionTimer = null;
const held = new Set();

function loadHook() {
  if (hook) return hook;
  try {
    hook = require('uiohook-napi').uIOhook;
  } catch (error) {
    console.warn('Global keyboard hook unavailable:', error.message);
    hook = null;
  }
  return hook;
}

function handleKeyDown(event) {
  if (held.has(event.keycode)) return; // auto-repeat
  held.add(event.keycode);
  const now = Date.now();
  if (now - lastTap < MIN_TAP_INTERVAL_MS) return;
  lastTap = now;
  onTap();
}

function handleKeyUp(event) {
  held.delete(event.keycode);
}

// macOS only delivers global key events to apps with Accessibility access.
function hasPermission(prompt) {
  if (process.platform !== 'darwin') return true;
  return systemPreferences.isTrustedAccessibilityClient(Boolean(prompt));
}

function startHook() {
  const uIOhook = loadHook();
  if (!uIOhook || running) return;
  uIOhook.on('keydown', handleKeyDown);
  uIOhook.on('keyup', handleKeyUp);
  try {
    uIOhook.start();
    running = true;
  } catch (error) {
    console.warn('Could not start the keyboard hook:', error.message);
  }
}

function start({ onKeyTap, promptForPermission = true }) {
  onTap = onKeyTap;
  if (hasPermission(false)) {
    startHook();
    return;
  }
  // Ask once, then wait quietly until the user grants access in System Settings.
  hasPermission(promptForPermission);
  clearInterval(permissionTimer);
  permissionTimer = setInterval(() => {
    if (hasPermission(false)) {
      clearInterval(permissionTimer);
      startHook();
    }
  }, PERMISSION_POLL_MS);
}

function stop() {
  clearInterval(permissionTimer);
  if (hook && running) {
    hook.removeListener('keydown', handleKeyDown);
    hook.removeListener('keyup', handleKeyUp);
    hook.stop();
  }
  running = false;
  held.clear();
}

function isRunning() {
  return running;
}

module.exports = { start, stop, isRunning };
