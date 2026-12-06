// Windows window helpers, built on PowerShell and a few user32 calls.
//
// Windows only exposes the title of each app's main window, which for a
// browser is the title of the active tab. For browsers we close just that
// tab (Ctrl+W); for other apps the window itself is closed.
const { run } = require('./run');

const BROWSER_PROCESSES = ['chrome', 'msedge', 'brave', 'firefox', 'opera', 'vivaldi', 'arc'];

const NATIVE = `
Add-Type @"
using System;
using System.Runtime.InteropServices;
public static class MeowWin {
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr hWnd, int nCmdShow);
}
"@
`;

function powershell(script) {
  return run(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script],
    { timeout: 8000 }
  );
}

async function listWindows() {
  const output = await powershell(
    'Get-Process | Where-Object { $_.MainWindowTitle } | ' +
      'Select-Object Id, ProcessName, MainWindowTitle | ConvertTo-Json -Compress'
  );
  const parsed = JSON.parse(output.trim() || '[]');
  const list = Array.isArray(parsed) ? parsed : [parsed];
  return list.map((p) => ({
    app: p.ProcessName,
    kind: BROWSER_PROCESSES.includes(String(p.ProcessName).toLowerCase()) ? 'tab' : 'window',
    pid: p.Id,
    title: p.MainWindowTitle || '',
  }));
}

async function closeWindow(target) {
  const pid = Number(target.pid);
  if (!Number.isInteger(pid)) return;
  if (target.kind === 'tab') {
    await powershell(`${NATIVE}
      $p = Get-Process -Id ${pid}
      [MeowWin]::SetForegroundWindow($p.MainWindowHandle) | Out-Null
      Start-Sleep -Milliseconds 150
      Add-Type -AssemblyName System.Windows.Forms
      [System.Windows.Forms.SendKeys]::SendWait('^w')`);
  } else {
    await powershell(`(Get-Process -Id ${pid}).CloseMainWindow() | Out-Null`);
  }
}

async function minimizeWindow(target) {
  const pid = Number(target.pid);
  if (!Number.isInteger(pid)) return;
  await powershell(`${NATIVE}
    $p = Get-Process -Id ${pid}
    [MeowWin]::ShowWindowAsync($p.MainWindowHandle, 6) | Out-Null`);
}

async function available() {
  return { supported: true, note: 'Matches the title of each app’s main window.' };
}

module.exports = { listWindows, closeWindow, minimizeWindow, available };
