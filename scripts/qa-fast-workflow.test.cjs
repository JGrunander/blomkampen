'use strict';
// The faster QA must keep every guarantee of the slower one.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const workflow = fs.readFileSync(path.join(__dirname, '../.github/workflows/blomkampen-qa.yml'), 'utf8');
function job(name) {
  const start = workflow.indexOf(`\n  ${name}:\n`);
  assert(start > 0, 'Missing job ' + name);
  const rest = workflow.slice(start + 1);
  const end = rest.slice(3).search(/\n  [a-z][a-z-]*:\n/);
  return end < 0 ? rest : rest.slice(0, end + 3);
}

test('candidate and exact base both run every part', () => {
  const parts = job('unit-tests');
  assert.match(parts, /side: \[candidate, base\]/);
  assert.match(parts, /'\[1\]' \|\| '\[1,2\]'/);
  assert.match(parts, /test "\$\(git rev-parse HEAD\)" = "\$CANDIDATE"/);
  assert.match(parts, /test "\$\(git -C regression-base rev-parse HEAD\)" = "\$BASE"/);
  assert.match(parts, /--shard="\$PART\/\$QA_UNIT_PARTS"/);
  assert.doesNotMatch(parts, /continue-on-error/);
  const counts = [...workflow.matchAll(/QA_UNIT_PARTS: (.*)/g)].map(match => match[1]);
  assert.equal(counts.length, 2);
  assert.equal(counts[0], counts[1]);
});

test('the comparison fails, and is never skipped, when a part is missing', () => {
  const full = job('full-regression');
  assert.match(full, /needs: \[risk-classification, unit-tests\]/);
  assert.match(full, /if: \$\{\{ !cancelled\(\) \}\}/);
  assert.match(full, /test "\$PARTS_RESULT" = success/);
  assert.equal(full.match(/node scripts\/qa-merge-unit-reports\.cjs /g).length, 2);
  assert.match(full, /qa-risk-level\.cjs --compare/);
  for (const name of ['Validate candidate content (P1)', 'Check out exact PR base for regression comparison',
    'Run identical unit tests on base', 'Compare complete regression reports and classify P1–P4',
    'Upload prioritized follow-up queue']) assert(full.includes('- name: ' + name + '\n'), name);
});

test('the base browser run is skipped only for the complete scope with a clean candidate', () => {
  const shard = job('full-browser-shard');
  assert.match(shard, /if \[ "\$QA_SCOPE" = full \] && node scripts\/qa-browser-priority\.cjs --clean /);
  assert.equal(shard.match(/clean=true/g).length, 1);
  assert.equal(shard.match(/if \[ "\$CLEAN" = true \]; then echo 'Not needed/g).length, 4);
  assert.equal(shard.match(/CLEAN: \$\{\{ steps\.candidate-browser\.outputs\.clean \}\}/g).length, 4);
});

test('only outdated pull request runs are cancelled', () => {
  assert.match(workflow, /cancel-in-progress: \$\{\{ github\.event_name == 'pull_request' \}\}/);
  assert.match(workflow, /format\('pr-\{0\}', github\.event\.pull_request\.number\) \|\| github\.run_id/);
});
