import { readFileSync, writeFileSync } from 'node:fs';

// Temporary test files only: pending-review source remains untouched.
const modes = ['sentence', 'syllables'];
const banks = modes.map(mode => {
  const src = JSON.parse(readFileSync('docs/content-review/sound-play-pending/sv-'+mode+'-registry-prep-20261126.json','utf8'));
  if (src.status !== 'pending-review' || src.mode !== mode || src.language !== 'sv' || src.tasks.length !== 500) throw new Error('Unexpected fixture source: '+mode);
  return { ...src, status:'approved', tasks: src.tasks.slice(0,10) };
});
for (const bank of banks) writeFileSync('src/content/soundPlay/approved-banks/qa-only-'+bank.mode+'.json', JSON.stringify(bank), {flag:'wx'});
