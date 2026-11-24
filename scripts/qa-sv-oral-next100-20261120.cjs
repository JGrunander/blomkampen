// Source-only Node regression for the additional unactivated Swedish oral drafts.
// Does not certify phonology, TTS, playback, accessibility or device acceptance.
const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname,"..");
const readJson = p => JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const readText = p => fs.readFileSync(path.join(root,p),"utf8");
const prefix = "src/content/soundPlay/";
const first = readJson(prefix+"sv-oral-20261119-111-draft.json");
const nextSentences = readJson(prefix+"sv-oral-sentences-next40-20261119-draft.json");
const nextSyllables = readJson(prefix+"sv-oral-syllables-next49-20261119-draft.json");
const extra = readJson(prefix+"sv-oral-next100-20261120-draft.json");
const all = [
  ...first.sentence, ...nextSentences.sentence, ...extra.sentence,
  ...first.syllables, ...nextSyllables.syllables, ...extra.syllables
];
const normalized = s => s.normalize("NFC").toLocaleLowerCase("sv");
const sourceRows = (src,name) => {
  const block = src.split("export const "+name+":")[1]?.split("];")[0];
  assert.ok(block,"missing source array "+name);
  return [...block.matchAll(/\[\s*"([^"]+)"\s*,\s*\d+(?:\s*,\s*"[^"]+")?\s*\]/gu)].map(m=>m[1]);
};
test("bank totals: 150 independent sentence and 150 independent clap source drafts",()=>{
  assert.equal(first.sentence.length+nextSentences.sentence.length,100);
  assert.equal(first.syllables.length+nextSyllables.syllables.length,100);
  assert.equal(extra.sentence.length,50);
  assert.equal(extra.syllables.length,50);
  assert.equal(all.length,300);
  assert.equal(new Set(all.map(x=>x.id)).size,300);
  assert.equal(new Set(all.map(x=>normalized(x.variant+":"+x.spokenText))).size,300);
  for(const bank of [first,nextSentences,nextSyllables,extra])
    assert.equal(bank.status,"draft-not-integrated");
});
test("every source has reversible explicit boundaries, correct count and an intact release gate",()=>{
  for(const row of all){
    const joiner = row.variant==="sentence"?" ":"";
    assert.equal(row.language,"sv",row.id);
    assert.equal(row.spokenUnits.length,row.correctCount,row.id);
    assert.equal(row.spokenUnits.join(joiner),row.spokenText,row.id);
    assert.ok(row.spokenUnits.every(x=>x.length>0&&x.trim()===x),row.id);
    assert.equal(row.playable,false,row.id);
    assert.equal(row.nativeSpeechApproved,false,row.id);
    assert.equal(row.newAudioClips,0,row.id);
    assert.equal(row.newPictureAssets,0,row.id);
    if(row.variant==="sentence") assert.equal(row.spokenText.split(/\s+/u).length,row.correctCount,row.id);
  }
});
test("newest source includes deliberate 2-6 word and 2-5 clap progression",()=>{
  const distribution = rows=>Object.fromEntries([...new Set(rows.map(x=>x.correctCount))]
    .sort((a,b)=>a-b).map(n=>[n,rows.filter(x=>x.correctCount===n).length]));
  assert.deepEqual(distribution(extra.sentence),{2:10,3:10,4:10,5:10,6:10});
  assert.deepEqual(distribution(extra.syllables),{2:20,3:15,4:10,5:5});
  for(const type of ["sentence","syllables"])
    assert.deepEqual(
      [...all.filter(x=>x.variant===type).map(x=>Number(x.id.split(".").at(-1)))].sort((a,b)=>a-b),
      Array.from({length:150},(_,i)=>i+1)
    );
});
test("new Swedish oral candidates do not duplicate 132 / 138 active source prompts",()=>{
  const core=readText("src/content/swedishListeningPath.ts");
  const ext=readText("src/content/swedishListeningExpansion20261112.ts");
  const current = {
    sentence: new Set([...sourceRows(core,"swedishSentenceCounts"),...sourceRows(ext,"additionalSwedishSentences")].map(normalized)),
    syllables:new Set([...sourceRows(core,"swedishSyllableCounts"),...sourceRows(ext,"additionalSwedishSyllables")].map(normalized))
  };
  assert.equal(current.sentence.size,132);
  assert.equal(current.syllables.size,138);
  for(const row of all) assert.equal(current[row.variant].has(normalized(row.spokenText)),false,row.id);
});
