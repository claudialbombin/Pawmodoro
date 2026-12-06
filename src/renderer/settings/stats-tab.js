// Settings tab: streaks, today's goal and the last seven days.
(function () {
  'use strict';

  const { registerTab } = window.Pawmodoro.Settings;
  const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function formatMinutes(minutes) {
    if (minutes < 60) return `${minutes} min`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m ? `${h} h ${m} min` : `${h} h`;
  }

  function tile(el, icon, value, label) {
    return el(
      'div',
      { class: 'stat-tile' },
      el('span', { class: 'stat-icon', 'aria-hidden': 'true' }, icon),
      el('strong', {}, value),
      el('small', {}, label)
    );
  }

  registerTab({
    id: 'stats',
    label: 'Stats',
    icon: '📊',
    order: 15,
    intro: 'A gentle look at how your focus has been going. Only finished sessions count.',
    render(body, { el }) {
      const holder = el('div', { class: 'panel-body' }, el('p', { class: 'hint' }, 'Loading…'));
      body.append(holder);

      window.meow.stats.get().then((stats) => {
        holder.innerHTML = '';
        const { today } = stats;
        const goalPercent = Math.min(100, Math.round((today.sessions / today.goal) * 100));

        holder.append(
          el(
            'div',
            { class: 'stat-tiles' },
            tile(el, '🔥', String(stats.streak), 'day streak'),
            tile(el, '🏆', String(stats.bestStreak), 'best streak'),
            tile(el, '⏱️', formatMinutes(stats.weekMinutes), 'focused this week')
          )
        );

        holder.append(
          el(
            'section',
            { class: 'card' },
            el('h2', {}, 'Today'),
            el(
              'div',
              { class: 'goal-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(goalPercent) },
              el('span', { style: `width: ${goalPercent}%` })
            ),
            el(
              'p',
              { class: 'hint' },
              today.goalMet
                ? `Goal reached — ${today.sessions} sessions, ${formatMinutes(today.minutes)}. Your cat is proud. 🐾`
                : `${today.sessions} of ${today.goal} sessions · ${formatMinutes(today.minutes)} focused`
            )
          )
        );

        const max = Math.max(25, ...stats.week.map((day) => day.minutes));
        const chart = el('div', { class: 'week-chart', role: 'list', 'aria-label': 'Focus minutes, last 7 days' });
        stats.week.forEach((day, index) => {
          const isToday = index === stats.week.length - 1;
          chart.append(
            el(
              'div',
              { class: isToday ? 'week-day today' : 'week-day', role: 'listitem', title: `${day.date}: ${formatMinutes(day.minutes)}` },
              el('span', { class: 'week-value' }, day.minutes ? String(day.minutes) : ''),
              el('span', { class: 'week-bar', style: `height: ${Math.round((day.minutes / max) * 100)}%` }),
              el('span', { class: 'week-label' }, isToday ? 'Today' : WEEKDAYS[day.weekday])
            )
          );
        });
        holder.append(el('section', { class: 'card' }, el('h2', {}, 'Last 7 days (minutes)'), chart));
      });
    },
  });
})();
