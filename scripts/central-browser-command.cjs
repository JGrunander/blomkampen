'use strict';
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const execute = promisify(execFile);

async function browserCommand(command, args, options = {}) {
  const attempts = options.attempts || 3;
  const childOptions = { ...options };
  delete childOptions.attempts;
  let error;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const { stdout, stderr } = await execute(command, args, childOptions);
      if (stderr) process.stderr.write(stderr);
      return stdout;
    } catch (failure) {
      error = failure;
      if (failure.stderr) process.stderr.write(failure.stderr);
      if (attempt === attempts) break;
      const delay = 2000 * 2 ** (attempt - 1);
      process.stderr.write(`${command} attempt ${attempt} failed; retrying in ${delay} ms\n`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  error.message = `${command} failed after ${attempts} attempts: ${error.message}`;
  throw error;
}

module.exports = { browserCommand };
