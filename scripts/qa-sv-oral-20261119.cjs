// Pure Node source QA for unactivated Swedish oral task drafts.
const assert=require("node:assert/strict");
const test=require("node:test");
const data=require("../src/content/soundPlay/sv-oral-20261119-111-draft.json");
const extra=require("../src/content/soundPlay/sv-oral-sentences-next40-20261119-draft.json");
const newSyllables=require("../src/content/soundPlay/sv-oral-syllables-next49-20261119-draft.json");
const rows=[...data.sentence,...extra.sentence,...data.syllables,...newSyllables.syllables];
test("explicit draft-only counts, no changes to the playable bank",()=>{
 assert.equal(data.status,"draft-not-integrated");
 assert.equal(data.sentence.length,60);assert.equal(extra.status,"draft-not-integrated");
 assert.equal(extra.sentence.length,40);assert.equal(data.syllables.length,51);
 assert.equal(newSyllables.status,"draft-not-integrated");assert.equal(newSyllables.syllables.length,49);
 assert.equal(new Set(rows.map(x=>x.id)).size,200);
 assert.equal(new Set(rows.map(x=>x.spokenText.normalize("NFC").toLocaleLowerCase("sv"))).size,200);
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

test("the additional 40 sentences reach 100 separate candidate phrases without padding",()=>{
 const distribution=new Map();
 for(const row of extra.sentence){
  distribution.set(row.correctCount,(distribution.get(row.correctCount)??0)+1);
  assert.equal(row.spokenText.split(/\s+/u).length,row.correctCount,row.id);
 }
 for(const n of [2,3,4,5])assert.equal(distribution.get(n),10,"additional count "+n);
 assert.equal(data.sentence.length+extra.sentence.length,100);
 assert.equal(rows.filter(row=>row.variant==="sentence").length,100);
});

test("49 additional candidate clap words reach 100 without duplicating any target",()=>{
 const distribution=new Map();
 for(const row of newSyllables.syllables){
  distribution.set(row.correctCount,(distribution.get(row.correctCount)??0)+1);
  assert.equal(row.spokenUnits.join(""),row.spokenText,row.id);
 }
 for(const [count,number] of [[2,20],[3,19],[4,10]])assert.equal(distribution.get(count),number,"additional syllable count "+count);
 assert.equal(rows.filter(row=>row.variant==="syllables").length,100);
});

test("new oral candidates do not duplicate the actual 132 sentence / 138 syllable source targets",()=>{
 const fs=require("node:fs");
 const path=require("node:path");
 const source=(file)=>fs.readFileSync(path.join(__dirname,"../src/content",file),"utf8");
 const core=source("swedishListeningPath.ts");
 const extension=source("swedishListeningExpansion20261112.ts");
 const extract=(text,name)=>{
  const block=text.split("export const "+name+":")[1]?.split("];")[0];
  assert.ok(block,"missing source bank "+name);
  const words=[...block.matchAll(/\[\s*"([^"]+)"\s*,\s*\d+(?:\s*,\s*"[^"]+")?\s*\]/gu)].map(match=>match[1]);
  assert.ok(words.length>0,"unreadable source bank "+name);
  return words;
 };
 const sentences=[...extract(core,"swedishSentenceCounts"),...extract(extension,"additionalSwedishSentences")];
 const syllables=[...extract(core,"swedishSyllableCounts"),...extract(extension,"additionalSwedishSyllables")];
 const knownSentences=new Set(sentences.map(s=>s.toLocaleLowerCase("sv")));
 const knownSyllables=new Set(syllables.map(s=>s.toLocaleLowerCase("sv")));
 for(const row of rows){
  const known=row.variant==="sentence"?knownSentences:knownSyllables;
  assert.equal(known.has(row.spokenText.toLocaleLowerCase("sv")),false,"active duplicate: "+row.id+" "+row.spokenText);
 }
});


test("Swedish school dining room uses natural spelling without an extra s",()=>{
 const row=newSyllables.syllables.find(x=>x.id==="soundplay.sv.syllables.candidate.092");
 assert.ok(row,"missing reviewed candidate 092");
 assert.equal(row.spokenText,"skolmatsalen");
 assert.deepEqual(row.spokenUnits,["skol","mat","sa","len"]);
 assert.equal(row.playable,false,"spoken boundary/TTS review is still pending");
});
