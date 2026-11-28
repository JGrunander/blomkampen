// Dependency-free scoped preflight; not full Vite, TTS, or content approval.
const {execFileSync}=require("node:child_process"),crypto=require("node:crypto");
const spec={
  "swedishSoundPlayWords.ts": {
    "path": "src/content/swedishSoundPlayWords.ts",
    "ref": "aee5ad274dce32be2774b55208db93f227754b58",
    "sha": "b31216361b01a14dbbacf4963c31972b38cca8d4"
  },
  "swedishListeningPictures.json": {
    "path": "src/content/swedishListeningPictures.json",
    "ref": "aee5ad274dce32be2774b55208db93f227754b58",
    "sha": "36c58dd516930873d8c4eb14421baa011ed57b80"
  },
  "swedishOralChallenges.ts": {
    "path": "src/content/swedishOralChallenges.ts",
    "ref": "aee5ad274dce32be2774b55208db93f227754b58",
    "sha": "323434956f4e4ab1f104ad99b56f79daf7915276"
  },
  "swedishListeningPath.ts": {
    "path": "src/content/swedishListeningPath.ts",
    "ref": "aee5ad274dce32be2774b55208db93f227754b58",
    "sha": "1133c9ab3f78d26c2ca15e8d7d7c29a603934cbe"
  },
  "soundPlayBankRegistry.ts": {
    "path": "src/content/soundPlayBankRegistry.ts",
    "ref": "aee5ad274dce32be2774b55208db93f227754b58",
    "sha": "f3e9b74442e6be16b53038a3432e271bb0268233"
  },
  "soundPartRemoval.ts": {
    "path": "src/content/soundPartRemoval.ts",
    "ref": "aee5ad274dce32be2774b55208db93f227754b58",
    "sha": "028482807bd01f122ab19f34144687acc6fff774"
  },
  "playableSoundRounds.ts": {
    "path": "src/content/playableSoundRounds.ts",
    "ref": "aee5ad274dce32be2774b55208db93f227754b58",
    "sha": "09f1da7278c4520d7c3380c0223babc6d8ecdb2c"
  },
  "exp56": {
    "path": "src/content/swedishOralExpansion20261117.ts",
    "ref": "c83857cae0ff1aead2955fc8452ce6bfff38c231",
    "sha": "bdb362c02dc74489e58608278d985a4737680509"
  },
  "second56": {
    "path": "src/content/swedishOddOnsetSecond50.ts",
    "ref": "c83857cae0ff1aead2955fc8452ce6bfff38c231",
    "sha": "3c14675694ceda8670e1166792f5f3af58851951"
  },
  "exp53": {
    "path": "src/content/swedishOralExpansion20261117b.ts",
    "ref": "bb2ac10f06571a6fb01016d439cd15e49a34b0e7",
    "sha": "310f533d2f0b65dcc75982eec5238829a1b28572"
  },
  "challenge53": {
    "path": "src/content/swedishOralChallenges.ts",
    "ref": "bb2ac10f06571a6fb01016d439cd15e49a34b0e7",
    "sha": "f9175dcaf011e9d5a0c0bcdb03cc035cf318e128"
  },
  "oldBank": {
    "path": "src/content/soundPlay/pending-review/sv-oddOnset-registry-prep-20261126.json",
    "ref": "aee5ad274dce32be2774b55208db93f227754b58",
    "sha": "812f50efaf9fdf6d0c5c40191c36280242a7842b"
  },
  "proposals": {
    "path": "docs/content-review/sound-play-pending/sv-picture-label-proposals-20261127.json",
    "ref": "aee5ad274dce32be2774b55208db93f227754b58",
    "sha": "4568871144e57f03594374d53e35cf5373e77a5a"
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
const baseRows=array(src("swedishOralChallenges.ts"),"oddRows");
const rowsA=array(src("exp56"),"swedishOddOnsetExpansion"),rowsB=array(src("second56"),"swedishOddOnsetSecond50"),rowsC=array(src("challenge53"),"oddRows").slice(baseRows.length),rowsD=array(src("exp53"),"extraOddRows");
const oldBank=JSON.parse(src("oldBank")),proposals=JSON.parse(src("proposals")).proposals.filter(p=>p.mode==="oddOnset");
const cap=s=>s[0].toLocaleUpperCase("sv")+s.slice(1);
const mk=(r,id,i)=>{const [first,second,odd,sameSound,differentSound]=r;const options=[first,second];options.splice(i%3,0,odd);return {id,spokenPrompt:options.join(" … "),answer:odd,options,answerExplanation:cap(first)+" och "+second+" börjar med "+sameSound+"-ljudet. "+cap(odd)+" börjar med "+differentSound+"-ljudet."}};
const key=t=>JSON.stringify([...t.options].sort()),pair=t=>JSON.stringify(t.options.filter(s=>s!==t.answer).sort());
const base=baseRows.map((r,i)=>mk(r,"sv-odd-onset-"+String(i+1).padStart(3,"0"),i));
const existing=[...base,...oldBank.tasks,...proposals.map(p=>p.replacement)];
const seen=new Set(existing.map(key)),seenPairs=new Set(existing.map(pair)),seenIds=new Set([...base,...oldBank.tasks].map(t=>t.id));
const risks={"apa":"vowel quantity/quality; compare actual initial vowel","anka":"vowel quantity/quality; compare actual initial vowel","apelsin":"vowel quality; local pronunciation","ananas":"vowel quality; local pronunciation","ambulans":"vowel quality; local pronunciation","avokado":"vowel quality; local pronunciation","ägg":"vowel quality; local pronunciation","älg":"vowel quality; local pronunciation","äpple":"vowel quality; local pronunciation","igelkott":"vowel quantity/quality; local pronunciation","isbit":"vowel quantity/quality; local pronunciation","gran":"may be called träd","fiol":"may be called violin","lampa":"may be called glödlampa","löv":"may be called blad","lamm":"may be called får","mask":"may be called daggmask","nalle":"may be called teddybjörn","flaska":"may be called vattenflaska","snäcka":"may be called snigel or snäckskal","väska":"may be called handväska","vindruva":"may be called druva","vattenmelon":"may be called melon","zebra":"initial s/z pronunciation","gitarr":"initial j/g pronunciation","ren":"may be called hjort","snö":"may be called snöflinga","jordglob":"may be called glob","juicepaket":"may be called juice or paket","guldmedalj":"may be called medalj","brandbil":"may be called brandbil or räddningsbil","basketboll":"may be called boll","blåbär":"may be called bär","dinosaurie":"specific dinosaur name","dusch":"may be called dusch or kran","drake":"dragon/kite ambiguity","strand":"may be called strand or badplats","present":"may be called paket","klocka":"may be called armbandsur","ko":"may be called ko or kalv","dörr":"image label check, not the excluded door sound"};
const groups=[{name:"#56 first",rows:rowsA,offset:16,pr:56},{name:"#56 second",rows:rowsB,offset:16+rowsA.length,pr:56},{name:"#53 inline",rows:rowsC,offset:16,pr:53},{name:"#53 expansion",rows:rowsD,offset:16+rowsC.length,pr:53}];
let checks=0;const assert=(v,msg)=>{if(!v)throw Error(msg);checks++};
const bank=tasks=>({schemaVersion:1,status:"pending-review",id:"sv-oddOnset-older-source-registry-prep-20261128",language:"sv",mode:"oddOnset",tasks});
const approved=tasks=>({...bank(tasks),status:"approved"});
const selected=[],held=[],duplicates=[],variants=[],provenance=[];
for(const group of groups)for(const [i,r] of group.rows.entries()){
 const oldId="sv-odd-onset-"+String(group.offset+i+1).padStart(3,"0");
 const t=mk(r,group.pr===56?oldId:"sv-odd-onset-pr53-"+String(group.offset+i+1).padStart(3,"0"),selected.length);
 const record={source:group.name,originalId:oldId,task:t,sourceRow:r};
 if(seen.has(key(t))){duplicates.push(record);continue;}
 if(seenPairs.has(pair(t))){variants.push(record);continue;}
 let row;try{row=api.readApprovedSoundPlayBanks({probe:approved([t])},fail)[0].round}catch(e){held.push({...record,reason:String(e)});continue}
 assert(row[1]===t.answer&&JSON.stringify(row[2])===JSON.stringify(t.options),"answer changed "+t.id);
 const [first,second,odd,same,different]=r;const initial=s=>({citron:"s",cykel:"s",zebra:"s",gitarr:"j"})[s]||s[0];
 if(initial(first)!==same||initial(second)!==same||initial(odd)!==different||same===different){held.push({...record,reason:"Initial phoneme discrepancy"});continue}
 const uncertain=[first,second].filter(word=>risks[word]&&word!=="ko"&&word!=="dörr"&&word!=="basketboll"&&word!=="blåbär"&&word!=="present");
 const oddRisk=odd==="gitarr"||odd==="zebra"||odd==="äpple"||odd==="ägg"||odd==="ost";
 if(uncertain.length||oddRisk){held.push({...record,reason:[...uncertain.map(v=>v+": "+risks[v]),...(oddRisk?["Odd word "+odd+" needs pronunciation review"]:[])].join("; ")});continue}
 assert(!seenIds.has(t.id),"ID collision");
 assert(new Set(t.options.map(w.soundPictureContrastKey)).size===3&&t.options.every(v=>w.soundPlayPictures[v]),"picture keys");
 assert(r[3]!==r[4],"no contrast");
 selected.push(t);seen.add(key(t));seenPairs.add(pair(t));seenIds.add(t.id);provenance.push({id:t.id,source:group.name,originalId:oldId,sourceRow:r,pictures:t.options.map(v=>({word:v,picture:w.soundPlayPictures[v]}))});
}
assert(selected.length+held.length+duplicates.length+variants.length===groups.reduce((s,g)=>s+g.rows.length,0),"classification count");
let pendingRejected=false;try{api.readApprovedSoundPlayBanks({probe:bank(selected)},fail)}catch(e){pendingRejected=String(e).includes("approved status")};assert(pendingRejected,"pending accepted");
const entries=api.readApprovedSoundPlayBanks({prior:{...oldBank,status:"approved"},probe:approved(selected)},fail);
assert(entries.length===oldBank.tasks.length+selected.length,"registered count");
const baseCode=src("swedishOralChallenges.ts").replace(/^import .*$/gm,"").replace(/ as const/g,"").replace(/export /g,"").replace(/:SoundPlayRound\[\]/g,"").replace(/:SoundPlayRound(?=[,)=>])/g,"").replace(/:string(?:\|undefined)?/g,"").replace(/new Set<string>/g,"new Set");
const runtime=Function("hasExactPartRemovalBoundary","soundPlayPictures",baseCode+"\nreturn {swedishOddOnsetRounds,swedishChallengeSpokenPrompt}")(part,w.soundPlayPictures);
const p=src("playableSoundRounds.ts");
const flow=p.slice(p.indexOf("function existingSoundPlayRounds")).replace(/export function/g,"function").replace(/: ContentLanguage/g,"").replace(/: PracticeMode/g,"").replace(/categoryId\?: string/g,"categoryId").replace(/: SoundPlayRound\[\]/g,"").replace(/\s*as const/g,"").replace(/localSoundPlay\(language\)!/g,"localSoundPlay(language)");
const mkFlow=es=>Function("swedishOddOnsetRounds","approvedSoundPlayBankEntries","soundPlayBankRounds","soundPlayBankKey","shortSoundPrompt","soundRoundStage",flow+"\nreturn {existingSoundPlayRounds,playableSoundRounds}")(runtime.swedishOddOnsetRounds,es,api.soundPlayBankRounds,api.soundPlayBankKey,()=>undefined,r=>r[3]?.stage);
const before=mkFlow(entries.slice(0,oldBank.tasks.length)).playableSoundRounds("sv","oddOnset");
const after=mkFlow(entries).playableSoundRounds("sv","oddOnset");
assert(before.length===baseRows.length+oldBank.tasks.length,"prior net");
assert(after.length===before.length+selected.length,"net mismatch");
for(let i=0;i<before.length;i++)assert(JSON.stringify(before[i])===JSON.stringify(after[i]),"prior row changed");
for(let i=0;i<selected.length;i++){const t=selected[i],r=after[i+before.length];assert(r[3].oralTaskId===t.id&&r[1]===t.answer,"ID/answer mismatch");assert(runtime.swedishChallengeSpokenPrompt(r)===t.options.map(cap).join(" … ")+". Vilket ord börjar annorlunda?","spoken prompt mismatch");}
const newEntries=entries.filter(e=>selected.some(t=>t.id===e.round[3].oralTaskId));
for(const mode of ["all","course","oddOnset"])assert(api.soundPlayBankRounds(newEntries,"sv",mode).length===selected.length,"routing "+mode);
for(const mode of ["memory","rhyme","ending","removePart"])assert(api.soundPlayBankRounds(newEntries,"sv",mode).length===0,"unexpected mode "+mode);
assert(api.soundPlayBankRounds(newEntries,"fi","oddOnset").length===0,"language leak");
assert(mkFlow([{...newEntries[0],round:runtime.swedishOddOnsetRounds[0]},...entries]).playableSoundRounds("sv","oddOnset").length===after.length,"existing duplicate not ignored");
const positions=[0,0,0];for(const t of selected)positions[t.options.indexOf(t.answer)]++;
return {bank:bank(selected),report:{checks,before:before.length,after:after.length,selected:selected.length,sourceCounts:groups.map(g=>[g.name,g.rows.length]),duplicates,variants,held,provenance,positions}};}

const r=verify(read),fs=require("node:fs");
const saved=JSON.parse(fs.readFileSync("src/content/soundPlay/pending-review/sv-oddOnset-older-source-registry-prep-20261128.json","utf8"));
if(JSON.stringify(saved)!==JSON.stringify(r.bank))throw Error("Pending bank differs from sources");
console.log(JSON.stringify({checks:r.report.checks,before:r.report.before,after:r.report.after,selected:r.report.selected},null,2));
