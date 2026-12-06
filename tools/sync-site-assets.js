// Copies the shared cat drawing code into the website so the site and the
// app always show the same cats. Run with: npm run site:sync
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const FILES = ['cat-art.js', 'coats.js'];
const HEADER = '// Copied from src/shared by tools/sync-site-assets.js — edit the original.\n';

for (const file of FILES) {
  const source = fs.readFileSync(path.join(ROOT, 'src', 'shared', file), 'utf8');
  const target = path.join(ROOT, 'docs', 'js', file);
  fs.writeFileSync(target, HEADER + source);
  console.log(`synced docs/js/${file}`);
}
