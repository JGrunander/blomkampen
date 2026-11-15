'use strict';
// Bornholmslek-only fast metadata check. Run: node scripts/check-sound-play-checkpoint.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {progressFor}=require('./build-progress.cjs');
const root=path.resolve(__dirname,'..');
const work=JSON.parse(fs.readFileSync(path.join(root,'docs/content-review/current-workstream.json'),'utf8'));
const rows=JSON.parse(fs.readFileSync(path.join(root,'docs/content-review/overview-runs.json'),'utf8'));
const state=work.soundPlayContinuation;
assert.ok(state && state.activeLocale && state.latestCheckpoint);
const sound=rows.filter(r=>r.workstream==='sound-play');
const latest=sound.filter(r=>r.id===state.latestCheckpoint);
assert.equal(latest.length,1,'Unique current sound-play checkpoint is required');
assert.equal(latest[0].language,state.activeLocale,'Active locale and latest sound-play row mismatch');
assert.equal(latest[0].complete,false,'No full acceptance without actual voice/browser/device verification');
for(const r of sound){
 assert.equal(r.newEntries,0,'Sound-play cannot change ordinary catalog totals: '+r.id);
 assert.equal(r.reviewedPairs,0,'Sound-play cannot claim ordinary clue reviews: '+r.id);
 assert.ok(Object.hasOwn(r,'baseTasks') && (r.baseTasks===null||Number.isInteger(r.baseTasks)),'baseTasks missing: '+r.id);
 assert.ok(Object.hasOwn(r,'variants') && (r.variants===null||Number.isInteger(r.variants)),'variants missing: '+r.id);
}
const view=progressFor(work,rows).soundPlay;
assert.equal(view.active,state.activeLocale);
assert.equal(view.checkpoint,state.latestCheckpoint);
console.log('Sound-play checkpoint OK:',state.activeLocale,state.latestCheckpoint,sound.length,'history rows');
