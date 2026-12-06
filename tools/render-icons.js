// Renders the tray icons and the app icon set from inline SVG using
// Electron's own renderer, so no image tooling is needed.
// Run with: npx electron tools/render-icons.js
const fs = require('node:fs');
const path = require('node:path');
const { app, BrowserWindow } = require('electron');

const CatArt = require('../src/shared/cat-art');
const Coats = require('../src/shared/coats');

const ROOT = path.join(__dirname, '..');

// App icon: the ginger cat's head on a soft lavender tile.
function appIcon() {
  const cat = CatArt.renderCat(Coats.byId('ginger'), { desk: false })
    .replace('viewBox="0 0 200 190"', 'x="152" y="170" width="720" height="720" viewBox="34 4 132 132"');
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#d9ccff" />
          <stop offset="1" stop-color="#9f86e6" />
        </linearGradient>
        <clipPath id="tile"><rect x="64" y="64" width="896" height="896" rx="200" /></clipPath>
      </defs>
      <rect x="64" y="64" width="896" height="896" rx="200" fill="url(#bg)" />
      <g clip-path="url(#tile)">${cat}</g>
    </svg>`;
}

// A simple cat-head silhouette with the eyes cut out.
function catHead(color) {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
      <path fill="${color}" fill-rule="evenodd" d="
        M5 6 L12 10 Q16 8.6 20 10 L27 6 L27.6 16 Q28 26 16 27 Q4 26 4.4 16 Z
        M10.5 16.5 a2 2.3 0 1 0 4 0 a2 2.3 0 1 0 -4 0 Z
        M17.5 16.5 a2 2.3 0 1 0 4 0 a2 2.3 0 1 0 -4 0 Z" />
    </svg>`;
}

const TARGETS = [
  { file: 'assets/icons/trayTemplate.png', size: 16, svg: catHead('#000000') },
  { file: 'assets/icons/trayTemplate@2x.png', size: 32, svg: catHead('#000000') },
  { file: 'assets/icons/tray.png', size: 32, svg: catHead('#7c62c9') },
  { file: 'build/icon.png', size: 1024, svg: appIcon() },
  ...[16, 32, 48, 64, 128, 256, 512].map((size) => ({
    file: `build/icons/${size}x${size}.png`,
    size,
    svg: appIcon(),
  })),
];

// Rasterises an SVG string inside the page through a <canvas>, which keeps
// the alpha channel intact, and returns PNG bytes.
async function renderSvg(win, svg, size) {
  const dataUrl = await win.webContents.executeJavaScript(`
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = ${size};
        canvas.height = ${size};
        canvas.getContext('2d').drawImage(img, 0, 0, ${size}, ${size});
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = reject;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(${JSON.stringify(svg)});
    })
  `);
  return Buffer.from(dataUrl.split(',')[1], 'base64');
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false });
  await win.loadURL('data:text/html,<html><body></body></html>');
  for (const target of TARGETS) {
    const png = await renderSvg(win, target.svg, target.size);
    const out = path.join(ROOT, target.file);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, png);
    console.log(`wrote ${target.file}`);
  }
  app.exit(0);
});
