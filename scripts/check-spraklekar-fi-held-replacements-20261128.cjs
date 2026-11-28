// Finnish direct-mode merge/dedup preflight. Executed against exact GitHub source blobs in V8 on 2026-11-28.
// This is an isolated source execution (known type annotations removed), not a full app/DOM/voice test.
// Pending approval is simulated only in memory. Do not treat results as bank acceptance or mandatory QA.
// Run from the repository root: node scripts/check-spraklekar-fi-held-replacements-20261128.cjs
const fs=require("node:fs"),crypto=require("node:crypto");
const pins={
  "src/content/finnishListeningExpansion20261112.ts": "e1aa5cb38285f2ff0d87bad5052fe638d75a099c",
  "src/content/finnishListeningFollowup20261112.ts": "6c4c13bccac6d052536dc19e6ce56fef112b184e",
  "src/content/finnishListeningNext20261112.ts": "aef9837d185c746aba6fdb445161179ac8fafe62",
  "src/content/finnishListeningMore20261112.ts": "1dd3948e61d35a71c33b349c48a039494a7f4e1b",
  "src/content/finnishListeningExtra20261112.ts": "d347363d84516bdd4a75f9e6553524b68a5bd4e5",
  "src/content/finnishListeningReview20261112.ts": "dd87733964fa90c10b24ea715d641095ca14dc58",
  "src/content/finnishListeningAudit20261112.ts": "8a6ff5c2e5376e2f6f2d5f56d5ad4ee3ea063c8b",
  "src/content/finnishListeningPath.json": "de50b11043115f7d19a807928024fcb7a6499dad",
  "src/content/finnishListeningPath.ts": "30b3f4e2a0cbb0a39442873173022457a2714765",
  "src/content/finnishOralChallenges.ts": "d562e07aadb6042d3248166375d3e72dc747218a",
  "src/content/soundPlayBankRegistry.ts": "261465aa6fedaee63878c75ee8f4517d602c933b",
  "src/content/playableSoundRounds.ts": "09f1da7278c4520d7c3380c0223babc6d8ecdb2c",
  "src/content/soundPlay/fi.json": "d78a45435c4bca3fc4c24d1349ba099d21f41a3d",
  "src/content/soundPartRemoval.ts": "028482807bd01f122ab19f34144687acc6fff774",
  "src/content/soundRoundQueue.ts": "33fd297e551bf7ba9549c168311287f38d3b6f2f",
  "src/content/soundPlay/pending-review/fi-sentence-registry-prep-20261126.json": "49fdeca422cc0c565797dc1930e7d79c46c1a730",
  "src/content/soundPlay/pending-review/fi-syllables-registry-prep-20261126.json": "2a8b903473e68979efb599c7e4e52d96caa1e185",
  "src/content/soundPlay/pending-review/fi-oddOnset-registry-prep-20261126.json": "4d9d520acfffb66d46bc362233159ca42e1c84b8",
  "src/content/soundPlay/pending-review/fi-removePart-registry-prep-20261126.json": "6d784d5e0c0bdc4a8b88c7dca6d17b0a9de2002a",
  "src/content/soundPlay/pending-review/fi-removePart-pr97-held-replacements-20261128.json": "60478339b5201539c9faf956b651663a6b0efebc"
};
function verify(read,pins) {
 const src=p=>read("src/content/"+p,pins["src/content/"+p]);
 const fail=()=>{throw Error("Out-of-scope dependency reached; full project QA required")};
 let checks=0;const assert=(v,m)=>{if(!v)throw Error(m);checks++};
 const array=(s,n)=>{let a=s.indexOf("=",s.indexOf("const "+n))+1;let b=s.indexOf(";",a);return JSON.parse(s.slice(a,b).trim().replace(/\s+as const$/,"").replace(/,\s*\]/g,"]"))};
 const names=["Expansion","Followup","Next","More","Extra","Review","Audit"].map(n=>"finnishListening"+n+"20261112.ts");
 const arrays={};for(const p of names){const s=src(p);for(const m of s.matchAll(/export const (\w+)[^=\n]*=/g))arrays[m[1]]=array(s,m[1]);}
 const source=JSON.parse(src("finnishListeningPath.json"));
 const fp=src("finnishListeningPath.ts");
 const modes=Function("return "+fp.match(/export const finnishModes=(\[[\s\S]*?\n\]) as const;/)[1])();
 const pictures={...JSON.parse(src("soundPlay/fi.json")),...source.extraPictures,...Function("return "+fp.match(/finnishPictureOverrides:[^=]+=(\{[^}]+\})/)[1])()};
 const tapCode=fp.slice(fp.indexOf("export function finnishTapRounds"),fp.indexOf("export function finnishQuantityRounds")).replace(/export function/g,"function").replace(/\):SoundPlayRound\[\]/g,")").replace(/:SoundPlayRound\[\]/g,"");
 const tap=Function("source",...Object.keys(arrays),tapCode+"\nreturn {finnishSentenceRounds,finnishTapRounds}")(source,...Object.values(arrays));
 const ch=src("finnishOralChallenges.ts");
 const chCode=ch.slice(ch.indexOf("const onsetRows"),ch.indexOf("export function finnishChallengeSpokenPrompt")).replace(/ as const/g,"").replace(/export /g,"").replace(/:SoundPlayRound\[\]/g,"").replace(/:SoundPlayRound(?==>)/g,"").replace(/:string/g,"");
 const challenge=Function(chCode+"\nreturn {finnishOddOnsetRounds,finnishRemovePartRounds}")();
 const partCode=src("soundPartRemoval.ts").replace("export function","function").replace(/\b(compound|removed|remaining): string/g,"$1").replace("): boolean",")");
 const part=Function(partCode+"\nreturn hasExactPartRemovalBoundary")();
 const q=src("soundRoundQueue.ts"),stageCode=q.slice(q.indexOf("export function soundRoundStage"),q.indexOf("/** Select a variant")).replace("export function","function").replace(": SoundPlayRound","");
 const stage=Function(stageCode+"\nreturn soundRoundStage")();
 const reg=src("soundPlayBankRegistry.ts").replace(/^import .*$/gm,"").replace(/export interface RegisteredSoundPlayRound \{[\s\S]*?\n\}/,"").replace(/^type ClipExists .*$/m,"").replace(/export function/g,"function").replace(/ as const/g,"").replace(/new Set<string>/g,"new Set").replace(/new Map<string, \{ label: string; mode: string \}>/g,"new Map").replace(/const result: RegisteredSoundPlayRound\[\]/g,"const result").replace(/let category: RegisteredSoundPlayRound\["category"\]/g,"let category").replace(/const metadata: NonNullable<SoundPlayRound\[3\]>/g,"const metadata").replace(/fail: \(reason: string\) => never/g,"fail").replace(/: value is (Record<string, unknown>|string\[\]|string)/g,"").replace(/: (Record<string, unknown>|RegisteredSoundPlayRound\[\]|ContentLanguage|SoundPlayRound|string\[\]|string|unknown|ClipExists|PracticeMode|never)(?=\s*[,\n)=;{])/g,"").replace(/fallbackStage\?/g,"fallbackStage").replace(/ as (unknown\[\]|PracticeMode)/g,"").replace(/\)!\.clip/g,").clip");
 const profile=l=>l==="fi"?{pictures,modes}:undefined;
 const api=Function("soundMemoryPosition","englishPictures","englishPictureContrastKey","localSoundPlay","objectSound","hasExactPartRemovalBoundary","soundPlayModesFor","soundPictureContrastKey","soundPlayPictures","isContentLanguage",reg+"\nreturn {readApprovedSoundPlayBanks,soundPlayBankRounds,soundPlayBankKey}")(fail,{},fail,profile,fail,part,l=>l==="fi"?modes:[],fail,{},l=>l==="fi");
 const bankPaths=Object.keys(pins).filter(p=>p.endsWith("registry-prep-20261126.json") || p === "src/content/soundPlay/pending-review/fi-removePart-pr97-held-replacements-20261128.json");
 const banks=Object.fromEntries(bankPaths.map(path=>[path,JSON.parse(read(path,pins[path]))]));
 for(const [path,b] of Object.entries(banks)){let rejected=false;try{api.readApprovedSoundPlayBanks({[path]:b},fail)}catch(e){rejected=String(e).includes("approved status")}assert(rejected,"Pending bank was not rejected: "+path);}
 const entries=api.readApprovedSoundPlayBanks(Object.fromEntries(Object.entries(banks).map(([path,b])=>[path,{...b,status:"approved"}])),fail);
 assert(entries.length===255,"Finnish bank count");
 const p=src("playableSoundRounds.ts");
 const flow=p.slice(p.indexOf("function existingSoundPlayRounds")).replace(/export function/g,"function").replace(/: ContentLanguage/g,"").replace(/: PracticeMode/g,"").replace(/categoryId\?: string/g,"categoryId").replace(/: SoundPlayRound\[\]/g,"").replace(/\s*as const/g,"").replace(/localSoundPlay\(language\)!/g,"localSoundPlay(language)");
 // The real merger calls shortSoundPrompt for every base row. For these four
 // modes its key ignores the fallback cue (tap count, odd onset, exact removal).
 // Assert that invariant rather than load unrelated speech dependencies.
 const irrelevantCue=(r,l)=>{if(l!=="fi"||api.soundPlayBankKey(r,"QA-a",stage(r))!==api.soundPlayBankKey(r,"QA-b",stage(r)))throw Error("Unexpected cue-dependent base key");return undefined;};
 const fn=Function("finnishTapRounds","finnishSentenceRounds","finnishOddOnsetRounds","finnishRemovePartRounds","localSoundPlay","approvedSoundPlayBankEntries","soundPlayBankRounds","soundPlayBankKey","shortSoundPrompt","soundRoundStage",flow+"\nreturn {existingSoundPlayRounds,playableSoundRounds}")(tap.finnishTapRounds,tap.finnishSentenceRounds,challenge.finnishOddOnsetRounds,challenge.finnishRemovePartRounds,profile,entries,api.soundPlayBankRounds,api.soundPlayBankKey,irrelevantCue,stage);
 const counts={};
 for(const mode of ["sentence","syllables","oddOnset","removePart"]){
   const old=fn.existingSoundPlayRounds("fi",mode), all=fn.playableSoundRounds("fi",mode), expected=api.soundPlayBankRounds(entries,"fi",mode);
   const oldKeys=new Set(old.map(r=>api.soundPlayBankKey(r,irrelevantCue(r,"fi"),stage(r))));
   const oldIds=new Set(old.map(r=>r[3]?.oralTaskId).filter(Boolean));
   const hits=expected.filter(r=>oldIds.has(r[3]?.oralTaskId)||oldKeys.has(api.soundPlayBankKey(r)));
   assert(hits.length===0,mode+" overlaps: "+JSON.stringify(hits.map(r=>r[3]?.oralTaskId)));
   assert(all.length===old.length+expected.length,mode+" net");
   for(let i=0;i<old.length;i++)assert(JSON.stringify(old[i])===JSON.stringify(all[i]),mode+" changed existing round "+i);
   for(let i=0;i<expected.length;i++)assert(JSON.stringify(expected[i])===JSON.stringify(all[old.length+i]),mode+" changed new round "+i);
   const newKeys=new Set(expected.map(r=>api.soundPlayBankKey(r)));
   assert(newKeys.size===expected.length,mode+" internal semantic collision");
   counts[mode]={base:old.length,baseSemanticKeys:oldKeys.size,pending:expected.length,merged:all.length,overlap:hits.length};
 }
 return {checks,registered:entries.length,counts};
}
function read(path,sha){const raw=fs.readFileSync(path);const actual=crypto.createHash("sha1").update("blob "+raw.length+"\0").update(raw).digest("hex");if(actual!==sha)throw Error("Source changed: "+path+" expected "+sha+" got "+actual);return raw.toString("utf8");}
console.log(JSON.stringify(verify(read,pins),null,2));
