// Source-only audit. Does not prove phonetic correctness, audio or gameplay.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const candidates=JSON.parse(fs.readFileSync(path.join(root,'src/content/soundPlay/sv-phoneme-50-candidates-20261118.json'),'utf8'));
const source=fs.readFileSync(path.join(root,'src/content/swedishListeningPath.ts'),'utf8');
const pictureSource=fs.readFileSync(path.join(root,'src/content/swedishSoundPlayWords.ts'),'utf8');
const extras=JSON.parse(fs.readFileSync(path.join(root,'src/content/swedishListeningPictures.json'),'utf8'));
const pictures=new Map(extras);
for(const m of pictureSource.matchAll(/\\[\\s*"([^"]+)"\\s*,\\s*"([^"]+)"(?:\\s*,\\s*"[^"]*")?\\s*\\]/g))pictures.set(m[1],m[2]);
const p=source.split('  phonemes: [')[1]?.split('\\n  ],\\n  compounds:')[0];
assert.ok(p,'Missing active phoneme bank');
const old=[...p.matchAll(/\\["Vilket ord bildar ljuden\\?",\\s*"([^"]+)"/g)].map(m=>m[1]);
assert.equal(old.length,14);
assert.equal(candidates.tasks.length,36);
let checks=2;const used=new Set(old),ids=new Set();
for(const r of candidates.tasks){
 assert.ok(!ids.has(r.id));ids.add(r.id);checks++;
 assert.ok(!used.has(r.targetWord));used.add(r.targetWord);checks++;
 assert.ok(r.phonemeSequenceIPA.length>=2);checks++;
 assert.equal(r.distractors.length,2);checks++;
 const names=[r.targetWord,...r.distractors];
 assert.equal(new Set(names).size,3);checks++;
 const icons=names.map(w=>pictures.get(w));
 assert.ok(icons.every(Boolean));checks++;
 assert.equal(new Set(icons).size,3);checks++;
 assert.equal(r.recordingClip,null);checks++;
 assert.equal(r.recordingVerified,false);checks++;
 assert.equal(r.editableSourceOnly,true);checks++;
}
assert.equal(used.size,50);checks++;
console.log(JSON.stringify({assertions:checks,sourceCandidates:candidates.tasks.length,existingRecordedTargets:old.length,playingAdded:0,pendingRecordings:36}));
