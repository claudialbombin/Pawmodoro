// Builds the body of a GitHub Release: what changed (from CHANGELOG.md),
// how to install on each OS, and the SHA-256 checksums of every file.
// Usage: node tools/release-notes.js v1.0.0 release/SHA256SUMS.txt
const fs = require('node:fs');
const path = require('node:path');

const [tag = 'v0.0.0', checksumFile] = process.argv.slice(2);
const version = tag.replace(/^v/, '');
const repo = process.env.GITHUB_REPOSITORY || 'claudialbombin/Pawmodoro';
const download = (file) => `https://github.com/${repo}/releases/download/${tag}/${file}`;

function changelogSection() {
  const file = path.join(__dirname, '..', 'CHANGELOG.md');
  if (!fs.existsSync(file)) return '_See the commit history for details._';
  const text = fs.readFileSync(file, 'utf8');
  const start = text.search(new RegExp(`^## \\[?${version.replace(/\./g, '\\.')}\\]?`, 'm'));
  if (start === -1) return '_See the commit history for details._';
  const rest = text.slice(start).split('\n').slice(1).join('\n');
  const end = rest.search(/^## /m);
  return (end === -1 ? rest : rest.slice(0, end)).trim();
}

function checksums() {
  if (!checksumFile || !fs.existsSync(checksumFile)) return '';
  return fs.readFileSync(checksumFile, 'utf8').trim();
}

const notes = `# Pawmodoro ${tag}

A free little desk cat that taps along while you type, keeps a focus timer, nudges you away from distractions and naps with you on breaks. No account, no paywall, fully offline.

## What's changed

${changelogSection()}

## Install

| System | Download | Notes |
| --- | --- | --- |
| macOS (Intel and Apple silicon) | [Pawmodoro-mac.dmg](${download('Pawmodoro-mac.dmg')}) | One universal app for every Mac. First launch: right-click the app → **Open**, or allow it under *System Settings → Privacy & Security*. |
| Windows 10/11 | [Pawmodoro-windows-setup-x64.exe](${download('Pawmodoro-windows-setup-x64.exe')}) | SmartScreen may warn about an unknown publisher: **More info → Run anyway**. |
| Debian / Ubuntu | [Pawmodoro-linux-amd64.deb](${download('Pawmodoro-linux-amd64.deb')}) | \`sudo apt install ./Pawmodoro-linux-amd64.deb\` |
| Other Linux | [Pawmodoro-linux-x86_64.AppImage](${download('Pawmodoro-linux-x86_64.AppImage')}) | \`chmod +x Pawmodoro-linux-x86_64.AppImage\` and run it. |

On macOS, the typing buddy needs **Accessibility** access and the focus guard needs **Automation** (browser control) access; Pawmodoro asks for them the first time.

## Checksums (SHA-256)

\`\`\`
${checksums()}
\`\`\`
`;

process.stdout.write(notes);
