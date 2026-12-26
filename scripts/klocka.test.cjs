'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const clock = () => import('../tools/klocka/index.mjs');

test('the clock wakes both existing workflows on main and nothing else', async () => {
  const { wake, WORKFLOWS } = await clock(), calls = [];
  await wake('t', async (url, options) => { calls.push([url, options.method, options.body, options.headers.authorization]); return { status: 204 }; });
  assert.deepEqual(calls, WORKFLOWS.map(name => ['https://api.github.com/repos/JGrunander/blomkampen/actions/workflows/' + name + '/dispatches', 'POST', '{"ref":"main"}', 'Bearer t']));
  for (const name of WORKFLOWS) assert.match(fs.readFileSync(path.join(root, '.github/workflows', name), 'utf8'), /^ {2}workflow_dispatch:/m);
});

test('a failure is visible, never hides the other wake-up and never leaks the token', async () => {
  const { wake } = await clock(); let calls = 0;
  await assert.rejects(wake('hemlig', async url => { calls++; return { status: url.includes('intake') ? 403 : 204 }; }),
    error => /clue-draft-intake\.yml: HTTP 403/.test(error.message) && !error.message.includes('hemlig'));
  assert.equal(calls, 2);
  await assert.rejects(wake('', async () => assert.fail('no request without a token')), /missing/);
});

test('the clock runs every 15 minutes and its public address does nothing', async () => {
  const config = fs.readFileSync(path.join(root, 'tools/klocka/wrangler.jsonc'), 'utf8');
  assert.match(config, /"crons": \["\*\/15 \* \* \* \*"\]/); assert.match(config, /"workers_dev": false/);
  assert.equal((await (await clock()).default.fetch()).status, 404);
});
