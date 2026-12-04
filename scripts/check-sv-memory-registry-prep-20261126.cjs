// Run on a checkout combining #375 and this pending bank; no files are written.
const fs=require("node:fs"),crypto=require("node:crypto");
const deps={
  "src/content/soundPlay/sv-memory-next50-draft.json": "ee5c61e9bc1176381f1399e1b5f638bedb73cc79",
  "src/content/soundPlay/sv-memory-next50b-20261122-draft.json": "ce84d58cc6befcbd5a0a3de5926c55866122ce7a",
  "src/content/soundPlay/sv-memory-next50c-20261122-draft.json": "647f8c14ae0e5b65dcce1c6b4622c8c510d7fa23",
  "src/content/soundPlay/sv-memory-next50d-20261122-draft.json": "518be2172d96cb2738f0c44b29f24d12be7963b4",
  "src/content/soundPlay/sv-memory-next50e-20261122-draft.json": "534bb775c8eaf8f0ace08325bfa46ffe1e80b167",
  "src/content/swedishListeningPictures.json": "36c58dd516930873d8c4eb14421baa011ed57b80",
  "src/content/swedishSoundPlayWords.ts": "b31216361b01a14dbbacf4963c31972b38cca8d4",
  "src/content/playableSoundRounds.ts": "2048701d3f28926c0870d5ecfae46e7ef8eef18d",
  "src/content/soundPlayAdaptive.ts": "4d43dd60a60ad37f88a7a5199703f6faee5307aa",
  "src/content/soundPlayQuestionCopy.ts": "69fd0f9e1f0865df7a0e0d582a4468dd62b9bed5",
  "src/content/soundPlayBankRegistry.ts": "270b3be3abf1d2eb80938c13798571a55fbe8a71"
};
const paths=Object.keys(deps);
function audit(sources, paths) {
  const rows=paths.slice(0,5).flatMap(p=>JSON.parse(sources[p]).entries);
  const listening=JSON.parse(sources[paths[5]]);
  let code=sources[paths[6]];
  // Execute the pinned source with only TypeScript annotations removed.
  code=code.replace(/^import .*?;\s*/m,"").replace(/export type SoundPlayMode = [^\n]+\n/g,"").replace(/export type SoundPlayRound = [^\n]+\n/g,"").replace(/\bexport /g,"").replace(/ as const\b/g,"").replace(/: \[word: string, picture: string, parts\?: string\]\[\]/g,"").replace(/: Record<string,\s*string>/g,"").replace(/: SoundPlayRound\[\]/g,"").replace(/: SoundPlayRound(?=\s*=>)/g,"").replace(/: SoundPlayMode(?=\s*\{)/g,"").replace(/: string\[\]/g,"").replace(/: string(?=[,) {])/g,"").replace(/: number(?=[,) {])/g,"");
  const sw=Function("listeningPictures",code+"\nreturn {soundPlayRounds,soundPlayPictures,soundPlayRoundMode,soundPictureContrastKey,soundPlayText};")(listening);
  let gen=sources[paths[7]];
  gen=gen.slice(gen.indexOf("function orderVariants("),gen.indexOf("\nfunction buildMode(")).replace(/base: SoundPlayRound\[\]/,"base").replace(/language: ContentLanguage/,"language").replace(/position: number/,"position").replace(/pictures: Record<string, string>/,"pictures").replace(/: SoundPlayRound\[\]/g,"").replace(/position as 0 \| 1 \| 2/g,"position");
  const withAnswer=(others,answer,index)=>{const options=[...others];options.splice(index%3,0,answer);return options};
  const orderVariants=Function("soundPictureContrastKey","soundPlayText","withAnswer","extraCount",gen+"\nreturn orderVariants;")(sw.soundPictureContrastKey,sw.soundPlayText,withAnswer,1000);
  const existing=["first","middle","last"].flatMap((mode,pos)=>{
    const prior=sw.soundPlayRounds.filter(r=>sw.soundPlayRoundMode(r[0])===mode);
    return [...prior,...orderVariants(prior,"sv",pos,sw.soundPlayPictures)];
  });
  const seqkey=x=>JSON.stringify(x.map(w=>w.normalize("NFC").toLowerCase()).sort());
  const existingSet=new Set(existing.filter(r=>r[3]?.sequence).map(r=>seqkey(r[3].sequence)));
  let checks=0;
  const assert=(condition,reason)=>{checks++;if(!condition)throw Error(reason)};
  const seen=new Set(),ids=new Set(),tasks=[],blocked=[];
  assert(existing.length===5309,"unexpected legacy round count");
  assert(rows.length===250,"unexpected source size");
  assert(sources[paths[8]].includes("sequence.length!==3"),"short cue contract changed");
  assert(sources[paths[9]].includes('if (position === 1) return "middle"'),"position copy contract changed");
  assert(sources[paths[10]].includes("sequence.length !== 3"),"registry contract changed");
  for(const r of rows){
    assert(typeof r.id==="string"&&!ids.has(r.id), "duplicate ID "+r.id);
    assert(r.spokenSequence.length===2||r.spokenSequence.length===3,"invalid sequence length "+r.id);
    assert(new Set(r.spokenSequence).size===r.spokenSequence.length,"repeated sequence word "+r.id);
    assert(Number.isInteger(r.correctPosition)&&r.correctPosition>=0&&r.correctPosition<r.spokenSequence.length&&r.spokenSequence[r.correctPosition]===r.correctAnswer,"bad position "+r.id);
    assert(r.choices.length===3&&new Set(r.choices).size===3&&r.choices.includes(r.correctAnswer)&&r.spokenSequence.every(w=>r.choices.includes(w)),"bad choices "+r.id);
    assert(r.choices.every(w=>!!sw.soundPlayPictures[w]),"missing picture "+r.id);
    assert(new Set(r.choices.map(sw.soundPictureContrastKey)).size===3,"ambiguous picture "+r.id);
    assert(r.pictureChoices.length===3&&r.pictureChoices.every(p=>r.choices.includes(p.word)&&p.picture.replace(/\uFE0F/g,"")===sw.soundPlayPictures[p.word].replace(/\uFE0F/g,"")),"picture mismatch "+r.id);
    assert(!seen.has(seqkey(r.spokenSequence))&&!existingSet.has(seqkey(r.spokenSequence)),"reused word set "+r.id);
    ids.add(r.id);seen.add(seqkey(r.spokenSequence));
    if(r.spokenSequence.length===2){blocked.push(r.id);continue}
    tasks.push({id:r.id,spokenPrompt:r.spokenSequence.join(" … "),answer:r.correctAnswer,options:r.choices,sequence:r.spokenSequence,position:r.correctPosition});
  }
  assert(tasks.length===150&&blocked.length===100,"unexpected split");
  return {bank:{schemaVersion:1,status:"pending-review",id:"sv-memory-three-word-source-20261118-22",language:"sv",mode:"memory",tasks},blocked,checks,existing:existing.length,existingDistinctSets:existingSet.size};
}
function negativeTests(audit, sources, paths) {
  const mutate=[
    b=>b.entries[0].spokenSequence[1]=b.entries[0].spokenSequence[0],
    b=>b.entries[0].correctPosition=2,
    b=>b.entries[0].choices[0]="saknad-bild",
    b=>b.entries[0].pictureChoices[0].picture="fel",
    b=>b.entries[1].id=b.entries[0].id
  ];
  for(const change of mutate){
    const b=JSON.parse(sources[paths[0]]);change(b);let rejected=false;
    try{audit({...sources,[paths[0]]:JSON.stringify(b)},paths)}catch{rejected=true}
    if(!rejected)throw Error("negative test accepted");
  }
  return mutate.length;
}
const sources={};for(const [p,expected] of Object.entries(deps)){const bytes=fs.readFileSync(p);const actual=crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");if(actual!==expected)throw Error("Dependency changed: "+p+"; re-inventory");sources[p]=bytes.toString("utf8")}
const a=audit(sources,paths);if(JSON.stringify(a.bank)!==JSON.stringify(JSON.parse(fs.readFileSync("docs/content-review/sound-play-pending/sv-memory-three-word-registry-prep-20261126.json","utf8"))))throw Error("pending bank differs");console.log(JSON.stringify({checks:a.checks,negative:negativeTests(audit,sources,paths),existing:a.existing,existingDistinctSets:a.existingDistinctSets,pending:a.bank.tasks.length,blocked:a.blocked},null,2));
