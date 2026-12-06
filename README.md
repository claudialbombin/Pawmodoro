<div align="center">

<img src="build/icons/128x128.png" width="96" alt="Pawmodoro icon" />

# Pawmodoro

**A tiny cat (or dog) for your desk. A big help for your focus.**

[![Electron](https://img.shields.io/badge/Electron-45-47848F?logo=electron&logoColor=white)](https://www.electronjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A520-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-7c5cd6.svg)](LICENSE)
[![Platforms](https://img.shields.io/badge/macOS%20%C2%B7%20Windows%20%C2%B7%20Linux-free-ff8fb1)](#-download)
[![CI](https://github.com/claudialbombin/Pawmodoro/actions/workflows/ci.yml/badge.svg)](https://github.com/claudialbombin/Pawmodoro/actions/workflows/ci.yml)

<img src="assets/readme/demo.gif" width="460" alt="The Pawmodoro cat tapping along to typing, purring when petted and napping in its basket" />

[**Website**](https://claudialbombin.github.io/Pawmodoro/) ·
[**Download**](#-download) ·
[**Features**](#-features) ·
[**Build from source**](#-building-from-source) ·
[**FAQ**](https://claudialbombin.github.io/Pawmodoro/#faq)

</div>

---

## 🐾 What is this?

Pawmodoro is a little cat (or dog) that lives in a corner of your screen and keeps you company
while you work. It taps its paws when you type, runs a Pomodoro-style focus timer from a clock on its desk,
shakes its head at distracting tabs, and curls up for a nap when it's time for a break.

It is **completely free**: no account, no subscription, no licence key, no ads. It runs fully
offline and never reads what you type.

## ✨ Features

| | Feature | What it does |
|---|---|---|
| ⌨️ | **Typing buddy** | The cat taps a paw on every key press, anywhere on your system, and a random letter flies off the keyboard. Only the *fact* that a key was pressed is used — never which key, never any text. |
| ⏰ | **Focus timer** | Click the desk clock to start or pause. Drag it up/down or scroll over it to pick 1–120 minutes. |
| 🛡️ | **Focus guard** | During a session, windows or tabs whose title matches your distraction list get a gentle warning, or are closed/minimized in strict mode. |
| 💤 | **Nap breaks** | After each session a calm full-screen break shows your pet asleep in its basket, a rest idea, the time left and a progress bar — or it just dozes in its corner while the break counts down. |
| 🎨 | **Ten cats, five dogs** | Black, ginger, grey tabby, tuxedo, white, Siamese, Russian Blue, calico, tortoiseshell and fluffy longhair cats; a golden retriever, black Labrador, dalmatian, corgi and dachshund; plus hats, glasses and neckwear. |
| 🤚 | **Petting** | Press and hold the cat: it closes its eyes, purrs and sends hearts floating up. |
| 📊 | **Stats & settings** | Streaks, the last seven days, a daily goal, and settings for the timer, breaks, sounds and focus guard. |
| 🎹 | **Keyboard sounds** | Classic, Deep, Crisp or Soft — synthesised on the fly — or your own audio clip. Off until you switch them on. |
| 🪟 | **Stays out of the way** | Drag it anywhere, hide it from the tray, send it to another monitor; it floats above other windows (and full-screen apps on macOS). |
| 🔒 | **Private & light** | Fully offline, no telemetry, settings in a local JSON file, nothing running in the background outside a session. |

<p align="center">
  <img src="assets/readme/coats.png" width="720" alt="All ten cats and five dogs, some wearing accessories" />
</p>

<p align="center">
  <img src="assets/readme/settings.png" width="640" alt="The stats panel with a streak counter and a seven-day chart" />
</p>

### About the focus guard (honestly)

The focus guard works by **matching window and tab titles** against your list (on macOS, browser
tab addresses too). It cannot see page content, so on Windows and Linux a site that doesn't put its
name in the title won't be noticed.

- **macOS** — reads tab titles and addresses of Safari and Chromium-based browsers (Chrome, Brave, Edge, Arc,
  Vivaldi, Opera) and can close just the matching tab. Other apps are handled per window. Needs
  *Accessibility* and *Automation* permissions.
- **Windows** — sees the title of each app's main window (for a browser, its active tab). Matching
  browser tabs are closed with <kbd>Ctrl</kbd>+<kbd>W</kbd>; other apps have their window closed.
- **Linux** — needs an **X11** session with `wmctrl` (and `xdotool` to close single tabs).
  Wayland does not let apps see other windows, so the guard is unavailable there.

Think of it as a friendly nudge, not a lock.

## 📦 Download

Grab the latest version from the [Releases page](https://github.com/claudialbombin/Pawmodoro/releases/latest):

| System | File |
|---|---|
| 🍎 macOS (Intel and Apple silicon) | [Pawmodoro-mac.dmg](https://github.com/claudialbombin/Pawmodoro/releases/latest/download/Pawmodoro-mac.dmg) |
| 🪟 Windows 10 / 11 | [Pawmodoro-windows-setup-x64.exe](https://github.com/claudialbombin/Pawmodoro/releases/latest/download/Pawmodoro-windows-setup-x64.exe) |
| 🐧 Debian / Ubuntu | [Pawmodoro-linux-amd64.deb](https://github.com/claudialbombin/Pawmodoro/releases/latest/download/Pawmodoro-linux-amd64.deb) |
| 🐧 Any Linux | [Pawmodoro-linux-x86_64.AppImage](https://github.com/claudialbombin/Pawmodoro/releases/latest/download/Pawmodoro-linux-x86_64.AppImage) |

> **First run:** the builds aren't signed with a paid certificate. On **macOS**, right-click the app
> → **Open** (or allow it in *System Settings → Privacy & Security*). On **Windows**, SmartScreen may
> say "unknown publisher": **More info → Run anyway**. On **Linux**, make the AppImage executable
> (`chmod +x Pawmodoro-linux-x86_64.AppImage`) or install the `.deb` with
> `sudo apt install ./Pawmodoro-linux-amd64.deb`.

## 🛠️ Building from source

You need [Node.js](https://nodejs.org/) 20 or newer (22 recommended, see `.nvmrc`) and Git.

```bash
git clone https://github.com/claudialbombin/Pawmodoro.git
cd Pawmodoro
npm install

# run it
npm run dev          # with DevTools
npm start            # without

# check it
npm run lint
npm test

# package it (each command builds for the OS it runs on)
npm run build:mac    # .dmg + .zip  (universal: Intel and Apple silicon)
npm run build:win    # NSIS installer (.exe)
npm run build:linux  # .deb + AppImage
```

Installers land in `dist/`. Pushing a tag such as `v1.0.0` makes GitHub Actions build every
platform and publish a release with checksums.

<details>
<summary><b>Project layout</b></summary>

```
src/
  main/        Electron main process: cat window, tray, timer, focus guard, stats, settings
  preload/     The small, explicit API exposed to the pages
  renderer/
    cat/       The transparent cat window (paws, clock, naps, petting, sounds)
    settings/  The settings window, one file per tab
  shared/      Code used by both sides: cat and dog drawings, coats, timer maths, sound synth
assets/        Tray icons and README images
build/         App icons used by electron-builder
docs/          The GitHub Pages website (English and Spanish)
tests/         Unit tests (node --test)
tools/         Icon rendering, website asset sync and release notes scripts
```

</details>

## 🧰 Tech stack

- **[Electron](https://www.electronjs.org/)** + **[electron-builder](https://www.electron.build/)** — one codebase, native installers for macOS, Windows and Linux.
- **Vanilla HTML, CSS and JavaScript** — no framework; the cats and dogs are procedural SVG.
- **[electron-store](https://github.com/sindresorhus/electron-store)** — settings and stats as a local JSON file with a schema.
- **[uiohook-napi](https://github.com/SnosMe/uiohook-napi)** — the global "a key was pressed" signal.
- **Web Audio API** — keyboard and purr sounds generated at runtime.

## 🤝 Contributing

Contributions are welcome!

1. Create a branch named after the kind of change: `feature/<slug>`, `fix/<slug>`, `docs/<slug>` or `chore/<slug>`.
2. Keep each pull request focused on one feature or fix, with small, clearly described commits.
3. Run `npm run lint` and `npm test` before opening the PR.
4. If you touch `src/shared/cat-art.js` or `coats.js`, run `npm run site:sync` so the website shows the same cats.

## 📄 License

[MIT](LICENSE) — free to use, change and share.
