// Linux window helpers, built on wmctrl (listing/closing) and xdotool
// (closing a single browser tab, minimizing). Both work on X11 sessions;
// Wayland does not let apps inspect other windows, so the focus guard is
// unavailable there.
const { run } = require('./run');

const BROWSER_CLASSES = ['chrome', 'chromium', 'firefox', 'brave', 'microsoft-edge', 'vivaldi', 'opera'];

async function hasCommand(command) {
  try {
    await run('sh', ['-c', `command -v ${command}`]);
    return true;
  } catch {
    return false;
  }
}

function isWayland() {
  return process.env.XDG_SESSION_TYPE === 'wayland' && !process.env.DISPLAY;
}

async function listWindows() {
  // Columns: id, desktop, WM_CLASS, host, title (title may contain spaces).
  const output = await run('wmctrl', ['-l', '-x']);
  return output
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const parts = line.trim().split(/\s+/);
      const [id, , wmClass] = parts;
      const title = parts.slice(4).join(' ');
      const cls = String(wmClass || '').toLowerCase();
      const isBrowser = BROWSER_CLASSES.some((b) => cls.includes(b));
      return { app: wmClass, kind: isBrowser ? 'tab' : 'window', id, title };
    });
}

function validId(id) {
  return /^0x[0-9a-f]+$/i.test(String(id));
}

async function closeWindow(target) {
  if (!validId(target.id)) return;
  if (target.kind === 'tab' && (await hasCommand('xdotool'))) {
    await run('xdotool', ['windowactivate', '--sync', target.id, 'key', '--clearmodifiers', 'ctrl+w']);
    return;
  }
  await run('wmctrl', ['-i', '-c', target.id]);
}

async function minimizeWindow(target) {
  if (!validId(target.id)) return;
  if (await hasCommand('xdotool')) {
    await run('xdotool', ['windowminimize', target.id]);
  } else {
    await run('wmctrl', ['-i', '-r', target.id, '-b', 'add,hidden']);
  }
}

async function available() {
  if (isWayland()) {
    return { supported: false, note: 'Wayland sessions do not allow apps to see other windows.' };
  }
  if (!(await hasCommand('wmctrl'))) {
    return { supported: false, note: 'Install “wmctrl” (and optionally “xdotool”) to enable it.' };
  }
  return { supported: true, note: 'Uses wmctrl/xdotool on X11.' };
}

module.exports = { listWindows, closeWindow, minimizeWindow, available };
