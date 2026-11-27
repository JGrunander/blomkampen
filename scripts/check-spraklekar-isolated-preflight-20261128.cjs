// Optional dependency-free preflight on pinned Swedish/Finnish sources.
// The verify core was executed against all 20 exact GitHub blobs in V8 on 2026-11-28.
// Not full Vite/React/Chromium, linguistic/audio/image acceptance or mandatory CI.
// No file writes, no registration in Git; approval is simulated in memory only.
// Run from the repository root or a partial checkout containing these exact files.
// Run: node scripts/check-spraklekar-isolated-preflight-20261128.cjs
const fs=require("node:fs");
const crypto=require("node:crypto");
const bankPins=[
  [
    "docs/content-review/sound-play-pending/sv-sentence-registry-prep-20261126.json",
    "877cfde3c8278155412ae16fc0c8ff9f913c556e",
    500
  ],
  [
    "docs/content-review/sound-play-pending/sv-syllables-registry-prep-20261126.json",
    "be6b71dabcafd597a5a2308c70389c5ce662cad6",
    500
  ],
  [
    "docs/content-review/sound-play-pending/sv-memory-three-word-registry-prep-20261126.json",
    "7c91a76571e12308e4e368a6dd234a675d92bee9",
    150
  ],
  [
    "docs/content-review/sound-play-pending/sv-memory-two-word-registry-prep-20261126.json",
    "75393fe2fbd4cc66474b070e0206709bc82cbc44",
    100
  ],
  [
    "src/content/soundPlay/pending-review/sv-rhyme-registry-prep-20261126.json",
    "d564de968974e0e5798465e40fa10a6f7ba687c8",
    41
  ],
  [
    "src/content/soundPlay/pending-review/sv-ending-registry-prep-20261126.json",
    "1b84394badeeb655239f713e703c8e97cc9b5064",
    98
  ],
  [
    "src/content/soundPlay/pending-review/sv-oddOnset-registry-prep-20261126.json",
    "812f50efaf9fdf6d0c5c40191c36280242a7842b",
    97
  ],
  [
    "src/content/soundPlay/pending-review/fi-oddOnset-registry-prep-20261126.json",
    "4d9d520acfffb66d46bc362233159ca42e1c84b8",
    33
  ],
  [
    "src/content/soundPlay/pending-review/fi-removePart-registry-prep-20261126.json",
    "6d784d5e0c0bdc4a8b88c7dca6d17b0a9de2002a",
    42
  ],
  [
    "src/content/soundPlay/pending-review/fi-sentence-registry-prep-20261126.json",
    "49fdeca422cc0c565797dc1930e7d79c46c1a730",
    128
  ],
  [
    "src/content/soundPlay/pending-review/fi-syllables-registry-prep-20261126.json",
    "2a8b903473e68979efb599c7e4e52d96caa1e185",
    50
  ]
];
const deps=[
  [
    "src/content/soundPlayBankRegistry.ts",
    "f3e9b74442e6be16b53038a3432e271bb0268233"
  ],
  [
    "src/content/swedishSoundPlayWords.ts",
    "b31216361b01a14dbbacf4963c31972b38cca8d4"
  ],
  [
    "src/content/swedishListeningPictures.json",
    "36c58dd516930873d8c4eb14421baa011ed57b80"
  ],
  [
    "src/content/finnishListeningPath.ts",
    "30b3f4e2a0cbb0a39442873173022457a2714765"
  ],
  [
    "src/content/finnishListeningPath.json",
    "de50b11043115f7d19a807928024fcb7a6499dad"
  ],
  [
    "src/content/soundPlay/fi.json",
    "d78a45435c4bca3fc4c24d1349ba099d21f41a3d"
  ],
  [
    "src/content/swedishListeningPath.ts",
    "1133c9ab3f78d26c2ca15e8d7d7c29a603934cbe"
  ],
  [
    "src/content/soundMemoryPosition.ts",
    "f067041238aea7a1bb64fc048567a660dcf5f5d1"
  ],
  [
    "src/content/soundPartRemoval.ts",
    "028482807bd01f122ab19f34144687acc6fff774"
  ]
];
function verify(read,bankPins,deps){
 const root="src/content/",source=Object.fromEntries(deps.map(([path,sha])=>[path,read(path,sha)])),c=p=>source[root+p];
 const banks=Object.fromEntries(bankPins.map(([p,s,n])=>{const b=JSON.parse(read(p,s));if(b.tasks.length!==n)throw Error("Bank count "+p);return [p,b]}));
 const w=c("swedishSoundPlayWords.ts"), picRows=Function("return "+w.match(/export const soundPlayWords:[\s\S]*? = (\[[\s\S]*?\n\]);/)[1])();const soundPlayPictures=Object.fromEntries([...picRows.map(([a,b])=>[a,b]),...JSON.parse(c("swedishListeningPictures.json"))]);
 const soundPictureContrastKey=Function("soundPlayPictures",w.slice(w.indexOf("const related:"),w.indexOf("// Conservative groups")).replace(": Record<string,string>","").replace("export function","function").replace("(word: string): string","(word)")+"\nreturn soundPictureContrastKey")(soundPlayPictures);
 const fi=c("finnishListeningPath.ts"),fiMode=Function("return "+fi.match(/export const finnishModes=(\[[\s\S]*?\n\]) as const;/)[1])(),svMode=Function("return "+c("swedishListeningPath.ts").match(/export const swedishPracticeModes = (\[[\s\S]*?\n\]) as const;/)[1])();
 const fiPictures={...JSON.parse(c("soundPlay/fi.json")),...JSON.parse(c("finnishListeningPath.json")).extraPictures,...Function("return "+fi.match(/finnishPictureOverrides:[^=]+=(\{[^}]+\})/)[1])()};
 const soundMemoryPosition=Function(c("soundMemoryPosition.ts").replace("export function","function").replace(/length: number, position: number \| undefined\): "first" \| "middle" \| "last" \| undefined/,"length, position)")+"\nreturn soundMemoryPosition")();
 const hasExactPartRemovalBoundary=Function(c("soundPartRemoval.ts").replace("export function","function").replace(/\b(compound|removed|remaining): string/g,"$1").replace("): boolean",")")+"\nreturn hasExactPartRemovalBoundary")();
 // Only remove the known type annotations of the pinned source. No business logic replacement.
 const code=c("soundPlayBankRegistry.ts").replace(/^import .*$/gm,"").replace(/export interface RegisteredSoundPlayRound \{[\s\S]*?\n\}/,"").replace(/^type ClipExists .*$/m,"").replace(/export function/g,"function").replace(/ as const/g,"").replace(/new Set<string>/g,"new Set").replace(/new Map<string, \{ label: string; mode: string \}>/g,"new Map").replace(/const result: RegisteredSoundPlayRound\[\]/g,"const result").replace(/let category: RegisteredSoundPlayRound\["category"\]/g,"let category").replace(/const metadata: NonNullable<SoundPlayRound\[3\]>/g,"const metadata").replace(/fail: \(reason: string\) => never/g,"fail").replace(/: value is (Record<string, unknown>|string\[\]|string)/g,"").replace(/: (Record<string, unknown>|RegisteredSoundPlayRound\[\]|ContentLanguage|SoundPlayRound|string\[\]|string|unknown|ClipExists|PracticeMode|never)(?=\s*[,\n)=;{])/g,"").replace(/fallbackStage\?/g,"fallbackStage").replace(/ as (unknown\[\]|PracticeMode)/g,"").replace(/\)!\.clip/g,").clip");
 const fail=()=>{throw Error("Out-of-scope dependency reached; full Vite QA required")};
 const api=Function("soundMemoryPosition","englishPictures","englishPictureContrastKey","localSoundPlay","objectSound","hasExactPartRemovalBoundary","soundPlayModesFor","soundPictureContrastKey","soundPlayPictures","isContentLanguage",code+"\nreturn {readApprovedSoundPlayBanks,soundPlayBankRounds,soundPlayBankKey}")(soundMemoryPosition,{},fail,l=>l==="fi"?{pictures:fiPictures,modes:fiMode}:undefined,fail,hasExactPartRemovalBoundary,l=>l==="sv"?svMode:l==="fi"?fiMode:[],soundPictureContrastKey,soundPlayPictures,l=>["sv","fi"].includes(l));
 let checks=0;const assert=(v,msg)=>{if(!v)throw Error(msg);checks++};
 for(const [p,b] of Object.entries(banks)){let rejected=false;try{api.readApprovedSoundPlayBanks({[p]:b},()=>false)}catch(e){rejected=String(e).includes("approved status")}assert(rejected,"Pending bank rejected: "+p);}
 const entries=api.readApprovedSoundPlayBanks(Object.fromEntries(Object.entries(banks).map(([p,b])=>[p,{...b,status:"approved"}])),()=>false);
 const tasks=new Map(Object.values(banks).flatMap(b=>b.tasks).map(t=>[t.id,t]));assert(tasks.size===1739&&entries.length===1739,"Global unique count");
 const by={},routes={};for(const e of entries){const t=tasks.get(e.round[3].oralTaskId),k=e.language+"/"+e.mode;by[k]=(by[k]??0)+1;assert(t&&String(t.answer)===e.round[1],"Answer "+t?.id);if(t.answerUnits)assert(JSON.stringify(t.answerUnits)===JSON.stringify(e.round[3].answerUnits),"Answer boundaries "+t.id);if(t.options)assert(JSON.stringify(t.options)===JSON.stringify(e.round[2]),"Choices "+t.id);if(t.sequence)assert(t.sequence[t.position]===e.round[1]&&e.round[3].position===t.position,"Memory position "+t.id);if(t.answerExplanation)assert(e.round[3].answerExplanation===t.answerExplanation,"Explanation "+t.id);if(t.compoundWord)assert(e.round[3].compoundWord===t.compoundWord&&e.round[3].removedPart===t.removedPart,"Removal "+t.id);}
 const modes=["sentence","syllables","rhyme","ending","oddOnset","removePart","all","course","memory","first","middle","last"];
 for(const l of ["sv","fi","en"]){for(const mode of modes){const expected=entries.filter(e=>e.language===l&&(e.mode===mode||(["all","course"].includes(mode)&&e.mode!=="memory")||(e.mode==="memory"&&soundMemoryPosition(e.round[3].sequence.length,e.round[3].position)===mode))).map(e=>e.round[3].oralTaskId).sort();const actual=api.soundPlayBankRounds(entries,l,mode).map(r=>r[3].oralTaskId).sort();assert(JSON.stringify(actual)===JSON.stringify(expected),l+"/"+mode);routes[l+"/"+mode]=actual.length;}}
 // #391: two separately authored compatible pieces of one category; a shared category ID
 // is allowed with the same label/mode; conflicting labels are rejected.
 const countBank=Object.values(banks).find(b=>b.language==="sv"&&b.mode==="sentence");
 const parts=[{...countBank,status:"approved",id:"qa-only-a",category:{id:"qa-only",label:"Prov"},tasks:countBank.tasks.slice(0,250)},{...countBank,status:"approved",id:"qa-only-b",category:{id:"qa-only",label:"Prov"},tasks:countBank.tasks.slice(250)}];const split=api.readApprovedSoundPlayBanks({a:parts[0],b:parts[1]},()=>false);
 assert(split.length===500&&new Set(split.map(e=>e.category.id)).size===1,"Category co-load");
 let collision=false;try{api.readApprovedSoundPlayBanks({a:parts[0],b:{...parts[1],category:{id:"qa-only",label:"Annat"}}},()=>false)}catch(e){collision=String(e).includes("Conflicting category")}assert(collision,"Conflicting category rejected");
 assert(entries.every(e=>e.category===undefined),"Ordinary existing-mode banks must not introduce new menu buttons");
 return {checks,ids:tasks.size,by,routes,categoryProbe:split.length};
}
function read(path,sha){
  const raw=fs.readFileSync(path);
  const actual=crypto.createHash("sha1").update("blob "+raw.length+"\0").update(raw).digest("hex");
  if(actual!==sha)throw Error("Source changed: "+path+" expected "+sha+" got "+actual);
  return raw.toString("utf8");
}
console.log(JSON.stringify(verify(read,bankPins,deps),null,2));
