// "Use your own sound": the chosen file is copied into the app's data folder
// so it keeps working even if the original is moved or deleted.
const fs = require('node:fs/promises');
const path = require('node:path');
const { app, dialog, BrowserWindow } = require('electron');

const MAX_BYTES = 2 * 1024 * 1024;
const EXTENSIONS = ['wav', 'mp3', 'ogg', 'm4a', 'aac', 'flac'];

function storedPath(store) {
  const name = store.get('sounds.customFile');
  return name ? path.join(app.getPath('userData'), name) : null;
}

async function chooseCustomSound(store, event) {
  const owner = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showOpenDialog(owner, {
    title: 'Choose a key press sound',
    properties: ['openFile'],
    filters: [{ name: 'Audio', extensions: EXTENSIONS }],
  });
  if (result.canceled || !result.filePaths.length) return { ok: false, reason: 'canceled' };

  const source = result.filePaths[0];
  const ext = path.extname(source).slice(1).toLowerCase();
  if (!EXTENSIONS.includes(ext)) return { ok: false, reason: 'Unsupported file type.' };
  const stat = await fs.stat(source);
  if (stat.size > MAX_BYTES) return { ok: false, reason: 'Please pick a short clip under 2 MB.' };

  const previous = storedPath(store);
  const fileName = `custom-key-sound.${ext}`;
  await fs.copyFile(source, path.join(app.getPath('userData'), fileName));
  if (previous && path.basename(previous) !== fileName) await fs.rm(previous, { force: true });

  store.set('sounds.customFile', fileName);
  store.set('sounds.customName', path.basename(source));
  store.set('sounds.set', 'custom');
  return { ok: true, name: path.basename(source) };
}

async function readCustomSound(store) {
  const file = storedPath(store);
  if (!file) return null;
  try {
    const data = await fs.readFile(file);
    return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
  } catch {
    return null;
  }
}

async function clearCustomSound(store) {
  const file = storedPath(store);
  if (file) await fs.rm(file, { force: true });
  store.set('sounds.customFile', null);
  store.set('sounds.customName', null);
  if (store.get('sounds.set') === 'custom') store.set('sounds.set', 'classic');
}

module.exports = { chooseCustomSound, readCustomSound, clearCustomSound };
