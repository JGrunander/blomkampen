// Source-only, read-only preflight; does not activate or approve banks.
// Run: node scripts/check-en-au-clap-pr147-preflight-20261129.cjs
const pins=[
  [
    "src/content/soundPlay/en-AU-counts-source-draft-20261123.json",
    "f335117219c9b8a38905cfac9012345bff1d5cbf"
  ],
  [
    "src/content/soundPlay/en-au-count-clap-draft-20261123.json",
    "7c8c7267c2e1d4831cd5dbdfa0c51f708a1de60b"
  ],
  [
    "src/content/soundPlay/en-au-oral-20261123-draft.json",
    "83c571367b92acaf9832d24c3a0713780d9ae8cb"
  ],
  [
    "src/content/englishListeningPath.json",
    "687fdd900f262d31f368119ba7a7b5e02ea54189"
  ],
  [
    "src/content/englishListeningExpansion20261112.ts",
    "c3593a768d8ae8cc3489d04b1dbd2bc851ed1503"
  ],
  [
    "src/content/englishListeningPath.ts",
    "325def0c6a2f9c71ba34010c5c786b760c2b2378"
  ],
  [
    "src/content/soundPlayBankRegistry.ts",
    "387e44eb1f618295cd6aa5807f421f3014b2d144"
  ],
  [
    "src/content/soundPlay/pending-review/en-AU-oddOnset-pr215-registry-prep-20261128.json",
    "ac94729a9eb2f6d7c0cdbfac869141d092de381d"
  ],
  [
    "src/content/soundPlay/pending-review/en-AU-sentence-pr147-registry-prep-20261129.json",
    "8492eae08f660d4aecc81c45c7d5365717e8243f"
  ]
];
const held={
  "en-AU-clap-020": "Prior UK/US eSpeak screening reduced didgeridoo to three; source four retained, actual en-AU voice required",
  "en-AU-clap-037": "Australian spelling gum tree; current syllable joiner does not preserve the space",
  "en-AU-syllables-026": "Australian spelling pencil case; current syllable joiner does not preserve the space",
  "en-AU-clap-20261123-025": "Syllabic consonant in bottle; targeted actual voice listening",
  "en-AU-clap-20261123-026": "Syllabic consonant in kettle; targeted actual voice listening",
  "en-AU-syllables-028": "Syllabic consonant in timetable; targeted actual voice listening",
  "en-AU-syllables-041": "Syllabic consonant in paddle; targeted actual voice listening",
  "en-AU-syllables-050": "Syllabic consonant in bottlebrush; targeted actual voice listening",
  "en-AU-syllables-051": "Syllabic consonant in wattle; targeted actual voice listening"
};
function audit(read) {
 const [a,b,c,base]=pins.slice(0,4).map(([p,s])=>JSON.parse(read(p,s)));
 const rows=[...a.syllables.map(x=>[x.id,x.spokenText,x.answer,x.spokenSegments,x.playable]),...b.clapSyllables.map(x=>[x.id,x.word,x.clapCount,x.spokenSyllables,x.playable]),...c.syllableTasks.map(x=>[x.id,x.word,x.count,x.proposedParts,x.playable])];
 const ex=read(...pins[4]),src=read(...pins[5]),reg=read(...pins[6]);
 const decl=n=>{let p=ex.indexOf("export const "+n+":"),s=ex.indexOf("= [",p)+2,e=ex.indexOf("];",s)+1;return "const "+n+"="+ex.slice(s,e)+";"};
 const fn=src.slice(src.indexOf("export function englishTapRounds"),src.indexOf("export function englishGuidedRounds")).replace("export function","function").replace("mode: 'sentence' | 'syllables'","mode").replace(": SoundPlayRound[]","");
 const rounds=Function("source",decl("additionalEnglishSentences")+decl("additionalEnglishSyllables")+fn+";return englishTapRounds('syllables')")(base);
 const keyCode=reg.slice(reg.indexOf("function normalizeSoundPlayText"),reg.indexOf("function soundPlayCountMatches")).replaceAll(": string","")+reg.slice(reg.indexOf("export function soundPlayBankKey"),reg.indexOf("export function soundPlayBankRounds")).replace("export function","function").replace(": SoundPlayRound","").replace("fallbackStage?: string","fallbackStage");
 const bankKey=Function(keyCode+";return soundPlayBankKey")();
 const countCode=reg.slice(reg.indexOf("function normalizeSoundPlayText"),reg.indexOf("function object(")).replaceAll(": string[]","").replaceAll(": ContentLanguage","").replaceAll(": string","");
 const countMatches=Function(countCode+";return soundPlayCountMatches")();
 const norm=s=>s.normalize("NFC").toLowerCase().replace(/[\s\-‐‑.!?]+/gu,"");
 const baseKeys=new Set(rounds.map(x=>bankKey(x)));
 const baseWords=new Set(rounds.map(x=>norm(x[0])));
 const previous=pins.slice(7).map(([p,s])=>JSON.parse(read(p,s)));
 const previousIds=new Set(previous.flatMap(b=>b.tasks.map(t=>t.id)));
 const ids=new Set(),keys=new Set(),words=new Set(),tasks=[],holds=[],distribution={};
 let checks=0;const check=(v,m)=>{checks++;if(!v)throw Error(m)};
 check(rows.length===106,"source count");check(rounds.length===140&&baseKeys.size===140,"base count");check(previousIds.size===284,"previous en-AU IDs");
 for(const [id,p,n,u,playable] of rows){
 const k=bankKey([p,String(n),[],{taps:n,stage:"syllables"}]);
 check(!ids.has(id)&&!previousIds.has(id),"ID collision "+id);
 check(!keys.has(k)&&!baseKeys.has(k),"registry key collision "+id);
 check(!words.has(norm(p))&&!baseWords.has(norm(p)),"normalized word collision "+id);
 check(Number.isInteger(n)&&n>0&&u.length===n,"count "+id);
 check(u.every(x=>/^[A-Za-z]+$/.test(x)),"unit "+id);
 check(countMatches("en-AU","syllables",p,u),"actual registry reconstruction "+id);
 check(playable===false,"source status "+id);
 ids.add(id);keys.add(k);words.add(norm(p));distribution[n]=(distribution[n]??0)+1;
 const t={id,spokenPrompt:p,answer:n,answerUnits:u};
 if(held[id]){const alternative=id==="en-AU-clap-037"?"gum tree":id==="en-AU-syllables-026"?"pencil case":null;
 if(alternative)check(!countMatches("en-AU","syllables",alternative,u),"space spelling must stay held "+id);
 holds.push({original:t,reason:held[id],...(alternative?{proposedSpokenPrompt:alternative}:{})});}else tasks.push(t);
 }
 check(tasks.length===97&&holds.length===9,"selection count");
 check(!countMatches("en-AU","syllables","wallaby",["wal","by"]),"negative boundary test");
 return {checks,base:rounds.length,source:ids.size,pending:tasks.length,held:holds.length,distribution,previousEnAUIds:previousIds.size,bank:{schemaVersion:1,status:"pending-review",id:"en-AU-syllables-pr147-registry-prep-20261129",language:"en-AU",mode:"syllables",tasks},holds};
}
if(require.main===module){const fs=require("node:fs"),crypto=require("node:crypto");const read=(p,s)=>{const b=fs.readFileSync(p);if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==s)throw Error("Changed source "+p);return b.toString("utf8")};const result=audit(read);const bank=JSON.parse(fs.readFileSync("src/content/soundPlay/pending-review/en-AU-syllables-pr147-registry-prep-20261129.json","utf8"));const held=JSON.parse(fs.readFileSync("docs/content-review/sound-play-pending/en-au-clap-pr147-held-20261129.json","utf8"));if(JSON.stringify(bank)!==JSON.stringify(result.bank)||JSON.stringify(held.holds)!==JSON.stringify(result.holds))throw Error("saved projection mismatch");const {bank:_,holds:__,...summary}=result;console.log(JSON.stringify({...summary,checks:summary.checks+2},null,2));}
