// Read-only audit of the Swedish alternative bank route. No activation or writes.
// Run from repository root. Source dependencies must match the pinned base.
const fs = require("node:fs");
const crypto = require("node:crypto");
const deps = {
  "src/content/soundPlay/sv-oral-20261119-111-draft.json": "28d670a33e2f017870d3935f0d4e060ec432e80a",
  "src/content/soundPlay/sv-oral-sentences-next40-20261119-draft.json": "f0da4685eb3e588cde480e96eb330f2f9c6fba43",
  "src/content/soundPlay/sv-oral-syllables-next49-20261119-draft.json": "5753911f1d13176c5585e1127a313d75b7bf18b8",
  "src/content/soundPlay/sv-oral-next100-20261120-draft.json": "a2cb8ff8e6620a50b1c07b241001c9e47bab57bd",
  "src/content/soundPlay/sv-oral-next100b-20261120-draft.json": "06c57f3da4ed12bc0019885db982f2ee300066cf",
  "src/content/soundPlay/sv-oral-next100c-20261120-draft.json": "667a22582fa993ba4b7efcf39db5fdafe3a93dd0",
  "src/content/soundPlay/sv-oral-next100d-20261120-draft.json": "901a3beda111336cf9845186218740c422e2df12",
  "src/content/soundPlay/sv-oral-next100e-20261120-draft.json": "16df7bfbda3e6e79a9738c785c306d3dc4340eb8",
  "src/content/soundPlay/sv-oral-next100f-20261120-draft.json": "83274d9f6f4763f346a38a9676394b0257c1cc75",
  "src/content/swedishListeningPath.ts": "1133c9ab3f78d26c2ca15e8d7d7c29a603934cbe",
  "src/content/swedishListeningExpansion20261112.ts": "e745db130d84b8896dd065c7cda7e129377913d8"
};
function convert(source, dependencies) {
  const modes = ["sentence", "syllables"];
  const normalize = text => text.normalize("NFC").trim().replace(/\s+/gu," ").replace(/[.!?。！？]+$/u,"").trimEnd();
  const key = text => normalize(text).toLowerCase();
  let assertions = 0;
  const assert = (condition, message) => { assertions++; if (!condition) throw new Error(message); };
  function rows(text, name) {
    const start = text.indexOf("export const " + name + ":");
    assert(start >= 0, "missing " + name);
    const part = text.slice(start);
    const from = part.indexOf("= [");
    const to = part.indexOf("\n];", from);
    assert(from >= 0 && to >= 0, "array not found: " + name);
    const body = part.slice(from + 2, to + 2);
    const entries = [...body.matchAll(/\[\s*("(?:[^"\\]|\\.)*")\s*,\s*(\d+)(?:\s*,\s*("(?:[^"\\]|\\.)*"))?\s*\]/gu)].map(m => [JSON.parse(m[1]), Number(m[2])]);
    assert(entries.length > 0, "empty array: " + name);
    return entries;
  }
  const sources = Object.keys(dependencies).filter(p=>p.endsWith(".json")).map(path => ({path, bank: JSON.parse(source[path])}));
  const legacy = source["src/content/swedishListeningPath.ts"];
  const extension = source["src/content/swedishListeningExpansion20261112.ts"];
  const allIds = new Set();
  const result = {};
  const statistics = {};
  for (const mode of modes) {
    const prior = [...rows(legacy, mode === "sentence" ? "swedishSentenceCounts" : "swedishSyllableCounts"), ...rows(extension, mode === "sentence" ? "additionalSwedishSentences" : "additionalSwedishSyllables")];
    const previous = new Map();
    for (const [word, count] of prior) {
      const k = key(word);
      assert(!previous.has(k) || previous.get(k) === count, "conflicting legacy count: " + word);
      previous.set(k,count);
    }
    const seen = new Set();
    const tasks = [];
    const flags = [];
    for (const {path,bank} of sources) {
      for (const row of bank[mode] || []) {
        const {id, language, variant, spokenText, correctCount, spokenUnits} = row;
        assert(typeof id === "string" && id.startsWith("soundplay.sv."+mode+".candidate.") && !allIds.has(id), "duplicate/invalid ID: " + id);
        assert(language === "sv" && variant === mode, "wrong locale/mode: " + id);
        assert(typeof spokenText === "string" && !!normalize(spokenText), "empty prompt: " + id);
        assert(Number.isInteger(correctCount) && correctCount > 0, "bad count: " + id);
        assert(Array.isArray(spokenUnits) && spokenUnits.length === correctCount && spokenUnits.every(p=>typeof p==="string" && !!p.trim()), "bad units: " + id);
        assert(normalize(spokenUnits.join(mode === "sentence" ? " " : "")) === normalize(spokenText), "bad reconstruction: " + id);
        const k = key(spokenText);
        assert(!previous.has(k) && !seen.has(k), "duplicate prompt: " + id + " " + spokenText);
        allIds.add(id); seen.add(k);
        if (mode === "syllables" && spokenUnits.some(p=>!/[aeiouyåäö]/iu.test(p))) flags.push(id);
        tasks.push({id, spokenPrompt:spokenText, answer:correctCount, answerUnits:spokenUnits});
      }
    }
    assert(tasks.length === 500, "unexpected bank count: " + mode + " " + tasks.length);
    result[mode] = {schemaVersion:1,status:"pending-review",id:"sv-"+mode+"-source-20261119-20",language:"sv",mode,tasks};
    statistics[mode] = {candidateTasks:tasks.length,legacyDistinct:previous.size,expectedDistinctIfActivated:previous.size+tasks.length,syllableUnitsWithoutWrittenVowel:flags};
  }
  return {banks:result,statistics,assertions};
}
function rejectMutations(convert, sources, deps) {
  const path = Object.keys(deps).find(p=>p.endsWith("111-draft.json"));
  const tests = [
    b=>{b.sentence[0].language="fi";},
    b=>{b.sentence[0].correctCount++;},
    b=>{b.sentence[0].spokenUnits[0]="";},
    b=>{b.sentence[0].spokenUnits[0]="fel";},
    b=>{b.sentence[1].id=b.sentence[0].id;},
    b=>{Object.assign(b.sentence[1],{spokenText:b.sentence[0].spokenText,spokenUnits:b.sentence[0].spokenUnits,correctCount:b.sentence[0].correctCount});},
    b=>{Object.assign(b.sentence[1],{spokenText:"Hunden sover",spokenUnits:["Hunden","sover"],correctCount:2});},
    b=>{b.syllables.pop();}
  ];
  for (const mutate of tests) {
    const b=JSON.parse(sources[path]); mutate(b);
    let rejected=false;
    try{convert({...sources,[path]:JSON.stringify(b)},deps);}catch{rejected=true;}
    if(!rejected)throw Error("A negative mutation was accepted");
  }
  return tests.length;
}
const source = {};
for (const [path, expected] of Object.entries(deps)) {
  const bytes=fs.readFileSync(path);
  const sha=crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
  if(sha!==expected)throw Error("Changed source dependency: "+path+"; re-inventory, do not bypass");
  source[path]=bytes.toString("utf8");
}
const result=convert(source,deps);
for (const [mode,bank] of Object.entries(result.banks)) {
  const path="docs/content-review/sound-play-pending/sv-"+mode+"-registry-prep-20261126.json";
  const saved=JSON.parse(fs.readFileSync(path,"utf8"));
  if(JSON.stringify(saved)!==JSON.stringify(bank))throw Error("Pending bank differs: "+path);
}
console.log(JSON.stringify({statistics:result.statistics,assertions:result.assertions,negativeTests:rejectMutations(convert,source,deps)},null,2));
