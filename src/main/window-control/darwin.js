// macOS window helpers, built on JavaScript for Automation (osascript).
//
// Browsers are handled per tab: their scripting interface lets us read every
// tab title and close just the matching tab. Other apps are handled per
// window through System Events, which needs the Accessibility permission.
const { run } = require('./run');

const CHROMIUM_BROWSERS = [
  'Google Chrome',
  'Brave Browser',
  'Microsoft Edge',
  'Arc',
  'Chromium',
  'Vivaldi',
  'Opera',
];
const SAFARI = 'Safari';
const BROWSERS = [SAFARI, ...CHROMIUM_BROWSERS];

function jxa(script) {
  return run('osascript', ['-l', 'JavaScript', '-e', script], { timeout: 6000 });
}

// Runs inside osascript. Returns [{ app, kind, window, tab, title, url }].
// Browser tabs are listed even when System Events (Accessibility) is not allowed.
const LIST_SCRIPT = `
const browsers = ${JSON.stringify(BROWSERS)};
const out = [];
for (const name of browsers) {
  let app;
  try { app = Application(name); if (!app.running()) continue; } catch (e) { continue; }
  try {
    app.windows().forEach((win, w) => {
      win.tabs().forEach((tab, t) => {
        const title = name === 'Safari' ? tab.name() : tab.title();
        let url = '';
        try { url = tab.url() || ''; } catch (e) {}
        out.push({ app: name, kind: 'tab', window: w, tab: t, title: title || '', url });
      });
    });
  } catch (e) {}
}
try {
  const se = Application('System Events');
  const procs = se.applicationProcesses.whose({ backgroundOnly: false })();
  for (const proc of procs) {
    const name = proc.name();
    if (browsers.includes(name)) continue;
    let titles = [];
    try { titles = proc.windows.name(); } catch (e) {}
    titles.forEach((title, w) => out.push({ app: name, kind: 'window', window: w, title: title || '' }));
  }
} catch (e) {
  if (!out.length) throw e;
}
JSON.stringify(out);
`;

async function listWindows() {
  const output = await jxa(LIST_SCRIPT);
  return JSON.parse(output.trim() || '[]');
}

function tabScript(target, action) {
  const app = JSON.stringify(target.app);
  const tabRef = `Application(${app}).windows[${target.window}].tabs[${target.tab}]`;
  if (action === 'close') return `${tabRef}.close();`;
  // "Minimize" for a tab means minimizing the browser window holding it.
  return `Application(${app}).windows[${target.window}].miniaturized = true;`;
}

function windowScript(target, action) {
  const proc = `Application('System Events').applicationProcesses.byName(${JSON.stringify(target.app)})`;
  const win = `${proc}.windows[${target.window}]`;
  if (action === 'close') {
    return `${win}.buttons.whose({ subrole: 'AXCloseButton' })[0].click();`;
  }
  return `${win}.attributes.byName('AXMinimized').value = true;`;
}

async function act(target, action) {
  const script = target.kind === 'tab' ? tabScript(target, action) : windowScript(target, action);
  await jxa(script);
}

async function available() {
  return { supported: true, note: 'Needs Accessibility and Automation (browser control) access.' };
}

module.exports = {
  listWindows,
  closeWindow: (target) => act(target, 'close'),
  minimizeWindow: (target) => act(target, 'minimize'),
  available,
};
