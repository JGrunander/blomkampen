// Isolated source-execution preflight. Does not approve or activate banks.
const {execFileSync}=require("node:child_process"),crypto=require("node:crypto");
const spec={
  "swedishSoundPlayWords.ts": {
    "path": "src/content/swedishSoundPlayWords.ts",
    "ref": "97a89bfc12d661962269ff4307f43eaae33c17fc",
    "sha": "b31216361b01a14dbbacf4963c31972b38cca8d4"
  },
  "swedishListeningPictures.json": {
    "path": "src/content/swedishListeningPictures.json",
    "ref": "97a89bfc12d661962269ff4307f43eaae33c17fc",
    "sha": "36c58dd516930873d8c4eb14421baa011ed57b80"
  },
  "swedishOralChallenges.ts": {
    "path": "src/content/swedishOralChallenges.ts",
    "ref": "97a89bfc12d661962269ff4307f43eaae33c17fc",
    "sha": "323434956f4e4ab1f104ad99b56f79daf7915276"
  },
  "swedishListeningPath.ts": {
    "path": "src/content/swedishListeningPath.ts",
    "ref": "97a89bfc12d661962269ff4307f43eaae33c17fc",
    "sha": "1133c9ab3f78d26c2ca15e8d7d7c29a603934cbe"
  },
  "soundPlayBankRegistry.ts": {
    "path": "src/content/soundPlayBankRegistry.ts",
    "ref": "97a89bfc12d661962269ff4307f43eaae33c17fc",
    "sha": "261465aa6fedaee63878c75ee8f4517d602c933b"
  },
  "soundPartRemoval.ts": {
    "path": "src/content/soundPartRemoval.ts",
    "ref": "97a89bfc12d661962269ff4307f43eaae33c17fc",
    "sha": "028482807bd01f122ab19f34144687acc6fff774"
  },
  "soundRoundQueue.ts": {
    "path": "src/content/soundRoundQueue.ts",
    "ref": "97a89bfc12d661962269ff4307f43eaae33c17fc",
    "sha": "33fd297e551bf7ba9549c168311287f38d3b6f2f"
  },
  "swedishPictureOverrides.ts": {
    "path": "src/content/swedishPictureOverrides.ts",
    "ref": "97a89bfc12d661962269ff4307f43eaae33c17fc",
    "sha": "9ecd0a554ec33de84a43affef971b7ed09b767b9"
  },
  "bankA": {
    "path": "src/content/soundPlay/pending-review/sv-removePart-registry-prep-20261128.json",
    "ref": "97a89bfc12d661962269ff4307f43eaae33c17fc",
    "sha": "e4dff1f5d8408f0795c2e5f0f50af0d188ff77e7"
  },
  "bankB": {
    "path": "src/content/soundPlay/pending-review/sv-removePart-pr53-supplement-20261128.json",
    "ref": "97a89bfc12d661962269ff4307f43eaae33c17fc",
    "sha": "fc4718e4c0438d37d4b061f54618bc845a3daea6"
  }
};
function read(k){const p=spec[k];if(!p)throw Error("Unknown input "+k);const b=execFileSync("git",["show",p.ref+":"+p.path],{maxBuffer:20*1024*1024});const sha=crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");if(sha!==p.sha)throw Error("Unexpected blob "+k);return b.toString("utf8");}
function verify(read){const fail=()=>{throw Error("Unexpected dependency")};const src=k=>read(k);
const stripW=src("swedishSoundPlayWords.ts").replace(/^import .*$/gm,"").replace(/^export type .*$/gm,"").replace(/export /g,"").replace(/ as const/g,"").replace(/: \[word: string, picture: string, parts\?: string\]\[\]/g,"").replace(/: Record<string,\s*string>/g,"").replace(/: SoundPlayRound\[\]/g,"").replace(/: SoundPlayRound(?=\s*=>)/g,"").replace(/: string\[\]/g,"").replace(/: (string|number|SoundPlayMode)(?=\s*[,)=\{])/g,"");
 const w=Function("listeningPictures",stripW+"\nreturn {soundPlayPictures,soundPlayRounds,soundPlayRoundMode,soundPlayText,soundPictureContrastKey}")(JSON.parse(src("swedishListeningPictures.json")));
 
const part=Function(src("soundPartRemoval.ts").replace("export function","function").replace(/\b(compound|removed|remaining): string/g,"$1").replace("): boolean",")")+"\nreturn hasExactPartRemovalBoundary")();
const modeList=Function("return "+src("swedishListeningPath.ts").match(/export const swedishPracticeModes = (\[[\s\S]*?\n\]) as const;/)[1])();
const reg=src("soundPlayBankRegistry.ts").replace(/^import .*$/gm,"").replace(/export interface RegisteredSoundPlayRound \{[\s\S]*?\n\}/,"").replace(/^type ClipExists .*$/m,"").replace(/export function/g,"function").replace(/ as const/g,"").replace(/new Set<string>/g,"new Set").replace(/new Map<string, \{ label: string; mode: string \}>/g,"new Map").replace(/const result: RegisteredSoundPlayRound\[\]/g,"const result").replace(/let category: RegisteredSoundPlayRound\["category"\]/g,"let category").replace(/const metadata: NonNullable<SoundPlayRound\[3\]>/g,"const metadata").replace(/fail: \(reason: string\) => never/g,"fail").replace(/: value is (Record<string, unknown>|string\[\]|string)/g,"").replace(/: (Record<string, unknown>|RegisteredSoundPlayRound\[\]|ContentLanguage|SoundPlayRound|string\[\]|string|unknown|ClipExists|PracticeMode|never)(?=\s*[,\n)=;{])/g,"").replace(/fallbackStage\?/g,"fallbackStage").replace(/ as (unknown\[\]|PracticeMode)/g,"").replace(/\)!\.clip/g,").clip");
 const api=Function("soundMemoryPosition","englishPictures","englishPictureContrastKey","localSoundPlay","objectSound","hasExactPartRemovalBoundary","soundPlayModesFor","soundPictureContrastKey","soundPlayPictures","isContentLanguage",reg+"\nreturn {readApprovedSoundPlayBanks,soundPlayBankRounds,soundPlayBankKey}")(fail,{},fail,fail,fail,part,l=>l==="sv"?modeList:[],w.soundPictureContrastKey,w.soundPlayPictures,l=>l==="sv");
 
const baseCode=src("swedishOralChallenges.ts").replace(/^import .*$/gm,"").replace(/ as const/g,"").replace(/export /g,"").replace(/:SoundPlayRound\[\]/g,"").replace(/:SoundPlayRound(?=[,)=>])/g,"").replace(/:string(?:\|undefined)?/g,"").replace(/new Set<string>/g,"new Set");
const runtime=Function("hasExactPartRemovalBoundary","soundPlayPictures",baseCode+"\nreturn {swedishRemovePartRounds,swedishChallengeSpokenPrompt}")(part,w.soundPlayPictures);

