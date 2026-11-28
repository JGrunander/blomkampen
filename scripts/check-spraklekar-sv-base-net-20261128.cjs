// Swedish direct-mode merge/dedup preflight. Executed against exact GitHub source blobs in V8 on 2026-11-28.
// This is an isolated source execution (known type annotations removed), not a full app/DOM/voice test.
// Pending approval is simulated only in memory. Do not treat results as bank acceptance or mandatory QA.
// Run from the repository root: node scripts/check-spraklekar-sv-base-net-20261128.cjs
const fs=require("node:fs"),crypto=require("node:crypto");
const pins={
  "src/content/swedishSoundPlayWords.ts": "b31216361b01a14dbbacf4963c31972b38cca8d4",
  "src/content/swedishListeningPictures.json": "36c58dd516930873d8c4eb14421baa011ed57b80",
  "src/content/soundPlay/variantWords.json": "05ab881bc9a0002b475793b65515c74070e59d4b",
  "src/content/playableSoundRounds.ts": "09f1da7278c4520d7c3380c0223babc6d8ecdb2c",
  "src/content/soundPlayBankRegistry.ts": "f3e9b74442e6be16b53038a3432e271bb0268233",
  "src/content/swedishListeningPath.ts": "1133c9ab3f78d26c2ca15e8d7d7c29a603934cbe",
  "src/content/swedishFinalSounds.ts": "6e5ffb6a72135ae7fa02539e0bff258060fa8dd5",
  "src/content/swedishOralChallenges.ts": "323434956f4e4ab1f104ad99b56f79daf7915276",
  "src/content/swedishListeningExpansion20261112.ts": "e745db130d84b8896dd065c7cda7e129377913d8",
  "src/content/soundPlayAdaptive.ts": "d81a11fda61192a180ca97248cc2c0a9a3d4e3ed",
  "src/content/soundRoundQueue.ts": "33fd297e551bf7ba9549c168311287f38d3b6f2f",
  "src/content/soundMemoryPosition.ts": "f067041238aea7a1bb64fc048567a660dcf5f5d1",
  "src/content/soundPlay/pending-review/sv-rhyme-registry-prep-20261126.json": "d564de968974e0e5798465e40fa10a6f7ba687c8",
  "src/content/soundPlay/pending-review/sv-ending-registry-prep-20261126.json": "1b84394badeeb655239f713e703c8e97cc9b5064",
  "src/content/soundPlay/pending-review/sv-oddOnset-registry-prep-20261126.json": "812f50efaf9fdf6d0c5c40191c36280242a7842b",
  "docs/content-review/sound-play-pending/sv-sentence-registry-prep-20261126.json": "877cfde3c8278155412ae16fc0c8ff9f913c556e",
  "docs/content-review/sound-play-pending/sv-syllables-registry-prep-20261126.json": "be6b71dabcafd597a5a2308c70389c5ce662cad6",
  "docs/content-review/sound-play-pending/sv-memory-two-word-registry-prep-20261126.json": "75393fe2fbd4cc66474b070e0206709bc82cbc44",
  "docs/content-review/sound-play-pending/sv-memory-three-word-registry-prep-20261126.json": "7c91a76571e12308e4e368a6dd234a675d92bee9"
};
function verify(read,pins) {
 const src=p=>read("src/content/"+p,pins["src/content/"+p]);
 const check=(cond,msg)=>{if(!cond)throw Error(msg);};
 const fail=()=>{throw Error("Out-of-scope dependency reached; full project QA required")};
 const stripW=src("swedishSoundPlayWords.ts").replace(/^import .*$/gm,"").replace(/^export type .*$/gm,"").replace(/export /g,"").replace(/ as const/g,"").replace(/: \[word: string, picture: string, parts\?: string\]\[\]/g,"").replace(/: Record<string,\s*string>/g,"").replace(/: SoundPlayRound\[\]/g,"").replace(/: SoundPlayRound(?=\s*=>)/g,"").replace(/: string\[\]/g,"").replace(/: (string|number|SoundPlayMode)(?=\s*[,)=\{])/g,"");
 const w=Function("listeningPictures",stripW+"\nreturn {soundPlayPictures,soundPlayRounds,soundPlayRoundMode,soundPlayText,soundPictureContrastKey}")(JSON.parse(src("swedishListeningPictures.json")));
 const p=src("playableSoundRounds.ts");
 const buildCode=p.slice(p.indexOf("const modes"),p.indexOf("function existingSoundPlayRounds")).replace(/^type .*$/gm,"").replace(/ as const/g,"").replace(/mode: PracticeMode\): mode is Mode/g,"mode)").replace(/: SoundPlayRound\[\]/g,"").replace(/: SoundPlayRound/g,"").replace(/: ContentLanguage/g,"").replace(/: Record<string, string>/g,"").replace(/: "rhyme" \| "onset" \| "blend"/g,"").replace(/: Mode/g,"").replace(/: string\[\]/g,"").replace(/: (string|number)/g,"").replace(/ as 0 \| 1 \| 2/g,"").replace(/\.map<SoundPlayRound>/g,".map");
 const build=Function(...Object.keys(w),"contrastWords",buildCode+"\nreturn {buildMode,isCoreSoundMode}")(...Object.values(w),JSON.parse(src("soundPlay/variantWords.json")));
 const s=src("swedishListeningPath.ts"), f=src("swedishFinalSounds.ts").replace(/export /g,"").replace(/:Record<string,string>/g,"").replace(/:string/g,"");
 const finalSound=Function(f+"\nreturn swedishFinalSound")();
 const expansion=src("swedishListeningExpansion20261112.ts");
 const array=(code,name)=>{const a=code.indexOf("=",code.indexOf("const "+name))+1,b=code.indexOf(";",a);return JSON.parse(code.slice(a,b).trim().replace(/\s+as const$/,"").replace(/,\s*\]/g,"]"))};
 const extras={additionalSwedishSentences:array(expansion,"additionalSwedishSentences"),additionalSwedishSyllables:array(expansion,"additionalSwedishSyllables")};
 const listeningCode=s.slice(s.indexOf("const examples:"),s.indexOf("export const swedishSentenceCounts")).replace(/: Record<GuidedMode, Example\[\]>/g,"").replace(/: Record<string, string>/g,"")+s.slice(s.indexOf("export const swedishSentenceCounts")).replace(/export /g,"").replace(/: readonly \[string, number\]\[\]/g,"").replace(/: "sentence" \| "syllables"/g,"").replace(/: SoundPlayRound\[\]/g,"").replace(/: GuidedMode/g,"").replace(/: string/g,"");
 const listen=Function("swedishFinalSound","soundPlayPictures","objectSoundRounds",...Object.keys(extras),listeningCode+"\nreturn {tapRounds,guidedRounds}")(finalSound,w.soundPlayPictures,fail,...Object.values(extras));
 const ch=src("swedishOralChallenges.ts");
 const oddCode=ch.slice(ch.indexOf("const oddRows"),ch.indexOf("export const swedishRemovePartRounds")).replace(/ as const/g,"").replace(/export /g,"").replace(/:SoundPlayRound\[\]/g,"").replace(/:SoundPlayRound(?==>)/g,"").replace(/:string/g,"");
 const odd=Function(oddCode+"\nreturn swedishOddOnsetRounds")();
 const posCode=src("soundMemoryPosition.ts").replace("export function","function").replace(/length: number, position: number \| undefined\): "first" \| "middle" \| "last" \| undefined/,"length, position)");
 const position=Function(posCode+"\nreturn soundMemoryPosition")();
 const ad=src("soundPlayAdaptive.ts");
 const cueCode=ad.slice(ad.indexOf("function oralCueFromQuestion")).replace(/export function/g,"function").replace(/:Record<ContentLanguage,string>/g,"").replace(/: ?ContentLanguage/g,"").replace(/: ?"rhyme"\|"onset"/g,"").replace(/: ?SoundPlayRound/g,"").replace(/: ?string\s*\|\s*undefined/g,"").replace(/: ?string(?=\s*[,)=])/g,"");
 const short=Function("soundMemoryPosition","localizedActivities",cueCode+"\nreturn shortSoundPrompt")(position,undefined);
 const q=src("soundRoundQueue.ts"),stageCode=q.slice(q.indexOf("export function soundRoundStage"),q.indexOf("/** Select a variant")).replace("export function","function").replace(": SoundPlayRound","");
 const stage=Function(stageCode+"\nreturn soundRoundStage")();
 const modeList=Function("return "+s.match(/export const swedishPracticeModes = (\[[\s\S]*?\n\]) as const;/)[1])();
 const reg=src("soundPlayBankRegistry.ts").replace(/^import .*$/gm,"").replace(/export interface RegisteredSoundPlayRound \{[\s\S]*?\n\}/,"").replace(/^type ClipExists .*$/m,"").replace(/export function/g,"function").replace(/ as const/g,"").replace(/new Set<string>/g,"new Set").replace(/new Map<string, \{ label: string; mode: string \}>/g,"new Map").replace(/const result: RegisteredSoundPlayRound\[\]/g,"const result").replace(/let category: RegisteredSoundPlayRound\["category"\]/g,"let category").replace(/const metadata: NonNullable<SoundPlayRound\[3\]>/g,"const metadata").replace(/fail: \(reason: string\) => never/g,"fail").replace(/: value is (Record<string, unknown>|string\[\]|string)/g,"").replace(/: (Record<string, unknown>|RegisteredSoundPlayRound\[\]|ContentLanguage|SoundPlayRound|string\[\]|string|unknown|ClipExists|PracticeMode|never)(?=\s*[,\n)=;{])/g,"").replace(/fallbackStage\?/g,"fallbackStage").replace(/ as (unknown\[\]|PracticeMode)/g,"").replace(/\)!\.clip/g,").clip");
 const api=Function("soundMemoryPosition","englishPictures","englishPictureContrastKey","localSoundPlay","objectSound","hasExactPartRemovalBoundary","soundPlayModesFor","soundPictureContrastKey","soundPlayPictures","isContentLanguage",reg+"\nreturn {readApprovedSoundPlayBanks,soundPlayBankRounds,soundPlayBankKey}")(position,{},fail,fail,fail,fail,l=>l==="sv"?modeList:[],w.soundPictureContrastKey,w.soundPlayPictures,l=>l==="sv");
 const bankPaths=Object.keys(pins).filter(p=>p.endsWith("registry-prep-20261126.json"));
 const banks=Object.fromEntries(bankPaths.map(path=>[path,JSON.parse(read(path,pins[path]))]));
 for(const [path,b] of Object.entries(banks)){let rejected=false;try{api.readApprovedSoundPlayBanks({[path]:b},fail)}catch(e){rejected=String(e).includes("approved status")}check(rejected,"Pending bank was not rejected: "+path);}
 const entries=api.readApprovedSoundPlayBanks(Object.fromEntries(Object.entries(banks).map(([path,b])=>[path,{...b,status:"approved"}])),fail);
 check(entries.length===1486,"Swedish bank count");
 const flow=p.slice(p.indexOf("function existingSoundPlayRounds")).replace(/export function/g,"function").replace(/: ContentLanguage/g,"").replace(/: PracticeMode/g,"").replace(/categoryId\?: string/g,"categoryId").replace(/: SoundPlayRound\[\]/g,"").replace(/\s*as const/g,"").replace(/localSoundPlay\(language\)!/g,"localSoundPlay(language)");
 const fn=Function("guidedRounds","tapRounds","swedishOddOnsetRounds","buildMode","isCoreSoundMode","soundPlayPictures","approvedSoundPlayBankEntries","soundPlayBankRounds","soundPlayBankKey","shortSoundPrompt","soundRoundStage",flow+"\nreturn {existingSoundPlayRounds,playableSoundRounds}")(listen.guidedRounds,listen.tapRounds,odd,build.buildMode,build.isCoreSoundMode,w.soundPlayPictures,entries,api.soundPlayBankRounds,api.soundPlayBankKey,short,stage);
 const counts={};let checks=0;const assert=(v,m)=>{check(v,m);checks++};
 for(const mode of ["sentence","syllables","rhyme","ending","oddOnset","memory","first","middle","last"]){
   const old=fn.existingSoundPlayRounds("sv",mode), all=fn.playableSoundRounds("sv",mode), expected=api.soundPlayBankRounds(entries,"sv",mode);
   const oldKeys=new Set(old.map(r=>api.soundPlayBankKey(r,short(r,"sv"),stage(r))));
   const oldIds=new Set(old.map(r=>r[3]?.oralTaskId).filter(Boolean));
   const hits=expected.filter(r=>oldIds.has(r[3]?.oralTaskId)||oldKeys.has(api.soundPlayBankKey(r)));
   assert(hits.length===0,mode+" overlaps: "+JSON.stringify(hits.map(r=>r[3]?.oralTaskId)));
   assert(all.length===old.length+expected.length,mode+" net");
   for(let i=0;i<old.length;i++)assert(JSON.stringify(old[i])===JSON.stringify(all[i]),mode+" changed existing round "+i);
   for(let i=0;i<expected.length;i++)assert(JSON.stringify(expected[i])===JSON.stringify(all[old.length+i]),mode+" changed new round "+i);
   const newKeys=new Set(expected.map(r=>api.soundPlayBankKey(r)));
   assert(newKeys.size===expected.length,mode+" internal semantic collision");
   if(mode==="memory"){
      const oldSets=new Set(old.map(r=>JSON.stringify([...r[3].sequence].sort())));
      for(const r of expected)assert(!oldSets.has(JSON.stringify([...r[3].sequence].sort())),"Repeated old heard set "+r[3].oralTaskId);
   }
   counts[mode]={base:old.length,baseSemanticKeys:oldKeys.size,pending:expected.length,merged:all.length,overlap:hits.length};
 }
 return {checks,registered:entries.length,counts};
}
function read(path,sha){const raw=fs.readFileSync(path);const actual=crypto.createHash("sha1").update("blob "+raw.length+"\0").update(raw).digest("hex");if(actual!==sha)throw Error("Source changed: "+path+" expected "+sha+" got "+actual);return raw.toString("utf8");}
console.log(JSON.stringify(verify(read,pins),null,2));
