const test = require('node:test');
const assert = require('node:assert/strict');
const Stats = require('../src/main/stats');

test('dateKey uses local calendar dates', () => {
  assert.equal(Stats.dateKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(Stats.addDays('2026-03-01', -1), '2026-02-28');
});

test('recordFocus accumulates minutes and sessions per day', () => {
  let days = {};
  days = Stats.recordFocus(days, '2026-05-10', 25);
  days = Stats.recordFocus(days, '2026-05-10', 50);
  assert.deepEqual(days['2026-05-10'], { minutes: 75, sessions: 2 });
});

test('current streak counts back from today, or from yesterday if today is empty', () => {
  const days = {
    '2026-05-08': { minutes: 25, sessions: 1 },
    '2026-05-09': { minutes: 25, sessions: 1 },
    '2026-05-10': { minutes: 25, sessions: 1 },
  };
  assert.equal(Stats.currentStreak(days, '2026-05-10'), 3);
  assert.equal(Stats.currentStreak(days, '2026-05-11'), 3);
  assert.equal(Stats.currentStreak(days, '2026-05-12'), 0);
});

test('best streak finds the longest run', () => {
  const days = {
    '2026-04-01': { minutes: 25, sessions: 1 },
    '2026-04-02': { minutes: 25, sessions: 1 },
    '2026-04-05': { minutes: 25, sessions: 1 },
    '2026-04-06': { minutes: 25, sessions: 1 },
    '2026-04-07': { minutes: 25, sessions: 1 },
  };
  assert.equal(Stats.bestStreak(days), 3);
});

test('summary returns seven days ending today and goal progress', () => {
  const days = { '2026-05-10': { minutes: 100, sessions: 4 } };
  const result = Stats.summary(days, 4, new Date(2026, 4, 10, 12));
  assert.equal(result.week.length, 7);
  assert.equal(result.week[6].date, '2026-05-10');
  assert.equal(result.week[0].date, '2026-05-04');
  assert.equal(result.today.goalMet, true);
  assert.equal(result.weekMinutes, 100);
});
