// Procedural cat illustrations, drawn as inline SVG.
//
// Every coat is described by a small palette + pattern object, so the same
// drawing code produces all the cats. The file works both as a browser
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

  function earInner(coat) {
    return coat.pattern === 'points' ? coat.stripe : coat.innerEar;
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
  ${extras.neck || ''}
  <g class="cat-head">
    <g class="cat-ears">
      <path d="M62 56 L60 20 L92 42 Z" fill="${coat.base}" stroke="${o}" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M138 56 L140 20 L108 42 Z" fill="${coat.base}" stroke="${o}" stroke-width="2.5" stroke-linejoin="round" />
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

  return { DEFAULT_COAT, renderCat, renderSleepingCat };
});
