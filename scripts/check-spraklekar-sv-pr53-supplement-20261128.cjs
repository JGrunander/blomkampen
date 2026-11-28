// Isolated source-execution preflight; not full project QA. No files are activated.
// Fetch the pinned draft refs before running. Run from repository root.
const {execFileSync}=require("node:child_process"),crypto=require("node:crypto");
const spec={
  "swedishSoundPlayWords.ts": {
    "path": "src/content/swedishSoundPlayWords.ts",
    "ref": "21795c610930ffd4baa7f65d3114cb4f774ee1f6",
    "sha": "b31216361b01a14dbbacf4963c31972b38cca8d4"
  },
  "swedishListeningPictures.json": {
    "path": "src/content/swedishListeningPictures.json",
    "ref": "21795c610930ffd4baa7f65d3114cb4f774ee1f6",
    "sha": "36c58dd516930873d8c4eb14421baa011ed57b80"
  },
  "swedishOralChallenges.ts": {
    "path": "src/content/swedishOralChallenges.ts",
    "ref": "21795c610930ffd4baa7f65d3114cb4f774ee1f6",
    "sha": "323434956f4e4ab1f104ad99b56f79daf7915276"
  },
  "swedishListeningPath.ts": {
    "path": "src/content/swedishListeningPath.ts",
    "ref": "21795c610930ffd4baa7f65d3114cb4f774ee1f6",
    "sha": "1133c9ab3f78d26c2ca15e8d7d7c29a603934cbe"
  },
  "soundPlayBankRegistry.ts": {
    "path": "src/content/soundPlayBankRegistry.ts",
    "ref": "21795c610930ffd4baa7f65d3114cb4f774ee1f6",
    "sha": "f3e9b74442e6be16b53038a3432e271bb0268233"
  },
  "soundPartRemoval.ts": {
    "path": "src/content/soundPartRemoval.ts",
    "ref": "21795c610930ffd4baa7f65d3114cb4f774ee1f6",
    "sha": "028482807bd01f122ab19f34144687acc6fff774"
  },
  "playableSoundRounds.ts": {
    "path": "src/content/playableSoundRounds.ts",
    "ref": "21795c610930ffd4baa7f65d3114cb4f774ee1f6",
    "sha": "09f1da7278c4520d7c3380c0223babc6d8ecdb2c"
  },
  "exp56": {
    "path": "src/content/swedishOralExpansion20261117.ts",
    "ref": "c83857cae0ff1aead2955fc8452ce6bfff38c231",
    "sha": "bdb362c02dc74489e58608278d985a4737680509"
  },
  "second56": {
    "path": "src/content/swedishRemovePartSecond50.ts",
    "ref": "c83857cae0ff1aead2955fc8452ce6bfff38c231",
    "sha": "0881628910688ebd0968a5a62ee9ca6aecb31c16"
  },
  "exp53": {
    "path": "src/content/swedishOralExpansion20261117b.ts",
    "ref": "bb2ac10f06571a6fb01016d439cd15e49a34b0e7",
    "sha": "310f533d2f0b65dcc75982eec5238829a1b28572"
  },
  "third94": {
    "path": "src/content/soundPlay/sv-remove-part-next50c-20261122-draft.json",
    "ref": "c15c0a2dff470826e0a48e54b5868409b4f5a439",
    "sha": "b8a36e4db490887c96e42fa833bcd7f584557634"
  },
  "fourth94": {
    "path": "src/content/soundPlay/sv-remove-part-next51d-20261122-1757-extra-draft.json",
    "ref": "c15c0a2dff470826e0a48e54b5868409b4f5a439",
    "sha": "b0169892a47861be48cda26b1244d2dd05f251a8"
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
 
const array=(s,n)=>JSON.parse(s.match(new RegExp("const "+n+"\\s*=\\s*(\\[[\\s\\S]*?\\])\\s*as const;"))[1]);
const baseRows=array(src("swedishOralChallenges.ts"),"removalRows");
const cap=s=>s[0].toLocaleUpperCase("sv")+s.slice(1);
const mk=(r,id)=>({id,compoundWord:r[0],removedPart:r[1],answer:r[2],options:[r[2],r[3],r[4]],answerExplanation:cap(r[0])+" utan "+r[1]+" blir "+r[2]+"."});
const base=baseRows.map((r,i)=>mk(r,"sv-remove-part-"+String(i+1).padStart(3,"0")));
const oldA=array(src("exp56"),"swedishPartRemovalExpansion"),oldB=array(src("second56"),"swedishRemovePartSecond50");
const orig56=[...oldA,...oldB].map((r,i)=>({source:i<oldA.length?"#56 first expansion":"#56 second expansion",task:mk(r,"sv-remove-part-"+String(i+1+base.length).padStart(3,"0"))}));
const source94=["third94","fourth94"].flatMap(k=>JSON.parse(src(k)).entries.map(r=>({source:k,task:{id:r.id,compoundWord:r.compoundWord,removedPart:r.removedPart,answer:r.correctAnswer,options:r.choices,answerExplanation:r.answerExplanation},record:r})));
const direction=t=>JSON.stringify([t.compoundWord,t.removedPart,t.answer].map(s=>s.normalize("NFC").toLowerCase()));
const bank=tasks=>({schemaVersion:1,status:"pending-review",id:"sv-removePart-registry-prep-20261128",language:"sv",mode:"removePart",tasks});
const approved=tasks=>({...bank(tasks),status:"approved"});
let checks=0;const assert=(v,m)=>{if(!v)throw Error(m);checks++};
const seenDirection=new Set(base.map(direction)),seenCompound=new Set(base.map(t=>t.compoundWord)),seenId=new Set(base.map(t=>t.id));
const selected=[],variants=[],duplicates=[],rejected=[],pictureChanges=[],provenance=[];
for(const {source,task:t,record} of [...orig56,...source94]){
  if(record){for(const pc of record.pictureChoices){if(w.soundPlayPictures[pc.word]!==pc.picture)pictureChanges.push({id:t.id,word:pc.word,sourcePicture:pc.picture,currentPicture:w.soundPlayPictures[pc.word]??null});}}
  let row;try{row=api.readApprovedSoundPlayBanks({probe:approved([t])},fail)[0].round;}catch(e){rejected.push({source,task:t,error:String(e)});continue;}
  assert(row[1]===t.answer&&JSON.stringify(row[2])===JSON.stringify(t.options),"answer changed "+t.id);
  assert(row[3].compoundWord===t.compoundWord&&row[3].removedPart===t.removedPart,"metadata "+t.id);
  if(seenDirection.has(direction(t))){duplicates.push({source,task:t});continue;}
  if(seenCompound.has(t.compoundWord)){variants.push({source,task:t});seenDirection.add(direction(t));continue;}
  assert(!seenId.has(t.id),"duplicate new id");
  seenId.add(t.id);seenCompound.add(t.compoundWord);seenDirection.add(direction(t));selected.push(t);provenance.push({id:t.id,source});
}

const oldCount=selected.length;
const wanted=["vattenskål","hundkoja","snöflinga","stolben","båtmotor","bokhylla","skosnöre"];
const slug={"vattenskål":"vattenskal","hundkoja":"hundkoja","snöflinga":"snoflinga","stolben":"stolben","båtmotor":"batmotor","bokhylla":"bokhylla","skosnöre":"skosnore"};
const extraRows=array(src("exp53"),"extraRemovalRows").map((r,i)=>mk(r,"sv-remove-part-"+String(i+1+base.length).padStart(3,"0")));
const supplemental=[],supProvenance=[],held=[];
for(const original of extraRows){
 if(original.compoundWord==="dörrklocka"){held.push({task:original,reason:"The current clock picture may represent a timepiece rather than a bell; keep pending for image/meaning review."});continue;}
 if(!wanted.includes(original.compoundWord))continue;
 if(seenCompound.has(original.compoundWord)){held.push({task:original,reason:"Alternative removal direction; not a new independent compound."});continue;}
 const t={...original,id:"sv-remove-part-pr53-"+slug[original.compoundWord]};
 assert(!seenId.has(t.id)&&!seenDirection.has(direction(t)),"supplement collision");
 const row=api.readApprovedSoundPlayBanks({probe:approved([t])},fail)[0].round;
 assert(row[1]===t.answer&&JSON.stringify(row[2])===JSON.stringify(t.options),"supplement answers");
 assert(row[3].compoundWord===t.compoundWord&&row[3].removedPart===t.removedPart,"supplement metadata");
 assert(part(t.compoundWord,t.removedPart,t.answer),"supplement boundary");
 assert(new Set(t.options.map(w.soundPictureContrastKey)).size===3&&t.options.every(v=>w.soundPlayPictures[v]),"supplement picture keys");
 supplemental.push(t);supProvenance.push({id:t.id,originalId:original.id,compoundWord:t.compoundWord,pictures:t.options.map(v=>({word:v,picture:w.soundPlayPictures[v]}))});
 seenId.add(t.id);seenCompound.add(t.compoundWord);seenDirection.add(direction(t));selected.push(t);provenance.push({id:t.id,source:"#53 selective"});
}
assert(supplemental.length===7&&held.length===2,"supplement count");
const supplementalBank={...bank(supplemental),id:"sv-removePart-pr53-supplement-20261128"};
let supplementPendingRejected=false;try{api.readApprovedSoundPlayBanks({supplemental:supplementalBank},fail)}catch(e){supplementPendingRejected=String(e).includes("approved status")};assert(supplementPendingRejected,"supplement pending accepted");

let pendingRejected=false;try{api.readApprovedSoundPlayBanks({probe:bank(selected)},fail)}catch(e){pendingRejected=String(e).includes("approved status")};assert(pendingRejected,"pending accepted");
const entries=api.readApprovedSoundPlayBanks({probe:approved(selected.slice(0,oldCount)),supplemental:{...supplementalBank,status:'approved'}},fail);
assert(entries.length===selected.length,"registered count");
const baseCode=src("swedishOralChallenges.ts").replace(/^import .*$/gm,"").replace(/ as const/g,"").replace(/export /g,"").replace(/:SoundPlayRound\[\]/g,"").replace(/:SoundPlayRound(?=[,)=>])/g,"").replace(/:string(?:\|undefined)?/g,"").replace(/new Set<string>/g,"new Set");
const runtime=Function("hasExactPartRemovalBoundary","soundPlayPictures",baseCode+"\nreturn {swedishRemovePartRounds,swedishChallengeSpokenPrompt}")(part,w.soundPlayPictures);
const p=src("playableSoundRounds.ts");
const flow=p.slice(p.indexOf("function existingSoundPlayRounds")).replace(/export function/g,"function").replace(/: ContentLanguage/g,"").replace(/: PracticeMode/g,"").replace(/categoryId\?: string/g,"categoryId").replace(/: SoundPlayRound\[\]/g,"").replace(/\s*as const/g,"").replace(/localSoundPlay\(language\)!/g,"localSoundPlay(language)");
const cue=(r)=>{assert(api.soundPlayBankKey(r,"a","removePart")===api.soundPlayBankKey(r,"b","removePart"),"cue-dependent key");return undefined};
const mkFlow=es=>Function("swedishRemovePartRounds","approvedSoundPlayBankEntries","soundPlayBankRounds","soundPlayBankKey","shortSoundPrompt","soundRoundStage",flow+"\nreturn {existingSoundPlayRounds,playableSoundRounds}")(runtime.swedishRemovePartRounds,es,api.soundPlayBankRounds,api.soundPlayBankKey,cue,r=>r[3]?.stage);
const fn=mkFlow(entries),before=fn.existingSoundPlayRounds("sv","removePart"),after=fn.playableSoundRounds("sv","removePart");
assert(before.length===base.length,"base mismatch");
assert(after.length===before.length+selected.length,"net mismatch");
for(let i=0;i<before.length;i++)assert(JSON.stringify(before[i])===JSON.stringify(after[i]),"old row changed");
for(let i=0;i<selected.length;i++){const r=after[i+before.length],t=selected[i];assert(r[3].oralTaskId===t.id,"ID changed");assert(runtime.swedishChallengeSpokenPrompt(r)==="Hör ordet "+t.compoundWord+". Ta bort "+t.removedPart+". Vilket ord är kvar?","spoken prompt mismatch");assert(r[1]===t.answer,"answer mismatch");}
for(const mode of ["all","course","removePart"])assert(api.soundPlayBankRounds(entries,"sv",mode).length===selected.length,"routing "+mode);
for(const mode of ["memory","rhyme","ending"])assert(api.soundPlayBankRounds(entries,"sv",mode).length===0,"unexpected mode "+mode);
assert(api.soundPlayBankRounds(entries,"fi","removePart").length===0,"language leak");
const keys=new Set(before.map(r=>api.soundPlayBankKey(r)));
assert(entries.every(e=>!keys.has(api.soundPlayBankKey(e.round))),"base duplicate");
const dup={...entries[0],round:before[0]};assert(mkFlow([dup,...entries]).playableSoundRounds("sv","removePart").length===after.length,"existing duplicate not ignored");
const src53=array(src("exp53"),"extraRemovalRows").map((r,i)=>mk(r,"sv-remove-part-"+String(i+1+base.length).padStart(3,"0")));
const comparison53=src53.map(t=>({task:t,directionAlreadyCovered:seenDirection.has(direction(t)),compoundAlreadyCovered:seenCompound.has(t.compoundWord),idCollision:seenId.has(t.id)}));
return {bank:bank(selected.slice(0,oldCount)),supplementalBank,supProvenance,held,report:{checks,before:before.length,after:after.length,selected:selected.length,source56:orig56.length,source94:source94.length,duplicates,variants,rejected,pictureChanges,provenance,comparison53,baseDistinctCompounds:new Set(base.map(t=>t.compoundWord)).size}};}
const r=verify(read),fs=require("node:fs");
const previous=JSON.parse(fs.readFileSync("src/content/soundPlay/pending-review/sv-removePart-registry-prep-20261128.json","utf8"));
const added=JSON.parse(fs.readFileSync("src/content/soundPlay/pending-review/sv-removePart-pr53-supplement-20261128.json","utf8"));
if(JSON.stringify(previous)!==JSON.stringify(r.bank)||JSON.stringify(added)!==JSON.stringify(r.supplementalBank))throw Error("Pending bank differs from sources");
console.log(JSON.stringify({checks:r.report.checks,before:r.report.before,after:r.report.after,supplement:r.supProvenance,held:r.held},null,2));
