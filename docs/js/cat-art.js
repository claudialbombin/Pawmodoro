// Copied from src/shared by tools/sync-site-assets.js — edit the original.
// Procedural cat and dog illustrations, drawn as inline SVG.
//
// Every coat is described by a small palette + pattern object, so the same
// drawing code produces all the cats (and, with species: 'dog', the dogs). The file works both as a browser
// script (exposes Pawmodoro.CatArt) and as a CommonJS module (used by the
// asset export tools).
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.Pawmodoro = root.Pawmodoro || {};
    root.Pawmodoro.CatArt = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DEFAULT_COAT = {
    id: 'ginger',
    name: 'Ginger',
    base: '#f2a65a',
    stripe: '#d9772f',
    belly: '#fde7cf',
    outline: '#8a4a1c',
    innerEar: '#f7b8b0',
    nose: '#e8857a',
    eye: '#7fb069',
    pattern: 'tabby',
  };

  let uid = 0;
  const nextId = (prefix) => `${prefix}-${++uid}`;

  // ---------------------------------------------------------------------------
  // Pattern layers. Each returns SVG markup drawn on top of the base fill and
  // clipped to the head or body silhouette.
  // ---------------------------------------------------------------------------
  function headPattern(coat) {
    const s = coat.stripe;
    switch (coat.pattern) {
      case 'tabby':
        return `
          <g stroke="${s}" stroke-width="4" stroke-linecap="round" fill="none">
            <path d="M92 42 L95 54" /><path d="M100 39 L100 53" /><path d="M108 42 L105 54" />
            <path d="M57 70 L70 72" /><path d="M58 79 L70 79" />
            <path d="M143 70 L130 72" /><path d="M142 79 L130 79" />
          </g>`;
      case 'tuxedo':
        return `<path d="M100 58 C88 70 80 82 82 96 L118 96 C120 82 112 70 100 58 Z" fill="${coat.belly}" />`;
      case 'points':
        return `
          <ellipse cx="100" cy="84" rx="25" ry="20" fill="${s}" opacity="0.85" />
          <ellipse cx="100" cy="80" rx="15" ry="13" fill="${s}" />`;
      case 'calico':
        return `
          <path d="M56 40 C70 30 92 36 94 52 C86 62 66 62 56 56 Z" fill="${coat.patchA}" />
          <path d="M146 44 C136 32 114 34 110 48 C118 60 138 62 146 58 Z" fill="${coat.patchB}" />`;
      case 'tortie':
        return `
          <path d="M60 46 C74 36 96 44 92 60 C80 66 64 64 58 58 Z" fill="${s}" />
          <path d="M120 40 C134 40 146 52 142 64 C130 66 118 58 116 50 Z" fill="${coat.patchB || s}" />
          <path d="M98 44 L104 44 L102 66 Z" fill="${s}" />`;
      default:
        return '';
    }
  }

  function bodyPattern(coat) {
    const s = coat.stripe;
    switch (coat.pattern) {
      case 'tabby':
        return `
          <g stroke="${s}" stroke-width="5" stroke-linecap="round" fill="none">
            <path d="M58 118 C64 122 66 128 64 136" /><path d="M54 132 C60 136 62 142 60 150" />
            <path d="M142 118 C136 122 134 128 136 136" /><path d="M146 132 C140 136 138 142 140 150" />
          </g>`;
      case 'calico':
        return `
          <path d="M52 118 C62 104 80 108 80 124 C76 138 58 140 50 132 Z" fill="${coat.patchA}" />
          <path d="M148 124 C140 110 122 116 124 132 C130 144 146 144 150 138 Z" fill="${coat.patchB}" />`;
      case 'tortie':
        return `
          <path d="M50 120 C60 108 78 114 74 128 C68 140 54 138 48 132 Z" fill="${s}" />
          <path d="M150 116 C140 108 126 118 130 130 C136 142 150 140 152 134 Z" fill="${coat.patchB || s}" />`;
      default:
        return '';
    }
  }

  function chestColor(coat) {
    if (coat.pattern === 'points') return coat.belly;
    return coat.belly;
  }

  function earFill(coat) {
    return coat.pattern === 'points' ? coat.stripe : coat.base;
  }

  function earInner(coat) {
    return coat.pattern === 'points' ? coat.innerEar : coat.innerEar;
  }

  function pawColor(coat) {
    if (coat.pattern === 'points') return coat.stripe;
    if (coat.pattern === 'tuxedo' || coat.pattern === 'calico') return coat.belly;
    return coat.base;
  }

  // Cheek and chest tufts for the longhair coat.
  function fluff(coat) {
    if (!coat.fluffy) return '';
    const f = coat.base;
    const o = coat.outline;
    return `
      <g fill="${f}" stroke="${o}" stroke-width="2.5" stroke-linejoin="round">
        <path d="M60 84 L44 90 L58 94 L46 102 L64 100 Z" />
        <path d="M140 84 L156 90 L142 94 L154 102 L136 100 Z" />
      </g>`;
  }

  function chestRuff(coat) {
    if (!coat.fluffy) return '';
    return `
      <path d="M76 104 L84 116 L90 106 L96 118 L100 106 L104 118 L110 106 L116 116 L124 104 Z"
        fill="${coat.belly}" stroke="${coat.outline}" stroke-width="2" stroke-linejoin="round" />`;
  }

  // ---------------------------------------------------------------------------
  // Main pose: sitting behind a little desk, paws resting on a keyboard.
  // ---------------------------------------------------------------------------
  function renderCat(coatInput, options = {}) {
    const coat = Object.assign({}, DEFAULT_COAT, coatInput || {});
    if (coat.species === 'dog') return renderDog(coat, options);
    const o = coat.outline;
    const headClip = nextId('head');
    const bodyClip = nextId('body');
    const showDesk = options.desk !== false;
    const extras = options.extras || {};

    const tail = coat.fluffy
      ? `<path d="M140 150 C172 150 182 120 170 96 C164 86 176 78 182 90 C196 120 182 162 140 162 Z"
           fill="${coat.pattern === 'points' ? coat.stripe : coat.base}" stroke="${o}" stroke-width="2.5" />`
      : `<path d="M140 150 C168 150 176 124 168 104 C165 96 173 92 177 100 C188 126 176 160 140 160 Z"
           fill="${coat.pattern === 'points' ? coat.stripe : coat.base}" stroke="${o}" stroke-width="2.5" />`;

    const desk = showDesk
      ? `<g class="desk">
          <rect x="6" y="150" width="188" height="34" rx="10" fill="#e9dcff" stroke="#9b86d1" stroke-width="2.5" />
          <rect x="6" y="150" width="188" height="8" rx="4" fill="#f6f0ff" />
          <g class="keyboard">
            <rect x="52" y="140" width="96" height="20" rx="6" fill="#fdfbff" stroke="#9b86d1" stroke-width="2.5" />
            <g fill="#e4dcf7">
              <rect x="58" y="144" width="10" height="5" rx="1.5" /><rect x="71" y="144" width="10" height="5" rx="1.5" />
              <rect x="84" y="144" width="10" height="5" rx="1.5" /><rect x="97" y="144" width="10" height="5" rx="1.5" />
              <rect x="110" y="144" width="10" height="5" rx="1.5" /><rect x="123" y="144" width="10" height="5" rx="1.5" />
              <rect x="136" y="144" width="7" height="5" rx="1.5" />
              <rect x="64" y="151" width="72" height="5" rx="1.5" />
            </g>
          </g>
        </g>`
      : '';

    return `
<svg class="cat-art" viewBox="0 0 200 190" xmlns="http://www.w3.org/2000/svg" data-coat="${coat.id}">
  <defs>
    <clipPath id="${headClip}"><ellipse cx="100" cy="74" rx="45" ry="37" /></clipPath>
    <clipPath id="${bodyClip}"><path d="M54 150 C46 120 62 98 100 98 C138 98 154 120 146 150 Z" /></clipPath>
  </defs>
  <g class="cat-tail">${tail}</g>
  <g class="cat-body">
    <path d="M54 150 C46 120 62 98 100 98 C138 98 154 120 146 150 Z" fill="${coat.base}" stroke="${o}" stroke-width="2.5" />
    <g clip-path="url(#${bodyClip})">
      ${bodyPattern(coat)}
      <ellipse cx="100" cy="132" rx="${coat.pattern === 'tuxedo' ? 26 : 21}" ry="30" fill="${chestColor(coat)}" />
    </g>
    ${chestRuff(coat)}
  </g>
  <g class="cat-head">
    <g class="cat-ears">
      <path d="M62 56 L60 20 L92 42 Z" fill="${earFill(coat)}" stroke="${o}" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M138 56 L140 20 L108 42 Z" fill="${earFill(coat)}" stroke="${o}" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M67 48 L66 30 L83 42 Z" fill="${earInner(coat)}" />
      <path d="M133 48 L134 30 L117 42 Z" fill="${earInner(coat)}" />
      ${coat.fluffy ? `<path d="M60 22 L56 12 L64 20 Z M140 22 L144 12 L136 20 Z" fill="${coat.base}" stroke="${o}" stroke-width="2" />` : ''}
    </g>
    ${fluff(coat)}
    <ellipse cx="100" cy="74" rx="45" ry="37" fill="${coat.base}" stroke="${o}" stroke-width="2.5" />
    <g clip-path="url(#${headClip})">
      ${headPattern(coat)}
      <ellipse cx="91" cy="92" rx="13" ry="10" fill="${coat.pattern === 'points' ? 'none' : coat.belly}" opacity="${coat.pattern === 'solid' ? 0.0 : 1}" />
      <ellipse cx="109" cy="92" rx="13" ry="10" fill="${coat.pattern === 'points' ? 'none' : coat.belly}" opacity="${coat.pattern === 'solid' ? 0.0 : 1}" />
    </g>
    <ellipse cx="100" cy="74" rx="45" ry="37" fill="none" stroke="${o}" stroke-width="2.5" />
    <g class="cat-blush" fill="#ff9fb2" opacity="0.45">
      <ellipse cx="72" cy="88" rx="7" ry="4" /><ellipse cx="128" cy="88" rx="7" ry="4" />
    </g>
    <g class="cat-eyes-open">
      <g class="cat-eye">
        <ellipse cx="83" cy="74" rx="8.5" ry="9.5" fill="${coat.eye}" stroke="${o}" stroke-width="2" />
        <ellipse class="cat-pupil" cx="83" cy="75" rx="3.6" ry="6.6" fill="#1d1a26" />
        <circle cx="85.5" cy="71" r="2" fill="#fff" />
      </g>
      <g class="cat-eye">
        <ellipse cx="117" cy="74" rx="8.5" ry="9.5" fill="${coat.eyeRight || coat.eye}" stroke="${o}" stroke-width="2" />
        <ellipse class="cat-pupil" cx="117" cy="75" rx="3.6" ry="6.6" fill="#1d1a26" />
        <circle cx="119.5" cy="71" r="2" fill="#fff" />
      </g>
    </g>
    <g class="cat-eyes-closed" visibility="hidden" fill="none" stroke="${o}" stroke-width="2.5" stroke-linecap="round">
      <path d="M76 76 Q83 69 90 76" /><path d="M110 76 Q117 69 124 76" />
    </g>
    <path d="M96 85 L104 85 L100 90 Z" fill="${coat.nose}" stroke="${o}" stroke-width="1.5" stroke-linejoin="round" />
    <path class="cat-mouth" d="M93 92 Q96.5 96 100 92 Q103.5 96 107 92" fill="none" stroke="${o}" stroke-width="2" stroke-linecap="round" />
    <g class="cat-whiskers" stroke="${o}" stroke-width="1.3" stroke-linecap="round" opacity="0.7">
      <path d="M70 88 L50 85" /><path d="M70 92 L51 94" /><path d="M130 88 L150 85" /><path d="M130 92 L149 94" />
    </g>
    ${extras.glasses || ''}
    ${extras.hat || ''}
  </g>
  <g class="cat-neck">${extras.neck || ''}</g>
  ${desk}
  <g class="cat-paw cat-paw-left">
    <ellipse cx="80" cy="144" rx="12" ry="8" fill="${pawColor(coat)}" stroke="${o}" stroke-width="2.5" />
    <path d="M76 148 L76 145 M80 149 L80 146 M84 148 L84 145" stroke="${o}" stroke-width="1.3" stroke-linecap="round" />
  </g>
  <g class="cat-paw cat-paw-right">
    <ellipse cx="120" cy="144" rx="12" ry="8" fill="${pawColor(coat)}" stroke="${o}" stroke-width="2.5" />
    <path d="M116 148 L116 145 M120 149 L120 146 M124 148 L124 145" stroke="${o}" stroke-width="1.3" stroke-linecap="round" />
  </g>
</svg>`;
  }


  // ---------------------------------------------------------------------------
  // Nap pose: curled up in a basket, used for breaks.
  // ---------------------------------------------------------------------------
  function sleepPattern(coat) {
    const s = coat.stripe;
    switch (coat.pattern) {
      case 'tabby':
        return `
          <g stroke="${s}" stroke-width="5" stroke-linecap="round" fill="none">
            <path d="M104 102 C108 110 108 118 104 124" /><path d="M122 100 C127 108 127 118 123 125" />
            <path d="M140 104 C145 111 145 120 141 127" />
          </g>`;
      case 'calico':
        return `
          <path d="M100 98 C116 90 136 96 134 110 C124 120 104 116 98 110 Z" fill="${coat.patchA}" />
          <path d="M140 108 C150 104 160 112 156 124 C148 128 140 122 138 116 Z" fill="${coat.patchB}" />`;
      case 'tortie':
        return `
          <path d="M98 100 C112 92 130 98 126 112 C116 118 102 114 96 110 Z" fill="${s}" />
          <path d="M136 104 C150 100 160 114 152 124 C142 124 136 116 134 110 Z" fill="${coat.patchB || s}" />`;
      default:
        return '';
    }
  }

  function renderSleepingCat(coatInput) {
    const coat = Object.assign({}, DEFAULT_COAT, coatInput || {});
    if (coat.species === 'dog') return renderSleepingDog(coat);
    const o = coat.outline;
    const bodyClip = nextId('nap-body');
    const accent = coat.pattern === 'points' ? coat.stripe : coat.base;
    const faceMask =
      coat.pattern === 'points'
        ? `<ellipse cx="66" cy="126" rx="16" ry="12" fill="${coat.stripe}" opacity="0.9" />`
        : '';
    const bib =
      coat.pattern === 'tuxedo' || coat.pattern === 'calico'
        ? `<ellipse cx="68" cy="132" rx="14" ry="8" fill="${coat.belly}" />`
        : '';

    return `
<svg class="cat-art cat-napping" viewBox="0 0 200 190" xmlns="http://www.w3.org/2000/svg" data-coat="${coat.id}">
  <defs>
    <clipPath id="${bodyClip}"><ellipse cx="112" cy="120" rx="58" ry="32" /></clipPath>
  </defs>
  <g class="basket-back">
    <ellipse cx="100" cy="128" rx="78" ry="16" fill="#f3d7b0" stroke="#8b5a2b" stroke-width="2.5" />
    <ellipse cx="100" cy="128" rx="68" ry="10" fill="#ffd1dc" />
  </g>
  <g class="nap-body">
    <ellipse cx="112" cy="120" rx="58" ry="32" fill="${coat.base}" stroke="${o}" stroke-width="2.5" />
    <g clip-path="url(#${bodyClip})">${sleepPattern(coat)}</g>
  </g>
  <g class="basket-front">
    <path d="M22 130 C24 178 176 178 178 130 C150 146 50 146 22 130 Z" fill="#d9a56b" stroke="#8b5a2b" stroke-width="2.5" stroke-linejoin="round" />
    <g stroke="#b27a43" stroke-width="2" fill="none" opacity="0.8" stroke-linecap="round">
      <path d="M32 148 C70 158 130 158 168 148" /><path d="M48 160 C80 166 120 166 152 160" />
      <path d="M58 143 L58 161" /><path d="M82 145 L82 165" /><path d="M118 145 L118 165" /><path d="M142 143 L142 161" />
    </g>
  </g>
  <path class="nap-tail" d="M166 124 C178 146 122 150 76 140 C72 134 78 131 84 132 C118 140 154 138 158 126 Z"
    fill="${accent}" stroke="${o}" stroke-width="2.5" stroke-linejoin="round" />
  <g class="nap-head">
    <path d="M44 110 L40 82 L64 100 Z" fill="${coat.base}" stroke="${o}" stroke-width="2.5" stroke-linejoin="round" />
    <path d="M80 100 L92 78 L96 108 Z" fill="${coat.base}" stroke="${o}" stroke-width="2.5" stroke-linejoin="round" />
    <path d="M47 104 L45 89 L58 100 Z" fill="${earInner(coat)}" />
    <path d="M84 100 L91 86 L92 104 Z" fill="${earInner(coat)}" />
    <ellipse cx="68" cy="122" rx="32" ry="25" fill="${coat.base}" stroke="${o}" stroke-width="2.5" />
    ${faceMask}
    ${bib}
    <g fill="none" stroke="${o}" stroke-width="2.5" stroke-linecap="round">
      <path d="M52 120 Q58 125 64 120" /><path d="M74 120 Q80 125 86 120" />
    </g>
    <path d="M66 128 L72 128 L69 131.5 Z" fill="${coat.nose}" />
    <g fill="#ff9fb2" opacity="0.45"><ellipse cx="50" cy="129" rx="5" ry="3" /><ellipse cx="88" cy="129" rx="5" ry="3" /></g>
  </g>
  <g class="nap-zzz" fill="#8f7bd6" font-family="ui-rounded, system-ui, sans-serif" font-weight="800">
    <text class="z1" x="96" y="80" font-size="14">z</text>
    <text class="z2" x="108" y="66" font-size="18">z</text>
    <text class="z3" x="122" y="48" font-size="22">Z</text>
  </g>
</svg>`;
  }


  // ---------------------------------------------------------------------------
  // Dogs. Same poses and the same class names as the cats, so typing, petting,
  // napping and accessories all work unchanged.
  // ---------------------------------------------------------------------------
  const deskMarkup = (showDesk) =>
    showDesk
      ? `<g class="desk">
          <rect x="6" y="150" width="188" height="34" rx="10" fill="#e9dcff" stroke="#9b86d1" stroke-width="2.5" />
          <rect x="6" y="150" width="188" height="8" rx="4" fill="#f6f0ff" />
          <g class="keyboard">
            <rect x="52" y="140" width="96" height="20" rx="6" fill="#fdfbff" stroke="#9b86d1" stroke-width="2.5" />
            <g fill="#e4dcf7">
              <rect x="58" y="144" width="10" height="5" rx="1.5" /><rect x="71" y="144" width="10" height="5" rx="1.5" />
              <rect x="84" y="144" width="10" height="5" rx="1.5" /><rect x="97" y="144" width="10" height="5" rx="1.5" />
              <rect x="110" y="144" width="10" height="5" rx="1.5" /><rect x="123" y="144" width="10" height="5" rx="1.5" />
              <rect x="136" y="144" width="7" height="5" rx="1.5" />
              <rect x="64" y="151" width="72" height="5" rx="1.5" />
            </g>
          </g>
        </g>`
      : '';

  function dogHeadPattern(coat) {
    switch (coat.pattern) {
      case 'spots':
        return `
          <g fill="${coat.stripe}">
            <circle cx="72" cy="56" r="5" /><circle cx="84" cy="44" r="3.5" /><circle cx="118" cy="44" r="3" />
            <circle cx="127" cy="56" r="4.5" /><circle cx="134" cy="74" r="3" /><circle cx="66" cy="76" r="3" />
          </g>`;
      case 'blaze':
        return `<path d="M100 36 C95 50 92 62 90 82 L110 82 C108 62 105 50 100 36 Z" fill="${coat.belly}" />`;
      default:
        return '';
    }
  }

  function dogBodyPattern(coat) {
    if (coat.pattern !== 'spots') return '';
    return `
      <g fill="${coat.stripe}">
        <circle cx="64" cy="124" r="5" /><circle cx="136" cy="120" r="4.5" /><circle cx="72" cy="142" r="3.5" />
        <circle cx="128" cy="140" r="4" /><circle cx="60" cy="110" r="3" /><circle cx="142" cy="136" r="3" />
      </g>`;
  }

  // Floppy and long ears hang over the head; pointy ones stand up behind it.
  function dogEars(coat, o) {
    const fill = coat.ear || coat.base;
    const style = `fill="${fill}" stroke="${o}" stroke-width="2.5" stroke-linejoin="round"`;
    if (coat.ears === 'pointy') {
      return {
        back: `
          <path d="M64 54 C58 40 56 22 62 12 C74 16 88 30 92 42 Z" ${style} />
          <path d="M136 54 C142 40 144 22 138 12 C126 16 112 30 108 42 Z" ${style} />
          <path d="M69 46 C65 36 65 27 67 21 C75 25 82 32 85 40 Z" fill="${coat.innerEar}" />
          <path d="M131 46 C135 36 135 27 133 21 C125 25 118 32 115 40 Z" fill="${coat.innerEar}" />`,
        front: '',
      };
    }
    const front =
      coat.ears === 'long'
        ? `<path d="M66 44 C50 40 36 56 38 86 C39 104 52 112 58 102 C64 88 70 60 66 44 Z" ${style} />
           <path d="M134 44 C150 40 164 56 162 86 C161 104 148 112 142 102 C136 88 130 60 134 44 Z" ${style} />`
        : `<path d="M66 44 C52 40 40 52 42 74 C43 88 54 94 60 86 C66 76 70 58 66 44 Z" ${style} />
           <path d="M134 44 C148 40 160 52 158 74 C157 88 146 94 140 86 C134 76 130 58 134 44 Z" ${style} />`;
    return { back: '', front };
  }

  function renderDog(coat, options = {}) {
    const o = coat.outline;
    const headClip = nextId('head');
    const bodyClip = nextId('body');
    const extras = options.extras || {};
    const muzzle = coat.muzzle || coat.belly;
    const paw = coat.paw || coat.base;
    const ears = dogEars(coat, o);
    const tail =
      coat.tail === 'stub'
        ? `<path d="M144 148 C156 146 162 138 160 130 C166 128 172 136 168 146 C162 156 150 158 144 156 Z"
             fill="${coat.base}" stroke="${o}" stroke-width="2.5" />`
        : `<path d="M142 146 C160 142 170 124 166 104 C165 96 174 94 177 102 C184 128 168 154 144 156 Z"
             fill="${coat.base}" stroke="${o}" stroke-width="2.5" />`;

    return `
<svg class="cat-art dog-art" viewBox="0 0 200 190" xmlns="http://www.w3.org/2000/svg" data-coat="${coat.id}">
  <defs>
    <clipPath id="${headClip}"><ellipse cx="100" cy="74" rx="45" ry="37" /></clipPath>
    <clipPath id="${bodyClip}"><path d="M54 150 C46 120 62 98 100 98 C138 98 154 120 146 150 Z" /></clipPath>
  </defs>
  <g class="cat-tail">${tail}</g>
  <g class="cat-body">
    <path d="M54 150 C46 120 62 98 100 98 C138 98 154 120 146 150 Z" fill="${coat.base}" stroke="${o}" stroke-width="2.5" />
    <g clip-path="url(#${bodyClip})">
      ${dogBodyPattern(coat)}
      <ellipse cx="100" cy="132" rx="22" ry="30" fill="${coat.belly}" />
    </g>
  </g>
  <g class="cat-head">
    <g class="cat-ears">${ears.back}</g>
    <ellipse cx="100" cy="74" rx="45" ry="37" fill="${coat.base}" stroke="${o}" stroke-width="2.5" />
    <g clip-path="url(#${headClip})">
      ${dogHeadPattern(coat)}
      <ellipse cx="100" cy="93" rx="23" ry="15" fill="${muzzle}" />
    </g>
    <ellipse cx="100" cy="74" rx="45" ry="37" fill="none" stroke="${o}" stroke-width="2.5" />
    <g class="cat-ears">${ears.front}</g>
    <g class="cat-blush" fill="#ff9fb2" opacity="0.45">
      <ellipse cx="72" cy="88" rx="6" ry="3.5" /><ellipse cx="128" cy="88" rx="6" ry="3.5" />
    </g>
    <g class="cat-eyes-open">
      <g class="cat-eye">
        <circle cx="82" cy="70" r="7" fill="${coat.eye}" stroke="${o}" stroke-width="2" />
        <circle class="cat-pupil" cx="82" cy="70.5" r="4.2" fill="#1d1a26" />
        <circle cx="84.3" cy="67.8" r="2" fill="#fff" />
      </g>
      <g class="cat-eye">
        <circle cx="118" cy="70" r="7" fill="${coat.eye}" stroke="${o}" stroke-width="2" />
        <circle class="cat-pupil" cx="118" cy="70.5" r="4.2" fill="#1d1a26" />
        <circle cx="120.3" cy="67.8" r="2" fill="#fff" />
      </g>
    </g>
    <g class="cat-eyes-closed" visibility="hidden" fill="none" stroke="${o}" stroke-width="2.5" stroke-linecap="round">
      <path d="M75 72 Q82 65 89 72" /><path d="M111 72 Q118 65 125 72" />
    </g>
    <ellipse cx="100" cy="84" rx="8" ry="5.5" fill="${coat.nose}" stroke="${o}" stroke-width="1.5" />
    <ellipse cx="97.5" cy="82.5" rx="2.2" ry="1.3" fill="#fff" opacity="0.55" />
    <path class="dog-tongue" d="M96 96 Q96 105 100 105 Q104 105 104 96 Z" fill="#ff8fa3" stroke="${o}" stroke-width="1.5" stroke-linejoin="round" />
    <path class="cat-mouth" d="M100 89.5 L100 94 M91 94 Q95.5 99 100 94 Q104.5 99 109 94" fill="none" stroke="${o}" stroke-width="2" stroke-linecap="round" />
    ${extras.glasses || ''}
    ${extras.hat || ''}
  </g>
  <g class="cat-neck">${extras.neck || ''}</g>
  ${deskMarkup(options.desk !== false)}
  <g class="cat-paw cat-paw-left">
    <ellipse cx="80" cy="144" rx="12" ry="8" fill="${paw}" stroke="${o}" stroke-width="2.5" />
    <path d="M76 148 L76 145 M80 149 L80 146 M84 148 L84 145" stroke="${o}" stroke-width="1.3" stroke-linecap="round" />
  </g>
  <g class="cat-paw cat-paw-right">
    <ellipse cx="120" cy="144" rx="12" ry="8" fill="${paw}" stroke="${o}" stroke-width="2.5" />
    <path d="M116 148 L116 145 M120 149 L120 146 M124 148 L124 145" stroke="${o}" stroke-width="1.3" stroke-linecap="round" />
  </g>
</svg>`;
  }

  function renderSleepingDog(coat) {
    const o = coat.outline;
    const bodyClip = nextId('nap-body');
    const muzzle = coat.muzzle || coat.belly;
    const earStyle = `fill="${coat.ear || coat.base}" stroke="${o}" stroke-width="2.5" stroke-linejoin="round"`;
    const backEars =
      coat.ears === 'pointy'
        ? `<path d="M44 112 C38 98 38 86 42 78 C52 82 62 92 66 100 Z" ${earStyle} />
           <path d="M80 100 C84 90 90 82 96 78 C100 88 98 100 96 110 Z" ${earStyle} />`
        : '';
    const frontEars =
      coat.ears === 'pointy'
        ? ''
        : coat.ears === 'long'
          ? `<path d="M46 106 C32 106 26 128 32 146 C38 154 50 146 52 130 Z" ${earStyle} />
             <path d="M88 102 C102 102 108 126 102 142 C96 150 86 140 86 124 Z" ${earStyle} />`
          : `<path d="M46 106 C34 106 28 124 34 136 C40 142 50 136 50 124 Z" ${earStyle} />
             <path d="M88 102 C100 102 104 120 98 132 C92 138 86 130 86 118 Z" ${earStyle} />`;
    const spots =
      coat.pattern === 'spots'
        ? `<g fill="${coat.stripe}"><circle cx="100" cy="106" r="5" /><circle cx="126" cy="112" r="4.5" />
             <circle cx="146" cy="104" r="4" /><circle cx="140" cy="130" r="3.5" /><circle cx="116" cy="132" r="4" /></g>`
        : '';
    const tail =
      coat.tail === 'stub'
        ? `<path d="M164 112 C176 108 182 118 176 126 C170 130 164 126 162 120 Z" fill="${coat.base}" stroke="${o}" stroke-width="2.5" />`
        : `<path d="M166 124 C178 146 122 150 84 142 C80 136 84 133 90 134 C120 140 154 138 158 126 Z"
             fill="${coat.base}" stroke="${o}" stroke-width="2.5" stroke-linejoin="round" />`;

    return `
<svg class="cat-art cat-napping dog-art" viewBox="0 0 200 190" xmlns="http://www.w3.org/2000/svg" data-coat="${coat.id}">
  <defs>
    <clipPath id="${bodyClip}"><ellipse cx="112" cy="120" rx="58" ry="32" /></clipPath>
  </defs>
  <g class="basket-back">
    <ellipse cx="100" cy="128" rx="78" ry="16" fill="#f3d7b0" stroke="#8b5a2b" stroke-width="2.5" />
    <ellipse cx="100" cy="128" rx="68" ry="10" fill="#ffd1dc" />
  </g>
  <g class="nap-body">
    <ellipse cx="112" cy="120" rx="58" ry="32" fill="${coat.base}" stroke="${o}" stroke-width="2.5" />
    <g clip-path="url(#${bodyClip})">${spots}</g>
  </g>
  <g class="basket-front">
    <path d="M22 130 C24 178 176 178 178 130 C150 146 50 146 22 130 Z" fill="#d9a56b" stroke="#8b5a2b" stroke-width="2.5" stroke-linejoin="round" />
    <g stroke="#b27a43" stroke-width="2" fill="none" opacity="0.8" stroke-linecap="round">
      <path d="M32 148 C70 158 130 158 168 148" /><path d="M48 160 C80 166 120 166 152 160" />
      <path d="M58 143 L58 161" /><path d="M82 145 L82 165" /><path d="M118 145 L118 165" /><path d="M142 143 L142 161" />
    </g>
  </g>
  <g class="nap-tail">${tail}</g>
  <g class="nap-head">
    ${backEars}
    <ellipse cx="68" cy="122" rx="32" ry="25" fill="${coat.base}" stroke="${o}" stroke-width="2.5" />
    ${coat.pattern === 'blaze' ? `<path d="M68 98 C65 108 63 116 62 126 L74 126 C73 116 71 108 68 98 Z" fill="${coat.belly}" />` : ''}
    <ellipse cx="68" cy="132" rx="15" ry="9" fill="${muzzle}" />
    ${frontEars}
    <g fill="none" stroke="${o}" stroke-width="2.5" stroke-linecap="round">
      <path d="M52 118 Q58 123 64 118" /><path d="M72 118 Q78 123 84 118" />
    </g>
    <ellipse cx="68" cy="127" rx="5" ry="3.5" fill="${coat.nose}" />
    <g fill="#ff9fb2" opacity="0.45"><ellipse cx="48" cy="128" rx="5" ry="3" /><ellipse cx="88" cy="128" rx="5" ry="3" /></g>
  </g>
  <g class="nap-zzz" fill="#8f7bd6" font-family="ui-rounded, system-ui, sans-serif" font-weight="800">
    <text class="z1" x="96" y="80" font-size="14">z</text>
    <text class="z2" x="108" y="66" font-size="18">z</text>
    <text class="z3" x="122" y="48" font-size="22">Z</text>
  </g>
</svg>`;
  }

  // ---------------------------------------------------------------------------
  // Accessories, drawn on top of the sitting pose.
  // ---------------------------------------------------------------------------
  const HATS = {
    none: () => '',
    beanie: () => `
      <g class="acc-hat">
        <path d="M66 50 C64 18 136 18 134 50 Z" fill="#ff9fb8" stroke="#a24d6a" stroke-width="2.5" stroke-linejoin="round" />
        <g stroke="#f07c9e" stroke-width="2.5"><path d="M84 26 L82 48" /><path d="M100 22 L100 48" /><path d="M116 26 L118 48" /></g>
        <rect x="62" y="44" width="76" height="12" rx="6" fill="#ffd1df" stroke="#a24d6a" stroke-width="2.5" />
        <circle cx="100" cy="17" r="7" fill="#fff4f8" stroke="#a24d6a" stroke-width="2.5" />
      </g>`,
    party: () => `
      <g class="acc-hat" transform="rotate(14 100 44)">
        <path d="M82 44 L100 0 L118 44 Z" fill="#8fd3ff" stroke="#3f6e99" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M89 27 L111 27 M85 37 L115 37 M94 15 L106 15" stroke="#ffe07a" stroke-width="4" stroke-linecap="round" />
        <circle cx="100" cy="1" r="5" fill="#ffd34d" stroke="#3f6e99" stroke-width="2" />
      </g>`,
    beret: () => `
      <g class="acc-hat" transform="rotate(-12 100 40)">
        <ellipse cx="102" cy="40" rx="38" ry="12" fill="#7c62c9" stroke="#3e2f73" stroke-width="2.5" />
        <path d="M100 28 L100 22" stroke="#3e2f73" stroke-width="3" stroke-linecap="round" />
      </g>`,
    crown: () => `
      <g class="acc-hat">
        <path d="M76 46 L76 20 L88 32 L100 14 L112 32 L124 20 L124 46 Z" fill="#ffd34d" stroke="#a07a10" stroke-width="2.5" stroke-linejoin="round" />
        <circle cx="100" cy="36" r="4" fill="#ff6f91" /><circle cx="85" cy="39" r="3" fill="#7cc8ff" /><circle cx="115" cy="39" r="3" fill="#7cc8ff" />
      </g>`,
  };

  const GLASSES = {
    none: () => '',
    round: () => `
      <g class="acc-glasses" fill="rgba(255,255,255,0.18)" stroke="#c9963a" stroke-width="2.5">
        <circle cx="83" cy="74" r="12" /><circle cx="117" cy="74" r="12" />
        <path d="M95 73 Q100 69 105 73" fill="none" /><path d="M71 72 L56 68 M129 72 L144 68" />
      </g>`,
    shades: () => `
      <g class="acc-glasses" stroke="#1d1a26" stroke-width="2.5" stroke-linejoin="round">
        <path d="M68 66 L98 66 L96 80 Q84 88 72 80 Z" fill="#2a2536" />
        <path d="M102 66 L132 66 L128 80 Q116 88 104 80 Z" fill="#2a2536" />
        <path d="M98 68 L102 68 M68 67 L56 64 M132 67 L144 64" fill="none" />
        <path d="M74 70 L80 70 M108 70 L114 70" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.6" />
      </g>`,
    hearts: () => `
      <g class="acc-glasses" stroke="#b03a63" stroke-width="2.5" stroke-linejoin="round" fill="rgba(255,111,145,0.55)">
        <path d="M83 86 C70 78 68 66 76 64 C80 63 83 66 83 68 C83 66 86 63 90 64 C98 66 96 78 83 86 Z" />
        <path d="M117 86 C104 78 102 66 110 64 C114 63 117 66 117 68 C117 66 120 63 124 64 C132 66 130 78 117 86 Z" />
        <path d="M95 70 L105 70 M70 68 L56 65 M130 68 L144 65" fill="none" />
      </g>`,
  };

  const NECKWEAR = {
    none: () => '',
    bell: () => `
      <g class="acc-neck">
        <path d="M70 108 Q100 122 130 108 L130 115 Q100 129 70 115 Z" fill="#e2445c" stroke="#8c1f33" stroke-width="2.5" stroke-linejoin="round" />
        <circle cx="100" cy="126" r="7" fill="#ffd34d" stroke="#a07a10" stroke-width="2.5" />
        <path d="M95 127 L105 127" stroke="#a07a10" stroke-width="2" />
      </g>`,
    bandana: () => `
      <g class="acc-neck">
        <path d="M70 108 Q100 120 130 108 L100 140 Z" fill="#6ea8ff" stroke="#2f5aa0" stroke-width="2.5" stroke-linejoin="round" />
        <g fill="#ffffff"><circle cx="90" cy="118" r="2" /><circle cx="108" cy="118" r="2" /><circle cx="100" cy="128" r="2" /></g>
      </g>`,
    bowtie: () => `
      <g class="acc-neck" stroke="#4d2f8f" stroke-width="2.5" stroke-linejoin="round">
        <path d="M100 116 L80 106 L80 126 Z" fill="#a98bf0" />
        <path d="M100 116 L120 106 L120 126 Z" fill="#a98bf0" />
        <rect x="94" y="110" width="12" height="12" rx="4" fill="#c7b4ff" />
      </g>`,
  };

  const ACCESSORY_OPTIONS = {
    hat: [
      { id: 'none', name: 'No hat' },
      { id: 'beanie', name: 'Beanie' },
      { id: 'party', name: 'Party hat' },
      { id: 'beret', name: 'Beret' },
      { id: 'crown', name: 'Crown' },
    ],
    glasses: [
      { id: 'none', name: 'No glasses' },
      { id: 'round', name: 'Round specs' },
      { id: 'shades', name: 'Sunglasses' },
      { id: 'hearts', name: 'Heart glasses' },
    ],
    neck: [
      { id: 'none', name: 'Nothing' },
      { id: 'bell', name: 'Bell collar' },
      { id: 'bandana', name: 'Bandana' },
      { id: 'bowtie', name: 'Bow tie' },
    ],
  };

  function renderAccessories(accessories = {}) {
    const pick = (table, id) => (table[id] || table.none)();
    return {
      hat: pick(HATS, accessories.hat),
      glasses: pick(GLASSES, accessories.glasses),
      neck: pick(NECKWEAR, accessories.neck),
    };
  }

  return { DEFAULT_COAT, ACCESSORY_OPTIONS, renderCat, renderSleepingCat, renderAccessories };
});
