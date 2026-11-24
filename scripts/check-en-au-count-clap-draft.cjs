/* Source-only QA for en-AU Bornholmslek draft. Run with node scripts/check-en-au-count-clap-draft.cjs.
 * Passing does NOT certify speech, child comprehension, TTS, runtime integration or public release.
 */
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const data = JSON.parse(readFileSync('src/content/soundPlay/en-au-count-clap-draft-20261123.json', 'utf8'));
assert.equal(data.locale, 'en-AU');
assert.equal(data.status, 'source-draft-not-playable');
assert.equal(data.activationAllowed, false);
assert.equal(data.newActiveBaseTasks, 0);
assert.equal(data.sentenceCount.length, 46);
assert.equal(data.clapSyllables.length, 12);
const seenIds=new Set(), sentenceKeys=new Set(), clapKeys=new Set(), oralDistribution={3:0,4:0,5:0,6:0}, clapDistribution={2:0,3:0};
for(const t of data.sentenceCount){
  assert(!seenIds.has(t.id),t.id);seenIds.add(t.id);
  assert.equal(t.sourceOnly,true);assert.equal(t.playable,false);
  assert(!sentenceKeys.has(t.sentence.toLowerCase()),t.id);sentenceKeys.add(t.sentence.toLowerCase());
  assert.equal(t.spokenWords.join(' ')+'.',t.sentence);
  assert.equal(t.oralWordCount,t.spokenWords.length);
  assert(t.spokenWords.every(w=>/^[A-Za-z]+$/.test(w)));
  oralDistribution[t.oralWordCount]++;
}
for(const t of data.clapSyllables){
  assert(!seenIds.has(t.id),t.id);seenIds.add(t.id);
  assert.equal(t.sourceOnly,true);assert.equal(t.playable,false);
  assert(!clapKeys.has(t.word),t.id);clapKeys.add(t.word);
  assert.equal(t.spokenSyllables.join(''),t.word);
  assert.equal(t.clapCount,t.spokenSyllables.length);
  assert(t.spokenSyllables.every(w=>/^[a-z]+$/.test(w)));
  clapDistribution[t.clapCount]++;
}
assert.deepEqual(oralDistribution,{"3":8,"4":18,"5":15,"6":5});
assert.deepEqual(clapDistribution,{"2":12,"3":0});
assert.equal(seenIds.size,58);
assert.equal(data.acceptance.actualTTSListened,false);
assert.equal(data.acceptance.browserPlayed,false);
assert.equal(data.acceptance.physicalIPadPlayed,false);
console.log('PASS source-only en-AU drafts: 46 sentences + 12 clap words; NOT playable');
