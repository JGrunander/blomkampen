const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');

const workflow = readFileSync(resolve(__dirname, '../.github/workflows/blomkampen-qa.yml'), 'utf8');

// Read only event-level paths; do not misread job steps or YAML comments.
function pathsFor(event) {
  const lines = workflow.split(/\r?\n/u);
  const eventLine = lines.findIndex(line => line === `  ${event}:`);
  assert.ok(eventLine >= 0, `Missing ${event} event`);
  const output = [];
  let insidePaths = false;
  for (const line of lines.slice(eventLine + 1)) {
    if (/^  [a-zA-Z_-]+:/u.test(line)) break;
    if (line === '    paths:') { insidePaths = true; continue; }
    if (!insidePaths) continue;
    const match = /^      - ['"]([^'"]+)['"]\s*$/u.exec(line);
    if (match) output.push(match[1]);
    else if (line.trim()) insidePaths = false;
  }
  assert.ok(output.length > 0, `${event} is missing a paths list`);
  assert.equal(new Set(output).size, output.length, `${event} has duplicate paths`);
  return output;
}

test('ordinary-game changes run the same QA on pushes and PRs', () => {
  const push = pathsFor('push');
  const pullRequest = pathsFor('pull_request');
  assert.deepEqual(pullRequest, push,
    'Pull requests must be checked on exactly the same file paths as main pushes');
});

test('QA covers gameplay, content, static assets and build configuration', () => {
  const paths = new Set(pathsFor('pull_request'));
  for (const required of [
    'src/**', 'content/**', 'scripts/**', 'e2e/**', 'public/**',
    'package.json', 'package-lock.json', 'index.html', 'vite.config.ts',
    'playwright.config.ts', 'tailwind.config.ts', 'postcss.config.js',
    'tsconfig*.json',
    'docs/content-review/overview-runs.json',
    'docs/content-review/current-workstream.json',
    '.github/workflows/blomkampen-qa.yml',
  ]) {
    assert.ok(paths.has(required), `QA does not cover ${required}`);
  }
});

test('progress checks stay before dependency installation', () => {
  const progress = workflow.indexOf('run: node scripts/check-progress-history.cjs');
  const install = workflow.indexOf('run: npm ci');
  assert.ok(progress > 0 && install > progress,
    'History validation must happen before npm installation');
  assert.match(workflow, /run: npm test/u);
  assert.match(workflow, /run: npm run build/u);
  assert.match(workflow, /run: npm run test:e2e/u);
});
