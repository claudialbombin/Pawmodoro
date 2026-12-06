const test = require('node:test');
const assert = require('node:assert/strict');
const TimerMath = require('../src/shared/timer-math');

test('clampMinutes keeps durations within bounds', () => {
  assert.equal(TimerMath.clampMinutes(0), 1);
  assert.equal(TimerMath.clampMinutes(500), 120);
  assert.equal(TimerMath.clampMinutes(24.6), 25);
  assert.equal(TimerMath.clampMinutes('abc'), 1);
});

test('dragging up adds minutes and dragging down removes them', () => {
  const step = TimerMath.PIXELS_PER_MINUTE;
  assert.equal(TimerMath.minutesFromDrag(25, -5 * step), 30);
  assert.equal(TimerMath.minutesFromDrag(25, 10 * step), 15);
  assert.equal(TimerMath.minutesFromDrag(2, 100 * step), 1);
});

test('wheel changes duration one minute per notch', () => {
  assert.equal(TimerMath.minutesFromWheel(25, -120), 26);
  assert.equal(TimerMath.minutesFromWheel(25, 3), 24);
  assert.equal(TimerMath.minutesFromWheel(120, -1), 120);
});

test('formatClock rounds up to whole seconds', () => {
  assert.equal(TimerMath.formatClock(25 * 60000), '25:00');
  assert.equal(TimerMath.formatClock(61001), '01:02');
  assert.equal(TimerMath.formatClock(-50), '00:00');
});

test('progress goes from 0 to 1', () => {
  assert.equal(TimerMath.progress(1000, 1000), 0);
  assert.equal(TimerMath.progress(0, 1000), 1);
  assert.equal(TimerMath.progress(250, 1000), 0.75);
});
