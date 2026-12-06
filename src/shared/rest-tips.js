// Short, friendly break ideas shown while the cat naps.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.Pawmodoro = root.Pawmodoro || {};
    root.Pawmodoro.RestTips = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const TIPS = [
    'Stand up and stretch like a cat waking from a nap.',
    'Look at something far away for twenty seconds.',
    'Refill your water glass and drink half of it.',
    'Roll your shoulders back five times, slowly.',
    'Open a window and take three deep breaths.',
    'Walk to the farthest room and back.',
    'Close your eyes and listen to the sounds around you.',
    'Unclench your jaw and drop your shoulders.',
    'Give your hands a shake and stretch your fingers.',
    'Tidy one small thing on your desk.',
    'Step outside for a minute of daylight.',
    'Make a cup of tea and actually sit with it.',
  ];

  let last = -1;

  // Never shows the same tip twice in a row.
  function pick(random = Math.random) {
    if (TIPS.length === 1) return TIPS[0];
    let index = Math.floor(random() * TIPS.length);
    if (index === last) index = (index + 1) % TIPS.length;
    last = index;
    return TIPS[index];
  }

  return { TIPS, pick };
});
