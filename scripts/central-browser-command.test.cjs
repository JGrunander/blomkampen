'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtemp, readFile, rm, writeFile } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { browserCommand } = require('./central-browser-command.cjs');

test('browser command retries transient child-process failures', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'central-browser-command-'));
  const marker = path.join(directory, 'attempts');
  const script = path.join(directory, 'retry.cjs');
  await writeFile(marker, '0');
  await writeFile(script, `
    const fs = require('node:fs');
    const marker = process.argv[2];
    const attempt = Number(fs.readFileSync(marker, 'utf8')) + 1;
    fs.writeFileSync(marker, String(attempt));
    if (attempt < 3) process.exit(1);
    process.stdout.write('ready');
  `);
  try {
    const stdout = await browserCommand(process.execPath, [script, marker],
      { encoding: 'utf8', attempts: 3, windowsHide: true });
    assert.equal(stdout, 'ready');
    assert.equal(await readFile(marker, 'utf8'), '3');
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('browser command returns the final failure after retry budget', async () => {
  await assert.rejects(
    browserCommand(process.execPath, ['-e', 'process.exit(7)'], { encoding: 'utf8', attempts: 2 }),
    error => error.code === 7
  );
});
