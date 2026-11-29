// Read-only source preflight. Run from repository root:
// node scripts/check-spraklekar-count-base-20261129.cjs
// No simulated approved JSON, no content approval, no full Vite/React test.
const fs = require("node:fs");
const crypto = require("node:crypto");
const assert = require("node:assert/strict");
const read = (path, sha) => {
  const b = fs.readFileSync(path);
  const actual = crypto.createHash("sha1").update("blob " + b.length + "\0").update(b).digest("hex");
  assert.equal(actual, sha, "Changed source: " + path);
  return b.toString("utf8");
};
const c = "src/content/";
const sv = read(c+"swedishListeningPath.ts", "1133c9ab3f78d26c2ca15e8d7d7c29a603934cbe");
const svExpansion = read(c+"swedishListeningExpansion20261112.ts", "e745db130d84b8896dd065c7cda7e129377913d8");
const fi = read(c+"finnishListeningPath.ts", "34d794ab2443b2a0e40de18bfde933071ea44b95");
const source = JSON.parse(read(c+"finnishListeningPath.json", "de50b11043115f7d19a807928024fcb7a6499dad"));
const fiSources = [
  ["Expansion","e1aa5cb38285f2ff0d87bad5052fe638d75a099c"],
  ["Followup","6c4c13bccac6d052536dc19e6ce56fef112b184e"],
  ["Next","aef9837d185c746aba6fdb445161179ac8fafe62"],
  ["More","1dd3948e61d35a71c33b349c48a039494a7f4e1b"],
  ["Extra","d347363d84516bdd4a75f9e6553524b68a5bd4e5"],
  ["Review","dd87733964fa90c10b24ea715d641095ca14dc58"],
  ["Audit","8a6ff5c2e5376e2f6f2d5f56d5ad4ee3ea063c8b"],
];
function declaration(s, name) {
  const p = s.indexOf("export const "+name+":");
  assert(p >= 0, name);
  const start = s.indexOf("= [", p) + 2;
  const end = s.indexOf("];", start) + 1;
  assert(start > p && end > start, name);
  return "const "+name+"="+s.slice(start,end)+";";
}
const svFunctions = sv.slice(sv.indexOf("export function tapRounds"),sv.indexOf("export function guidedRounds"))
  .replace("export function","function").replace('mode: "sentence" | "syllables"','mode').replace(": SoundPlayRound[]","");
const svTap = Function(
  declaration(sv,"swedishSentenceCounts")+declaration(sv,"swedishSyllableCounts")+
  declaration(svExpansion,"additionalSwedishSentences")+declaration(svExpansion,"additionalSwedishSyllables")+
  svFunctions+";return tapRounds"
)();
let fiDecls="";
for(const [name,sha] of fiSources){
  const s=read(c+"finnishListening"+name+"20261112.ts",sha);
  const prefix=name==="Expansion"?"additionalFinnish":"finnish"+name;
  fiDecls+=declaration(s,prefix+"Sentences")+declaration(s,prefix+"Syllables");
}
const fiFunctions=fi.slice(fi.indexOf("export function finnishTapRounds"),fi.indexOf("export function finnishQuantityRounds"))
  .replaceAll("export function","function").replaceAll(":SoundPlayRound[]","");
const fiTap=Function("source",fiDecls+fiFunctions+";return {sentence:finnishSentenceRounds,syllables:finnishTapRounds}")(source);
const reg=read(c+"soundPlayBankRegistry.ts","387e44eb1f618295cd6aa5807f421f3014b2d144");
const keyCode=reg.slice(reg.indexOf("function normalizeSoundPlayText"),reg.indexOf("function soundPlayCountMatches")).replaceAll(": string","")+
  reg.slice(reg.indexOf("export function soundPlayBankKey"),reg.indexOf("export function soundPlayBankRounds"))
  .replace("export function","function").replace(": SoundPlayRound","").replace("fallbackStage?: string","fallbackStage");
const bankKey=Function(keyCode+";return soundPlayBankKey")();
const pending=[
 ["sv","sentence","docs/content-review/sound-play-pending/sv-sentence-registry-prep-20261126.json","877cfde3c8278155412ae16fc0c8ff9f913c556e",132,500],
 ["sv","syllables","docs/content-review/sound-play-pending/sv-syllables-registry-prep-20261126.json","be6b71dabcafd597a5a2308c70389c5ce662cad6",138,500],
 ["fi","sentence",c+"soundPlay/pending-review/fi-sentence-registry-prep-20261126.json","49fdeca422cc0c565797dc1930e7d79c46c1a730",256,128],
 ["fi","syllables",c+"soundPlay/pending-review/fi-syllables-registry-prep-20261126.json","2a8b903473e68979efb599c7e4e52d96caa1e185",236,50],
];
const results=[];
for(const [language,mode,path,sha,expectedBase,expectedPending] of pending){
 const base=language==="sv"?svTap(mode):fiTap[mode]();
 const bank=JSON.parse(read(path,sha));
 assert.equal(bank.status,"pending-review");
 assert.equal(bank.language,language);
 assert.equal(bank.mode,mode);
 assert.equal(base.length,expectedBase);
 assert.equal(bank.tasks.length,expectedPending);
 const keys=new Map();
 for(const round of base){
  const k=bankKey(round,round[0],mode);
  assert(!keys.has(k),"Duplicate base: "+k);
  keys.set(k,round[1]);
 }
 const ids=new Set(), pendingKeys=new Set(), overlap=[], conflicts=[];
 for(const t of bank.tasks){
  assert(!ids.has(t.id),"Duplicate pending ID: "+t.id); ids.add(t.id);
  const k=bankKey([t.spokenPrompt,String(t.answer),[],{stage:mode,taps:t.answer}]);
  assert(!pendingKeys.has(k),"Duplicate pending question: "+t.id); pendingKeys.add(k);
  if(keys.has(k)){overlap.push(t.id);if(keys.get(k)!==String(t.answer))conflicts.push(t.id);}
 }
 assert.equal(overlap.length,0);
 assert.equal(conflicts.length,0);
 results.push({language,mode,base:keys.size,pending:ids.size,overlap:overlap.length,conflicts:conflicts.length,potentialNet:pendingKeys.size-overlap.length});
}
console.log(JSON.stringify({scope:"count source functions and registry-key comparison; not activation or production QA",results},null,2));