let checks=0; const assert=(ok,m)=>{if(!ok)throw Error(m);checks++};
const originals=[JSON.parse(src("bankA")),JSON.parse(src("bankB"))], tasks=originals.flatMap(b=>b.tasks);
const byId=new Map(tasks.map(t=>[t.id,t]));
assert(tasks.length===193&&byId.size===193,"bank size or duplicate ID");
assert(originals.every(b=>b.status==="pending-review"&&b.language==="sv"&&b.mode==="removePart"),"bank status");
const proposals=[
 ["sv-remove-part-033","glassbil","glass","Familje- is a bound compound form; glass + bil provides two familiar independent words."],
 ["sv-remove-part-next51d-20261122-008","seriebok","serie","Matbok is less natural for young children; seriebok is a more concrete book type, distinct from the existing recipe book."]
].map(([id,compoundWord,removedPart,reason])=>{const t=byId.get(id);assert(!!t,"missing original");return {id,original:t,replacement:{...t,compoundWord,removedPart,answerExplanation:compoundWord[0].toLocaleUpperCase("sv")+compoundWord.slice(1)+" utan "+removedPart+" blir "+t.answer+"."},reason,status:"pending-review"}});
const replacementById=new Map(proposals.map(p=>[p.id,p.replacement]));
const overlay=originals.map(b=>({...b,tasks:b.tasks.map(t=>replacementById.get(t.id)||t)}));
const baseWords=new Set(runtime.swedishRemovePartRounds.map(t=>t[3].compoundWord)),oldWords=new Set(tasks.map(t=>t.compoundWord));
for(const p of proposals){assert(!oldWords.has(p.replacement.compoundWord)&&!baseWords.has(p.replacement.compoundWord),"compound collision");assert(p.replacement.answer===p.original.answer&&JSON.stringify(p.replacement.options)===JSON.stringify(p.original.options),"changed answer/choices");assert(part(p.replacement.compoundWord,p.replacement.removedPart,p.replacement.answer),"bad boundary");}
const allWords=overlay.flatMap(b=>b.tasks.map(t=>t.compoundWord));
assert(new Set(allWords).size===193&&allWords.every(x=>!baseWords.has(x)),"compound uniqueness");
let denied=0;for(const b of originals){try{api.readApprovedSoundPlayBanks({probe:b},fail)}catch(e){if(String(e).includes("approved status"))denied++;}}
assert(denied===2,"pending was accepted");
const toEntries=bs=>api.readApprovedSoundPlayBanks(Object.fromEntries(bs.map(b=>[b.id,{...b,status:"approved"}])),fail);
const entriesBefore=toEntries(originals), entriesAfter=toEntries(overlay);
assert(entriesBefore.length===193&&entriesAfter.length===193,"register size");
const base=runtime.swedishRemovePartRounds, sourceRows=entriesAfter.map(e=>e.round);
const beforeById=new Map(entriesBefore.map(e=>[e.round[3].oralTaskId,e.round]));
for(const row of sourceRows){
 const id=row[3].oralTaskId,t=replacementById.get(id)||byId.get(id),old=beforeById.get(id);
 assert(!!t&&!!old,"ID changed");
 assert(row[1]===old[1]&&row[1]===t.answer&&JSON.stringify(row[2])===JSON.stringify(t.options),"facit");
 assert(runtime.swedishChallengeSpokenPrompt(row)==="Hör ordet "+t.compoundWord+". Ta bort "+t.removedPart+". Vilket ord är kvar?","cue");
 assert(new Set(row[2].map(w.soundPictureContrastKey)).size===3&&row[2].every(k=>w.soundPlayPictures[k]),"picture keys");
 if(!replacementById.has(id))assert(JSON.stringify(row)===JSON.stringify(old),"unselected payload changed");
}
for(const mode of ["all","course","removePart"])assert(api.soundPlayBankRounds(entriesAfter,"sv",mode).length===193,"routing");
for(const mode of ["memory","rhyme","ending"])assert(api.soundPlayBankRounds(entriesAfter,"sv",mode).length===0,"unexpected mode");
assert(api.soundPlayBankRounds(entriesAfter,"fi","removePart").length===0,"language leak");
const keys=new Set(base.map(r=>api.soundPlayBankKey(r)));
assert(sourceRows.every(r=>!keys.has(api.soundPlayBankKey(r))),"base duplicate");
const all=[...base,...sourceRows], byRoundId=new Map(all.map(r=>[r[3].oralTaskId,r]));
assert(all.length===211&&byRoundId.size===211,"combined count");
const code=src("soundRoundQueue.ts").replace(/^import .*$/gm,"").replace(/export /g,"").replace(/<T>/g,"").replace(/new Map<string, SoundPlayRound\[\]>/g,"new Map").replace(/ as SoundPlayRound/g,"").replace(/: readonly (?:T|SoundPlayRound)\[\]/g,"").replace(/: \(\) => number/g,"").replace(/: string \| null/g,"").replace(/: SoundPlayRound\[\]/g,"").replace(/: (?:SoundPlayRound|string)(?=[,)\n])/g,"").replace(/\]!/g,"]").replace(/\.taps!/g,".taps");
const queue=Function(code+"\nreturn {createSoundPlayDeck,soundRoundIdentity}")();
function seeded(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
let roundsTested=0;const positions=[0,0,0],seenPositions=new Map();
for(const mode of ["removePart","all","course"]){for(let seed=1;seed<=32;seed++){
 const rand=seeded(seed);let last=null;
 for(let cycle=0;cycle<2;cycle++){
  const deck=queue.createSoundPlayDeck(all,mode,rand,last);
  assert(deck.length===211&&new Set(deck.map(r=>r[3].oralTaskId)).size===211,"deck lost ID");
  if(last)assert(queue.soundRoundIdentity(deck[0])!==last,"boundary repeated");
  for(const row of deck){const o=byRoundId.get(row[3].oralTaskId);
   assert(row[1]===o[1]&&JSON.stringify(row[3])===JSON.stringify(o[3]),"shuffled answer/metadata");
   assert(row[2].length===3&&new Set(row[2]).size===3&&row[2].every(x=>o[2].includes(x)),"changed distractors");
   const p=row[2].indexOf(row[1]);assert(p>=0,"missing answer");positions[p]++;roundsTested++;
   const set=seenPositions.get(row[3].oralTaskId)||new Set();set.add(p);seenPositions.set(row[3].oralTaskId,set);
  }
  last=queue.soundRoundIdentity(deck[deck.length-1]);
 }
}}
assert([...seenPositions.values()].every(s=>s.size===3),"an ID never reached all three positions");
const atlas=new Map(JSON.parse(src("swedishListeningPictures.json")).map(([k,v],i)=>[k,{v,i}]));
const overrides=Function(src("swedishPictureOverrides.ts").replace(/export /g,"").replace(/: Readonly<Record<string,string>>/g,"")+"\nreturn swedishPictureOverrides")();
const risks={"skog":"Single tree may be called gran/träd rather than skog.","flaska":"Baby-bottle motif may prompt nappflaska.","vatten":"Single droplet may prompt droppe.","lampa":"Light bulb may be called glödlampa.","snö":"Cloud-and-snow motif may prompt moln/snöfall.","skål":"Bowl may include a spoon.","kaka":"Cookie can be called småkaka/kex.","tårta":"Birthday cake can be called födelsedagstårta.","boll":"Football motif can be called fotboll.","hatt":"Top hat can be called cylinderhatt.","sko":"Sneaker can be called gympasko.","skola":"School building can be called hus or skolhus.","båt":"Sailboat can be called segelbåt."};
const pictureReview=Object.entries(risks).map(([word,reason])=>({word,reason,kind:overrides[word]?"override":atlas.has(word)?"atlas":"emoji-fallback",asset:overrides[word]||w.soundPlayPictures[word],answerIds:tasks.filter(t=>t.answer===word).map(t=>t.id),distractorIds:tasks.filter(t=>t.options.includes(word)&&t.answer!==word).map(t=>t.id),status:"actual-picture-and-child-label-review-open"}));
assert(pictureReview.every(p=>p.asset&&p.answerIds.length+p.distractorIds.length>0),"unused risk");
return {checks,roundsTested,positions,originalCount:tasks.length,baseCount:base.length,combinedCount:all.length,proposals,pictureReview,originalBankIds:originals.map(b=>b.id),scope:"Real Swedish source functions and simulated bank registration; all/course queue tested on removal-only subset. No live approval or full React/Vite/voice/device check."};
}

const result=verify(read);console.log(JSON.stringify({checks:result.checks,roundsTested:result.roundsTested,positions:result.positions,originalCount:result.originalCount,combinedCount:result.combinedCount},null,2));
