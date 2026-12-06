// Tiny promise wrapper around execFile with a timeout, shared by the
// per-platform window helpers.
const { execFile } = require('node:child_process');

function run(command, args, { timeout = 4000, input } = {}) {
  return new Promise((resolve, reject) => {
    const child = execFile(
      command,
      args,
      { timeout, windowsHide: true, maxBuffer: 4 * 1024 * 1024 },
      (error, stdout, stderr) => {
        if (error) {
          error.stderr = stderr;
          reject(error);
          return;
        }
        resolve(stdout);
      }
    );
    if (input !== undefined) {
      child.stdin.end(input);
    }
  });
}

module.exports = { run };
