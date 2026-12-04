// Validate saved reporting metadata before content compilation or dependency work.
// This uses the same strict checks as the generated progress page; no counters
// are defaulted, inferred, or silently discarded.
const fs = require('node:fs');
const path = require('node:path');
const { progressFor } = require('./build-progress.cjs');

function checkProgressHistory(root = path.resolve(__dirname, '..')) {
  const history = JSON.parse(fs.readFileSync(path.join(root, 'docs/content-review/overview-runs.json'), 'utf8'));
  const work = JSON.parse(fs.readFileSync(path.join(root, 'docs/content-review/current-workstream.json'), 'utf8'));
  progressFor(work, history);
  return { historyRows: history.length, soundRows: history.filter(row => row.workstream === 'sound-play').length };
}
if (require.main === module) {
  try {
    const result = checkProgressHistory(process.argv[2]);
    console.log(`Progress history OK: ${result.historyRows} rows, ${result.soundRows} sound-play rows.`);
  } catch (error) {
    console.error('Progress history failed before content build:\n' + error.message);
    process.exitCode = 1;
  }
}
module.exports = { checkProgressHistory };
