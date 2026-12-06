// Focus statistics: completed sessions and minutes per local calendar day,
// plus streaks. Pure functions only, so they are easy to test.

const KEEP_DAYS = 400;

function pad(n) {
  return String(n).padStart(2, '0');
}

// Local-time YYYY-MM-DD, so "today" matches the user's wall clock.
function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function addDays(key, delta) {
  const date = parseKey(key);
  date.setDate(date.getDate() + delta);
  return dateKey(date);
}

function recordFocus(days, key, minutes) {
  const previous = days[key] || { minutes: 0, sessions: 0 };
  const next = {
    ...days,
    [key]: {
      minutes: previous.minutes + Math.max(0, Math.round(minutes)),
      sessions: previous.sessions + 1,
    },
  };
  return prune(next, key);
}

function prune(days, todayKey) {
  const cutoff = addDays(todayKey, -KEEP_DAYS);
  return Object.fromEntries(Object.entries(days).filter(([key]) => key >= cutoff));
}

function hasFocus(days, key) {
  return Boolean(days[key] && days[key].sessions > 0);
}

// Consecutive days with at least one finished session. A streak is still
// alive in the morning before today's first session, so counting starts
// from yesterday when today is still empty.
function currentStreak(days, todayKey) {
  let key = hasFocus(days, todayKey) ? todayKey : addDays(todayKey, -1);
  let streak = 0;
  while (hasFocus(days, key)) {
    streak += 1;
    key = addDays(key, -1);
  }
  return streak;
}

function bestStreak(days) {
  const keys = Object.keys(days)
    .filter((key) => hasFocus(days, key))
    .sort();
  let best = 0;
  let run = 0;
  let previous = null;
  for (const key of keys) {
    run = previous && addDays(previous, 1) === key ? run + 1 : 1;
    best = Math.max(best, run);
    previous = key;
  }
  return best;
}

function lastDays(days, todayKey, count = 7) {
  const out = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const key = addDays(todayKey, -i);
    const day = days[key] || { minutes: 0, sessions: 0 };
    out.push({ date: key, weekday: parseKey(key).getDay(), ...day });
  }
  return out;
}

function summary(days, goal, now = new Date()) {
  const today = dateKey(now);
  const week = lastDays(days, today, 7);
  const todayStats = days[today] || { minutes: 0, sessions: 0 };
  return {
    today: { ...todayStats, goal, goalMet: todayStats.sessions >= goal },
    streak: currentStreak(days, today),
    bestStreak: bestStreak(days),
    week,
    weekMinutes: week.reduce((sum, day) => sum + day.minutes, 0),
  };
}

module.exports = {
  dateKey,
  addDays,
  recordFocus,
  currentStreak,
  bestStreak,
  lastDays,
  summary,
};
