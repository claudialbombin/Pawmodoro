// Pomodoro-style focus timer. The main process owns the timer so it keeps
// running no matter which window is open, and survives app restarts.
const { EventEmitter } = require('node:events');
const TimerMath = require('../shared/timer-math');

const TICK_MS = 250;

class FocusTimer extends EventEmitter {
  constructor(store) {
    super();
    this.store = store;
    this.phase = 'idle'; // 'idle' | 'focus' | 'break'
    this.paused = false;
    this.durationMs = this.focusMinutes() * 60000;
    this.remainingMs = this.durationMs;
    this.endsAt = null;
    this.interval = null;
    this.lastShownSecond = null;
  }

  focusMinutes() {
    return TimerMath.clampMinutes(this.store.get('timer.focusMinutes'));
  }

  breakSettings() {
    const breaks = this.store.get('breaks') || {};
    return {
      enabled: breaks.enabled !== false,
      minutes: TimerMath.clampMinutes(breaks.minutes, 1, 60),
      style: breaks.style === 'corner' ? 'corner' : 'basket',
    };
  }

  snapshot() {
    return {
      phase: this.phase,
      running: this.phase !== 'idle' && !this.paused,
      paused: this.paused,
      durationMs: this.durationMs,
      remainingMs: this.remainingMs,
      focusMinutes: this.focusMinutes(),
      breakStyle: this.breakSettings().style,
    };
  }

  emitState() {
    this.emit('state', this.snapshot());
  }

  // --- user actions ---------------------------------------------------------

  setFocusMinutes(minutes) {
    const value = TimerMath.clampMinutes(minutes);
    this.store.set('timer.focusMinutes', value);
    if (this.phase === 'idle') {
      this.durationMs = value * 60000;
      this.remainingMs = this.durationMs;
    }
    this.emitState();
  }

  start() {
    if (this.phase !== 'idle') return;
    this.beginPhase('focus', this.focusMinutes() * 60000);
    this.emit('focus-start', this.snapshot());
  }

  pause() {
    if (this.phase === 'idle' || this.paused) return;
    this.remainingMs = Math.max(0, this.endsAt - Date.now());
    this.paused = true;
    this.endsAt = null;
    this.stopTicking();
    this.persist();
    this.emitState();
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    this.endsAt = Date.now() + this.remainingMs;
    this.startTicking();
    this.persist();
    this.emitState();
  }

  // Click on the clock: start, pause or resume depending on the state.
  toggle() {
    if (this.phase === 'idle') this.start();
    else if (this.paused) this.resume();
    else this.pause();
  }

  // Start a break right away, e.g. from the tray menu.
  startBreak() {
    if (this.phase === 'break') return;
    this.beginPhase('break', this.breakSettings().minutes * 60000);
    this.emit('break-start', this.snapshot());
  }

  skipBreak() {
    if (this.phase !== 'break') return;
    this.resetToIdle();
    this.emit('break-skip');
  }

  stop() {
    if (this.phase === 'idle') return;
    const wasFocus = this.phase === 'focus';
    this.resetToIdle();
    if (wasFocus) this.emit('focus-cancel');
  }

  // --- internals --------------------------------------------------------------

  beginPhase(phase, durationMs) {
    this.phase = phase;
    this.paused = false;
    this.durationMs = durationMs;
    this.remainingMs = durationMs;
    this.endsAt = Date.now() + durationMs;
    this.startTicking();
    this.persist();
    this.emitState();
  }

  resetToIdle() {
    this.stopTicking();
    this.phase = 'idle';
    this.paused = false;
    this.endsAt = null;
    this.durationMs = this.focusMinutes() * 60000;
    this.remainingMs = this.durationMs;
    this.persist();
    this.emitState();
  }

  startTicking() {
    this.stopTicking();
    this.interval = setInterval(() => this.tick(), TICK_MS);
  }

  stopTicking() {
    clearInterval(this.interval);
    this.interval = null;
  }

  tick() {
    this.remainingMs = Math.max(0, this.endsAt - Date.now());
    if (this.remainingMs <= 0) {
      this.finishPhase();
      return;
    }
    // Only push an update when the visible second changes.
    const second = Math.ceil(this.remainingMs / 1000);
    if (second !== this.lastShownSecond) {
      this.lastShownSecond = second;
      this.emitState();
    }
  }

  finishPhase() {
    const completed = { phase: this.phase, durationMs: this.durationMs };
    this.resetToIdle();
    if (completed.phase === 'focus') {
      this.emit('focus-complete', completed);
      if (this.breakSettings().enabled) this.startBreak();
    } else if (completed.phase === 'break') {
      this.emit('break-complete', completed);
    }
  }

  // --- persistence --------------------------------------------------------------

  persist() {
    if (this.phase === 'idle') {
      this.store.delete('timer.session');
      return;
    }
    this.store.set('timer.session', {
      phase: this.phase,
      paused: this.paused,
      durationMs: this.durationMs,
      remainingMs: this.remainingMs,
      endsAt: this.endsAt,
    });
  }

  // Pick up a session that was running when the app was last closed. A
  // session whose end time already passed while the app was closed is
  // dropped rather than counted, since nobody saw it finish.
  restore() {
    const saved = this.store.get('timer.session');
    if (!saved || !saved.phase) return;
    const remaining = saved.paused ? saved.remainingMs : saved.endsAt - Date.now();
    if (!(remaining > 0)) {
      this.store.delete('timer.session');
      return;
    }
    this.phase = saved.phase;
    this.durationMs = saved.durationMs;
    this.remainingMs = remaining;
    this.paused = Boolean(saved.paused);
    if (!this.paused) {
      this.endsAt = Date.now() + remaining;
      this.startTicking();
    }
    this.emitState();
  }
}

module.exports = { FocusTimer };
