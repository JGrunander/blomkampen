// Read-only independent source QA: node scripts/qa-fi-oral-draft-20261122.cjs
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const d=JSON.parse(fs.readFileSync(path.join(__dirname,'../src/content/soundPlay/fi-oral-draft-20261122.json'),'utf8'));
assert.equal(d.runtimeIntegrated,false); assert.equal(d.counts.newPlayableBaseTasks,0);
assert.equal(d.sentences.length,51); assert.equal(d.syllables.length,50);
const ids=new Set(), sentenceKeys=new Set(), syllableKeys=new Set();
for(const e of [...d.sentences,...d.syllables]) {assert.ok(!ids.has(e.id),e.id);ids.add(e.id);assert.equal(e.playable,false);assert.equal(e.nativeSpeechApproved,false);}
for(const e of d.sentences){const k=e.spokenText.toLocaleLowerCase('fi');assert.ok(!sentenceKeys.has(k),k);sentenceKeys.add(k);assert.equal(e.spokenUnits.join(' '),e.spokenText);assert.equal(e.spokenUnits.length,e.correctCount);assert.ok(e.correctCount>=2&&e.correctCount<=4);}
for(const e of d.syllables){assert.ok(!syllableKeys.has(e.word),e.word);syllableKeys.add(e.word);assert.equal(e.spokenSegments.join(''),e.word);assert.equal(e.spokenSegments.length,e.correctCount);assert.ok(e.correctCount>=2&&e.correctCount<=5);}
console.log('PASS 51 Finnish word-count draft records + 50 syllable draft records (structure only; not audio/activation)');
