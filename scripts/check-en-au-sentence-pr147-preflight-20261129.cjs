// Read-only source preflight. No bank approval or actual en-AU playback.
// node scripts/check-en-au-sentence-pr147-preflight-20261129.cjs
const fs=require("node:fs"),crypto=require("node:crypto");
const read=(p,s)=>{const b=fs.readFileSync(p);if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==s)throw Error("Changed source "+p);return b.toString("utf8");};
const pins=[
  [
    "src/content/soundPlay/en-AU-counts-source-draft-20261123.json",
    "f335117219c9b8a38905cfac9012345bff1d5cbf"
  ],
  [
    "src/content/soundPlay/en-AU-sentences-draft-20261123.json",
    "de8ceb78754080d268622dc55d74678cff50f773"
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
  ]
];
const held={
  "en-AU-sentence-20261123-021": [
    "I open my blue bag.",
    "lunch box/lunchbox compound ambiguity"
  ],
  "en-AU-sentence-20261123-029": [
    "I wear my yellow hat.",
    "sun hat/sunhat compound ambiguity"
  ],
  "en-AU-count-20261123-034": [
    "My sister packed her sandwich.",
    "lunchbox/lunch box compound ambiguity"
  ],
  "en-AU-sentence-043": [
    "We put all our bags on the table",
    "lunch boxes/lunchboxes compound ambiguity"
  ],
  "en-AU-sentence-046": [
    "The gardener waters the young trees daily",
    "gum tree/gumtree compound ambiguity"
  ],
  "en-AU-sentence-20261123-009": [
    "Possums eat blossoms.",
    "only article differs from The possum climbs"
  ],
  "en-AU-count-20261123-029": [
    "The marble rolls downhill.",
    "only tense differs from The ball rolls away"
  ]
};
const [a,b,c,d,base]=pins.slice(0,5).map(([p,s])=>JSON.parse(read(p,s)));
const rows=[...a.sentences.map(x=>[x.id,x.spokenText,x.answer,x.spokenTokens,x.playable]),...b.tasks.map(x=>[x.id,x.text,x.answerCount,x.spokenWords,x.playable]),...c.sentenceCount.map(x=>[x.id,x.sentence,x.oralWordCount,x.spokenWords,x.playable]),...d.sentenceTasks.map(x=>[x.id,x.spoken,x.count,x.words,x.playable])];
const ex=read(...pins[5]),src=read(...pins[6]),reg=read(...pins[7]);
const decl=n=>{let p=ex.indexOf("export const "+n+":"),s=ex.indexOf("= [",p)+2,e=ex.indexOf("];",s)+1;return "const "+n+"="+ex.slice(s,e)+";"};
const fn=src.slice(src.indexOf("export function englishTapRounds"),src.indexOf("export function englishGuidedRounds")).replace("export function","function").replace("mode: 'sentence' | 'syllables'","mode").replace(": SoundPlayRound[]","");
const rounds=Function("source",decl("additionalEnglishSentences")+decl("additionalEnglishSyllables")+fn+";return englishTapRounds('sentence')")(base);
const keyCode=reg.slice(reg.indexOf("function normalizeSoundPlayText"),reg.indexOf("function soundPlayCountMatches")).replaceAll(": string","")+reg.slice(reg.indexOf("export function soundPlayBankKey"),reg.indexOf("export function soundPlayBankRounds")).replace("export function","function").replace(": SoundPlayRound","").replace("fallbackStage?: string","fallbackStage");
const bankKey=Function(keyCode+";return soundPlayBankKey")();
const norm=s=>s.normalize("NFC").trim().replace(/\s+/g," ").replace(/[.!?]+$/,"").toLowerCase();
const key=(p,n)=>bankKey([p,String(n),[],{taps:n,stage:"sentence"}]);
const baseKeys=new Set(rounds.map(x=>bankKey(x,x[0],"sentence")));
let checks=0;const check=(v,m)=>{checks++;if(!v)throw Error(m)};
check(rounds.length===132&&baseKeys.size===132,"base count");check(rows.length===252,"source count");
const ids=new Set(),keys=new Set(),tasks=[],alternatives=[],distribution={};
for(const [id,p,n,u,playable] of rows){const k=key(p,n);check(!ids.has(id),"duplicate ID "+id);check(!keys.has(k),"duplicate key "+id);check(!baseKeys.has(k),"English base overlap "+id);check(u.length===n,"count "+id);check(norm(u.join(" "))===norm(p),"reconstruction "+id);check(u.every(x=>/^[A-Za-z]+$/.test(x)),"unit "+id);check(playable===false,"source status "+id);check(Number.isInteger(n),"integer "+id);ids.add(id);keys.add(k);distribution[n]=(distribution[n]??0)+1;
if(held[id]){const [replacement,reason]=held[id];const units=replacement.replace(/[.!?]+$/,"").split(" ");alternatives.push({id,original:{spokenPrompt:p,answer:n,answerUnits:u},proposed:{spokenPrompt:replacement,answer:n,answerUnits:units},reason});}else tasks.push({id,spokenPrompt:p,answer:n,answerUnits:u});}
const nextKeys=new Set(tasks.map(x=>key(x.spokenPrompt,x.answer)));
for(const h of alternatives){const t=h.proposed,k=key(t.spokenPrompt,t.answer);check(t.answerUnits.length===t.answer,"replacement count "+h.id);check(norm(t.answerUnits.join(" "))===norm(t.spokenPrompt),"replacement reconstruction "+h.id);check(!nextKeys.has(k)&&!baseKeys.has(k)&&!keys.has(k),"replacement duplicate "+h.id);nextKeys.add(k);}
check(tasks.length===245&&alternatives.length===7,"selection count");
const bank={schemaVersion:1,status:"pending-review",id:"en-AU-sentence-pr147-registry-prep-20261129",language:"en-AU",mode:"sentence",tasks};
const result={checks,base:baseKeys.size,source:ids.size,pending:tasks.length,held:alternatives.length,distribution,sourceOverlap:0,bank,alternatives};
const actual=JSON.parse(fs.readFileSync("src/content/soundPlay/pending-review/en-AU-sentence-pr147-registry-prep-20261129.json","utf8"));
const saved=JSON.parse(fs.readFileSync("docs/content-review/sound-play-pending/en-au-sentence-pr147-held-20261129.json","utf8"));
check(JSON.stringify(actual)===JSON.stringify(bank),"pending projection mismatch");
check(JSON.stringify(saved.alternatives)===JSON.stringify(result.alternatives),"held projection mismatch");
const {bank:_,alternatives:__,...summary}=result;console.log(JSON.stringify({...summary,checks},null,2));
