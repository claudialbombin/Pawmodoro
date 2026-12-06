// Focus guard: while a focus session runs, look for windows or tabs whose
// title matches the user's "distracting" list and either nudge the user
// (gentle mode) or close/minimize them (strict mode).
//
// This is best-effort matching on window and tab titles (plus browser tab
// addresses on macOS). The app cannot see the content of any page.
const { EventEmitter } = require('node:events');
const windowControl = require('./window-control');
const GuardMatch = require('../shared/guard-match');

const POLL_MS = 3000;
const GENTLE_COOLDOWN_MS = 60000;
// If closing fails silently (e.g. the browser ignored us), don't re-announce
// the same window every few seconds.
const STRICT_COOLDOWN_MS = 8000;
const OWN_APP_NAMES = ['pawmodoro', 'electron'];

class FocusGuard extends EventEmitter {
  constructor(store) {
    super();
    this.store = store;
    this.timer = null;
    this.busy = false;
    this.lastWarned = new Map();
    this.failures = 0;
  }

  settings() {
    return this.store.get('guard');
  }

  isEnabled() {
    return this.settings().mode !== 'off';
  }

  // Called whenever the focus timer changes state.
  update(timerState) {
    const shouldRun = timerState.phase === 'focus' && timerState.running && this.isEnabled();
    if (shouldRun && !this.timer) this.begin();
    if (!shouldRun && this.timer) this.end();
  }

  begin() {
    this.lastWarned.clear();
    this.failures = 0;
    this.timer = setInterval(() => this.scan(), POLL_MS);
    this.scan();
  }

  end() {
    clearInterval(this.timer);
    this.timer = null;
  }

  async scan() {
    if (this.busy) return;
    this.busy = true;
    try {
      const { mode, action, sites } = this.settings();
      const windows = await windowControl.listWindows();
      this.failures = 0;
      const target = this.findTarget(windows, sites);
      if (!target) return;
      if (mode === 'strict') {
        if (this.coolingDown(target, STRICT_COOLDOWN_MS)) return;
        await this.enforce(target, action);
      } else {
        if (this.coolingDown(target, GENTLE_COOLDOWN_MS)) return;
        this.emit('warned', { site: target.match });
      }
    } catch (error) {
      // Typically a missing permission. Report it once, then keep trying
      // quietly in case the user grants it.
      this.failures += 1;
      if (this.failures === 1) this.emit('error', error);
    } finally {
      this.busy = false;
    }
  }

  findTarget(windows, sites) {
    for (const win of windows) {
      const appName = String(win.app || '').toLowerCase();
      if (OWN_APP_NAMES.includes(appName)) continue;
      const match = GuardMatch.findMatch(win.title, sites, win.url);
      if (match) return { ...win, match };
    }
    return null;
  }

  async enforce(target, action) {
    if (action === 'minimize') {
      await windowControl.minimizeWindow(target);
    } else {
      await windowControl.closeWindow(target);
    }
    this.emit('blocked', { site: target.match, action });
  }

  // Returns true if this window was handled recently; otherwise records it.
  coolingDown(target, cooldownMs) {
    const key = `${target.app}|${target.title}`;
    const last = this.lastWarned.get(key) || 0;
    if (Date.now() - last < cooldownMs) return true;
    this.lastWarned.set(key, Date.now());
    return false;
  }

  status() {
    return windowControl.available();
  }
}

module.exports = { FocusGuard };
