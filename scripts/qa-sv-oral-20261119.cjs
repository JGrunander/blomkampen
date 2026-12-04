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


test("main Swedish visual facit has explicit reversible clap parts and safe word counts",()=>{
 // This is a SOURCE/ORTHOGRAPHY gate, not an actual sv-SE voice acceptance.
 const fs=require("node:fs");
 const path=require("node:path");
 const get=(name)=>fs.readFileSync(path.join(__dirname,"../src/content",name),"utf8");
 const core=get("swedishListeningPath.ts");
 const more=get("swedishListeningExpansion20261112.ts");
 const boundaries=get("soundTapSegments.ts");
 const tuples=(src,name)=>{
  const block=src.split("export const "+name+":")[1]?.split("];")[0];
  assert.ok(block,"missing or unreadable active bank: "+name);
  const entries=[...block.matchAll(/\[\s*"([^"]+)"\s*,\s*(\d+)(?:\s*,\s*"([^"]+)")?\s*\]/gu)]
   .map(m=>({text:m[1],count:Number(m[2]),split:m[3]}));
  assert.ok(entries.length>0,"empty source bank: "+name);
  return entries;
 };
 const oldSyllables=tuples(core,"swedishSyllableCounts");
 const moreSyllables=tuples(more,"additionalSwedishSyllables");
 const oldSentences=tuples(core,"swedishSentenceCounts");
 const moreSentences=tuples(more,"additionalSwedishSentences");
 const splitBlock=boundaries.match(/const originalSvSplits\s*=\s*\[([\s\S]*?)\]\s*as const/u)?.[1];
 assert.ok(splitBlock,"missing source-ordered original clap divisions");
 const oldSplits=[...splitBlock.matchAll(/"([^"]+)"/gu)].map(m=>m[1].split("|"));
 assert.equal(oldSplits.length,oldSyllables.length,"every old clap word must have authored parts");
 for(const [index,row] of oldSyllables.entries()){
  assert.equal(oldSplits[index].length,row.count,"incorrect original clap count: "+row.text);
  assert.equal(oldSplits[index].join(""),row.text,"incorrect original clap text: "+row.text);
 }
 for(const row of moreSyllables){
  assert.ok(row.split,"missing authored source split: "+row.text);
  const parts=row.split.split("|");
  assert.equal(parts.length,row.count,"incorrect additional clap count: "+row.text);
  assert.equal(parts.join(""),row.text,"incorrect additional clap text: "+row.text);
 }
 for(const row of [...oldSentences,...moreSentences]){
  const writtenUnits=row.text.trim().split(/\s+/u);
  assert.equal(writtenUnits.length,row.count,"written word count mismatch: "+row.text);
 }
 const unique=(items)=>new Set(items.map(x=>x.text.normalize("NFC").toLocaleLowerCase("sv"))).size;
 assert.equal(unique([...oldSentences,...moreSentences]),oldSentences.length+moreSentences.length,
  "main contains duplicate Swedish spoken-phrase targets");
 assert.equal(unique([...oldSyllables,...moreSyllables]),oldSyllables.length+moreSyllables.length,
  "main contains duplicate Swedish clap targets");
});


test("double-consonant inflections use proposed spoken clap cuts, not word-morpheme cuts",()=>{
 // Editorial proposal only: human sv-SE TTS/native speech review remains open.
 for(const [word,expected] of [
  ["mössorna",["mös","sor","na"]],
  ["pussarna",["pus","sar","na"]],
 ]){
  const row=data.syllables.find(item=>item.spokenText===word);
  assert.ok(row,"missing "+word);
  assert.deepEqual(row.spokenUnits,expected,word);
  assert.equal(row.correctCount,3,word);
  assert.equal(row.playable,false,word);
  assert.equal(row.nativeSpeechApproved,false,word);
 }
});
