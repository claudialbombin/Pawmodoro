// Website interactions: the playable hero cat, the coat gallery, feature
// previews and picking the right download for the visitor's system.
(function () {
  'use strict';

  const { CatArt, Coats } = window.Pawmodoro;
  const $ = (selector) => document.querySelector(selector);

  // Translated strings for text created from script (filled in by i18n.js
  // when it is present; English otherwise).
  const t = (key, fallback) =>
    window.Pawmodoro.i18n ? window.Pawmodoro.i18n.t(key, fallback) : fallback;

  // --- link back to the author's portfolio -----------------------------------------------
  // Visitors who arrived from this project's portfolio page go back to that page; everyone
  // else goes to the portfolio home. Only the current visit counts: nothing is stored.
  const HOME_ORIGIN = 'https://claudialbombin.github.io';
  const HOME_URL = `${HOME_ORIGIN}/#/`;
  const PROJECT_URL = `${HOME_ORIGIN}/#/works/pawmodoro`;

  function cameFromPortfolio() {
    try {
      const ref = new URL(document.referrer);
      return ref.origin === HOME_ORIGIN && !ref.pathname.toLowerCase().startsWith('/pawmodoro');
    } catch {
      return false;
    }
  }

  const homeTarget = cameFromPortfolio() ? PROJECT_URL : HOME_URL;
  document.querySelectorAll('[data-home-link]').forEach((link) => {
    link.href = homeTarget;
  });

  const LOOKS = {
    ginger: {},
    black: { hat: 'beanie' },
    'grey-tabby': { glasses: 'round' },
    tuxedo: { neck: 'bowtie' },
    white: { hat: 'crown' },
    siamese: { neck: 'bell' },
    'russian-blue': { glasses: 'shades' },
    calico: { hat: 'party' },
    tortoiseshell: { neck: 'bandana' },
    longhair: { glasses: 'hearts' },
  };

  function drawCat(coatId, options = {}) {
    return CatArt.renderCat(Coats.byId(coatId), {
      extras: CatArt.renderAccessories(options.accessories || {}),
      desk: options.desk,
    });
  }

  // --- logo & download cat -------------------------------------------------------
  $('#logo-cat').innerHTML = drawCat('ginger', { desk: false });
  $('#download-cat').innerHTML = drawCat('calico', { accessories: { hat: 'party', neck: 'bell' } });

  // --- hero demo -----------------------------------------------------------------
  const demoCat = $('#demo-cat');
  const bubble = $('#demo-bubble');
  const clock = $('#demo-clock');
  const clockFace = $('#demo-clock-face');
  let demoCoat = 'ginger';
  let bubbleTimer = null;

  function renderDemo() {
    demoCat.innerHTML = drawCat(demoCoat, { accessories: LOOKS[demoCoat] });
  }

  function say(text, ms = 1600) {
    bubble.textContent = text;
    bubble.classList.add('visible');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove('visible'), ms);
  }

  let nextPaw = 'left';
  function tap() {
    const side = nextPaw;
    nextPaw = side === 'left' ? 'right' : 'left';
    demoCat.classList.add(`tap-${side}`);
    setTimeout(() => demoCat.classList.remove(`tap-${side}`), 90);
  }

  $('#demo-input').addEventListener('keydown', (event) => {
    if (!event.repeat) tap();
  });

  // Blink now and then so the cat feels alive.
  (function blink() {
    setTimeout(
      () => {
        demoCat.classList.add('blink');
        setTimeout(() => demoCat.classList.remove('blink'), 140);
        blink();
      },
      2500 + Math.random() * 3500
    );
  })();

  // Demo timer: a "25 minute" session where each minute lasts a second.
  let demoTimer = null;
  let minutes = 25;
  clock.addEventListener('click', () => {
    if (demoTimer) {
      clearInterval(demoTimer);
      demoTimer = null;
      clock.classList.remove('running');
      say(t('demo.paused', 'Paused ⏸'));
      return;
    }
    if (minutes === 0) minutes = 25;
    clock.classList.add('running');
    say(t('demo.started', "Let's focus! 🐾"));
    demoTimer = setInterval(() => {
      minutes -= 1;
      clockFace.textContent = String(minutes);
      if (minutes <= 0) {
        clearInterval(demoTimer);
        demoTimer = null;
        clock.classList.remove('running');
        say(t('demo.done', 'Done! Nap time 💤'), 2600);
        setTimeout(() => {
          clockFace.textContent = '25';
        }, 2600);
      }
    }, 1000);
  });

  // Petting: press and hold.
  let holdTimer = null;
  let heartTimer = null;
  const area = $('.demo-cat-area');

  function heart(x, y) {
    const el = document.createElement('span');
    el.className = 'heart';
    el.textContent = '♥';
    el.style.left = `${x + (Math.random() - 0.5) * 40}px`;
    el.style.top = `${y - 10}px`;
    el.style.fontSize = `${14 + Math.random() * 10}px`;
    el.style.setProperty('--drift', `${(Math.random() - 0.5) * 30}px`);
    area.append(el);
    el.addEventListener('animationend', () => el.remove());
  }

  function stopPetting() {
    clearTimeout(holdTimer);
    clearInterval(heartTimer);
    heartTimer = null;
    setTimeout(() => demoCat.classList.remove('purring'), 600);
  }

  demoCat.addEventListener('pointerdown', (event) => {
    const rect = area.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    holdTimer = setTimeout(() => {
      demoCat.classList.add('purring');
      say(t('demo.purr', 'Purrrr… ♥'));
      heart(x, y);
      heartTimer = setInterval(() => heart(x, y), 320);
    }, 400);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((type) =>
    demoCat.addEventListener(type, stopPetting)
  );

  // --- coat strip ------------------------------------------------------------------
  const strip = $('#coat-strip');
  function renderStrip() {
    strip.innerHTML = '';
    for (const coat of Coats.COATS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('role', 'radio');
      button.setAttribute('aria-checked', String(coat.id === demoCoat));
      button.dataset.i18n = `coatNames.${coat.id}`;
      button.textContent = t(`coatNames.${coat.id}`, coat.name);
      button.addEventListener('click', () => {
        demoCoat = coat.id;
        renderDemo();
        renderStrip();
        say(t('demo.hello', 'Hello! 👋'));
      });
      strip.append(button);
    }
  }

  // --- coat gallery ------------------------------------------------------------------
  const gallery = $('#coat-gallery');
  for (const coat of Coats.COATS) {
    const card = document.createElement('figure');
    card.className = 'coat-card';
    card.style.margin = '0';
    card.innerHTML = `${drawCat(coat.id, { desk: false, accessories: LOOKS[coat.id] })}
      <figcaption data-i18n="coatNames.${coat.id}">${coat.name}</figcaption>`;
    gallery.append(card);
  }

  // --- feature previews -----------------------------------------------------------------
  const previews = {
    typing(el) {
      el.innerHTML = `<div class="preview-cat">${drawCat('grey-tabby')}</div>`;
      const cat = el.querySelector('.preview-cat');
      let side = 'left';
      setInterval(() => {
        cat.classList.add(`tap-${side}`);
        const s = side;
        setTimeout(() => cat.classList.remove(`tap-${s}`), 100);
        side = side === 'left' ? 'right' : 'left';
      }, 260);
    },
    timer(el) {
      el.innerHTML = `<div style="text-align:center">
        <div class="preview-clock"><span>25:00</span></div>
        <p class="preview-caption" data-i18n="preview.timerCaption">Drag or scroll to set · click to start</p>
      </div>`;
      const ring = el.querySelector('.preview-clock');
      const face = ring.querySelector('span');
      let left = 25 * 60;
      setInterval(() => {
        left = left <= 0 ? 25 * 60 : left - 7;
        const m = Math.floor(left / 60);
        const s = left % 60;
        face.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        ring.style.setProperty('--done', `${100 - (left / (25 * 60)) * 100}%`);
      }, 200);
    },
    guard(el) {
      el.innerHTML = `<div>
        <div class="preview-tabs">
          <span class="preview-tab" data-i18n="preview.tabReport">📄 Report draft</span>
          <span class="preview-tab blocked">▶ YouTube</span>
          <span class="preview-tab" data-i18n="preview.tabInbox">✉️ Inbox</span>
        </div>
        <div class="preview-cat shake">
          <span class="preview-bubble" data-i18n="preview.guardBubble">Not now — back to it! 🐾</span>
          ${drawCat('tuxedo', { accessories: { neck: 'bowtie' } })}
        </div>
      </div>`;
    },
    nap(el) {
      el.innerHTML = `<div class="preview-cat">
        <span class="preview-bubble" data-i18n="preview.napBubble">Time to stretch your legs</span>
        ${CatArt.renderSleepingCat(Coats.byId('calico'))}
      </div>`;
    },
    coats(el) {
      const grid = Coats.COATS.map((coat) => drawCat(coat.id, { desk: false })).join('');
      el.innerHTML = `<div class="preview-mini-coats">${grid}</div>`;
    },
    pet(el) {
      el.innerHTML = `<div class="preview-cat purring">${drawCat('siamese', { accessories: { neck: 'bell' } })}</div>`;
      const cat = el.querySelector('.preview-cat');
      setInterval(() => {
        const h = document.createElement('span');
        h.className = 'heart';
        h.textContent = '♥';
        h.style.left = `${110 + (Math.random() - 0.5) * 80}px`;
        h.style.top = '70px';
        h.style.fontSize = `${16 + Math.random() * 10}px`;
        h.style.setProperty('--drift', `${(Math.random() - 0.5) * 30}px`);
        cat.append(h);
        h.addEventListener('animationend', () => h.remove());
      }, 450);
    },
    stats(el) {
      const bars = [40, 75, 25, 100, 50, 0, 75]
        .map((v) => `<span style="height:${Math.max(4, v)}%"></span>`)
        .join('');
      el.innerHTML = `<div class="preview-stats">
        <div class="tiles">
          <div class="tile">🔥<strong>12</strong><span data-i18n="preview.streak">day streak</span></div>
          <div class="tile">🎯<strong>3/4</strong><span data-i18n="preview.goal">today's goal</span></div>
          <div class="tile">⏱️<strong>6 h</strong><span data-i18n="preview.week">this week</span></div>
        </div>
        <div class="bars">${bars}</div>
      </div>`;
    },
  };

  document.querySelectorAll('[data-preview]').forEach((el) => {
    const build = previews[el.dataset.preview];
    if (build) build(el);
  });

  // --- downloads: highlight the visitor's system ------------------------------------------
  function detectOs() {
    const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    const ua = navigator.userAgent;
    if (/mac/i.test(platform) || /Mac OS X/.test(ua)) return 'mac';
    if (/win/i.test(platform) || /Windows/.test(ua)) return 'windows';
    if (/linux/i.test(platform) || /Linux/.test(ua)) return 'linux';
    return null;
  }

  const os = detectOs();
  if (os) {
    document.querySelectorAll(`[data-os="${os}"]`).forEach((el) => el.classList.add('primary-os'));
    const heroButtons = $('#hero-buttons');
    const mine = heroButtons.querySelector(`[data-os="${os}"]`);
    if (mine) heroButtons.prepend(mine);
  } else {
    document.querySelector('#hero-buttons .button').classList.add('primary-os');
  }

  renderDemo();
  renderStrip();

  window.Pawmodoro.site = { renderStrip };
})();
