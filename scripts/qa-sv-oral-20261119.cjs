// Pure Node source QA for unactivated Swedish oral task drafts.
const assert=require("node:assert/strict");
const test=require("node:test");
const data=require("../src/content/soundPlay/sv-oral-20261119-111-draft.json");
const rows=[...data.sentence,...data.syllables];
test("explicit draft-only counts, no changes to the playable bank",()=>{
 assert.equal(data.status,"draft-not-integrated");
 assert.equal(data.sentence.length,60);assert.equal(data.syllables.length,51);
 assert.equal(new Set(rows.map(x=>x.id)).size,111);
 assert.equal(new Set(rows.map(x=>x.spokenText.normalize("NFC").toLocaleLowerCase("sv"))).size,111);
});
test("exact reversible authored oral boundaries and answer counts",()=>{
 for(const row of rows){
  const joiner=row.variant==="sentence"?" ":"";
  assert.equal(row.spokenUnits.length,row.correctCount,row.id);
  assert.equal(row.spokenUnits.join(joiner),row.spokenText,row.id);
  assert.ok(row.spokenUnits.every(s=>s.length>0&&s.trim()===s),row.id);
  assert.equal(row.language,"sv",row.id);
  assert.equal(row.playable,false,row.id);
  assert.equal(row.nativeSpeechApproved,false,row.id);
 }
});
test("different task lengths and no claimed new media",()=>{
 for(const mode of ["sentence","syllables"]){
  const matches=rows.filter(r=>r.variant===mode);
  for(const number of [2,3,4]) assert.ok(matches.some(r=>r.correctCount===number),mode+" count "+number);
 }
 for(const row of rows){assert.equal(row.newAudioClips,0);assert.equal(row.newPictureAssets,0);}
});
