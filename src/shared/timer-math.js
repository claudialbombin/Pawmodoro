// Small, pure helpers for the focus timer. Shared by the main process, the
// cat window and the unit tests.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.Pawmodoro = root.Pawmodoro || {};
    root.Pawmodoro.TimerMath = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MIN_MINUTES = 1;
  const MAX_MINUTES = 120;
  // Dragging this many pixels changes the duration by one minute.
  const PIXELS_PER_MINUTE = 6;

  function clampMinutes(minutes, min = MIN_MINUTES, max = MAX_MINUTES) {
    const value = Math.round(Number(minutes));
    if (!Number.isFinite(value)) return min;
    return Math.min(max, Math.max(min, value));
  }

  // Dragging up makes the session longer, dragging down makes it shorter.
  function minutesFromDrag(startMinutes, deltaY) {
    return clampMinutes(startMinutes - Math.round(deltaY / PIXELS_PER_MINUTE));
  }

  // One wheel notch = one minute; scrolling up adds time.
  function minutesFromWheel(currentMinutes, deltaY) {
    if (deltaY === 0) return clampMinutes(currentMinutes);
    return clampMinutes(currentMinutes + (deltaY < 0 ? 1 : -1));
  }

  function formatClock(ms) {
    const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  // Whole minutes left, rounded up so "0" only shows once time is really up.
  function minutesLeft(ms) {
    return Math.max(0, Math.ceil(ms / 60000));
  }

  function progress(remainingMs, durationMs) {
    if (!durationMs) return 0;
    return Math.min(1, Math.max(0, 1 - remainingMs / durationMs));
  }

  return {
    MIN_MINUTES,
    MAX_MINUTES,
    PIXELS_PER_MINUTE,
    clampMinutes,
    minutesFromDrag,
    minutesFromWheel,
    formatClock,
    minutesLeft,
    progress,
  };
});
