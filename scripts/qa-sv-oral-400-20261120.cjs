#!/usr/bin/env node
"use strict";
// Bornholmslek: reproducible source-only QA. Does NOT approve phonology/TTS,
// actual browser or device layouts, or make any draft exercise playable.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const rd = p => fs.readFileSync(path.join(root, p), "utf8");
const draftFiles = [
 "sv-oral-20261119-111-draft.json",
 "sv-oral-sentences-next40-20261119-draft.json",
 "sv-oral-syllables-next49-20261119-draft.json",
 "sv-oral-next100-20261120-draft.json",
 "sv-oral-next100b-20261120-draft.json",
 "sv-oral-next100c-20261120-draft.json",
 "sv-oral-next100d-20261120-draft.json",
 "sv-oral-next100e-20261120-draft.json",
 "sv-oral-next100f-20261120-draft.json",
];
const banks = {sentence: [], syllables: []};
const normalized = s => s.normalize("NFC").trim().toLocaleLowerCase("sv");
for (const file of draftFiles) {
 const data = JSON.parse(rd("src/content/soundPlay/" + file));
 if (data.status !== "draft-not-integrated") throw Error(file + ": unsafe status");
 for (const type of Object.keys(banks))
  for (const row of data[type] || []) banks[type].push({row, file});
}
function sourceRows(text, symbol) {
 const at = text.indexOf("export const " + symbol);
 if (at < 0) throw Error("Cannot locate " + symbol);
 const tail = text.slice(at);
 const stop = tail.indexOf("];");
 if (stop < 0) throw Error("Unclosed " + symbol);
 return [...tail.slice(0, stop).matchAll(/\[\s*"([^"]+)"\s*,\s*\d+\s*[,|\]]/gu)]
   .map(m => normalized(m[1]));
}
const base = rd("src/content/swedishListeningPath.ts");
const extra = rd("src/content/swedishListeningExpansion20261112.ts");
const active = {
 sentence: [
  ...sourceRows(base, "swedishSentenceCounts"),
  ...sourceRows(extra, "additionalSwedishSentences")
 ],
 syllables: [
  ...sourceRows(base, "swedishSyllableCounts"),
  ...sourceRows(extra, "additionalSwedishSyllables")
 ],
};
let checks = 0;
const verify = (ok, msg) => { checks++; if (!ok) throw Error(msg); };
verify(active.sentence.length === 132, "Sentence baseline changed; re-inventory actual main");
verify(active.syllables.length === 138, "Syllable baseline changed; re-inventory actual main");
for (const type of Object.keys(banks)) {
 const ids = new Set(), words = new Set(), activeTexts = new Set(active[type]);
 verify(banks[type].length === 500, type + ": expected 500 independent drafts");
 for (const {row, file} of banks[type]) {
  verify(row.id.startsWith("soundplay.sv." + type + ".candidate."), file + ": bad ID " + row.id);
  verify(!ids.has(row.id), type + ": duplicate ID " + row.id);
  ids.add(row.id);
  const word = normalized(row.spokenText);
  verify(!words.has(word), type + ": duplicate candidate " + word);
  verify(!activeTexts.has(word), type + ": already active " + word);
  words.add(word);
  verify(row.language === "sv" && row.variant === type, row.id + ": wrong locale/type");
  verify(row.nativeSpeechApproved === false && row.playable === false, row.id + ": unsafe release status");
  verify(row.newAudioClips === 0 && row.newPictureAssets === 0, row.id + ": unverified media count");
  verify(Array.isArray(row.spokenUnits) && row.spokenUnits.length === row.correctCount, row.id + ": count mismatch");
  verify(row.spokenUnits.every(s => typeof s === "string" && s.trim().length && !/\s/u.test(s)), row.id + ": invalid segment");
  verify(normalized(row.spokenUnits.join(type === "sentence" ? " " : "")) === word, row.id + ": cannot reconstruct target");
  if (type === "syllables") {
   // A visual clap piece with no Swedish vowel cannot represent a normal
   // standalone Swedish syllable. This is a negative source-structure guard,
   // NOT approval of the actual phoneme boundary or sv-SE TTS.
   verify(row.spokenUnits.every(unit => /[aeiouyåäö]/iu.test(unit)),
     row.id + ": proposed clap piece without a vowel");
   // Guard against visually splitting Swedish ck (one /k/ grapheme), as in nyc|kel.
   // This is orthographic QA only; genuine phonology and TTS require separate review.
   verify(!row.spokenUnits.some((unit,i,parts) => i+1 < parts.length && /c$/iu.test(unit) && /^k/iu.test(parts[i+1])), row.id + ": splits ck grapheme");
  }
  verify(Number.isInteger(row.correctCount) && row.correctCount >= 1 && row.correctCount <= 6, row.id + ": invalid count");
 }
 verify(ids.size === 500 && words.size === 500, type + ": missing unique IDs/targets");
 const sequence = [...ids].map(id => Number(id.split(".").at(-1))).sort((a,b) => a - b);
 verify(sequence.every((x,i) => x === i+1), type + ": missing candidate index");
}
// Strict-prefix redundancy guard. A shorter complete target followed by
// extra words is not automatically a separate self-standing exercise; this
// source-only check prevents seven reviewed near-repetitions from returning.
// It is NOT a measure of independent pedagogical or phonological acceptance.
const sentenceTokens = banks.sentence.map(({row}) =>
  normalized(row.spokenText).split(/\s+/u));
const prefixOf = (a,b) =>
  a.length < b.length && a.every((token,index) => token === b[index]);
const prefixConflicts=[];
for(let i=0;i<sentenceTokens.length;i++)
 for(let j=i+1;j<sentenceTokens.length;j++)
  if(prefixOf(sentenceTokens[i],sentenceTokens[j]) ||
     prefixOf(sentenceTokens[j],sentenceTokens[i]))
    prefixConflicts.push([banks.sentence[i].row.id,banks.sentence[j].row.id]);
verify(prefixConflicts.length===0, "Strict-prefix redundancy guard: "+
  JSON.stringify(prefixConflicts));

// Editorial rechecks are source-level only; never imply TTS/native acceptance.
for (const [id, expected] of [
 ["soundplay.sv.sentence.candidate.076","Kaninen äter morot"],
 ["soundplay.sv.sentence.candidate.107","Snöret fastnar"],
 ["soundplay.sv.sentence.candidate.109","Barnet klipper"],
 ["soundplay.sv.sentence.candidate.175","Pojken viker sitt papper"],
 ["soundplay.sv.sentence.candidate.305","Myran klättrar"],
 ["soundplay.sv.sentence.candidate.317","Gräset svajar"],
 ["soundplay.sv.sentence.candidate.343","Flickan sparkar bollen försiktigt"],
 ["soundplay.sv.sentence.candidate.379","Hundvalpen dricker vatten efter promenaden"],
 ["soundplay.sv.sentence.candidate.393","På morgonen lyser solen genom fönstret"],
 ["soundplay.sv.sentence.candidate.437","Björnen hittar honung"],
 ["soundplay.sv.sentence.candidate.427","Mormor skalar äpplen"],
 ["soundplay.sv.sentence.candidate.431","Hunden skakar pälsen"],
 ["soundplay.sv.sentence.candidate.435","Pappa planterar potatis"],
 ["soundplay.sv.sentence.candidate.474","Pojken knyter skorna före skolan"],
 ["soundplay.sv.sentence.candidate.111","Jag matar guldfisken"],
 ["soundplay.sv.sentence.candidate.130","Vi sjunger glada sånger"],
 ["soundplay.sv.sentence.candidate.174","Barnet letar efter skatten"],
 ["soundplay.sv.sentence.candidate.177","Läraren sjunger med barnen"],
 ["soundplay.sv.sentence.candidate.181","Jag stoppar nyckeln i fickan"],
 ["soundplay.sv.sentence.candidate.211","Vi gräddar våfflor"],
 ["soundplay.sv.sentence.candidate.228","En igelkott letar maskar"],
 ["soundplay.sv.sentence.candidate.261","Jag vässar pennan"],
 ["soundplay.sv.sentence.candidate.332","Skolbussen kör iväg"],
 ["soundplay.sv.sentence.candidate.337","Fågeln kvittrar glatt"],
 ["soundplay.sv.sentence.candidate.338","Barnet staplar böcker"],
 ["soundplay.sv.sentence.candidate.428","Farfar rensar ogräs"],
 ["soundplay.sv.sentence.candidate.433","Jag ritar cirklar"],
 ["soundplay.sv.sentence.candidate.458","Jag fiskar med morfar"],
 ["soundplay.sv.sentence.candidate.020","Ugglan jagar möss"],
 ["soundplay.sv.sentence.candidate.106","Vågen skummar"],
 ["soundplay.sv.sentence.candidate.108","Geten hoppar"],
 ["soundplay.sv.sentence.candidate.153","Räkan sprattlar"],
 ["soundplay.sv.sentence.candidate.157","Fjädern dalar"],
 ["soundplay.sv.sentence.candidate.159","Isbjörnen dyker"],
 ["soundplay.sv.sentence.candidate.208","Getingen landar"],
 ["soundplay.sv.sentence.candidate.257","Pennan rullar"],
 ["soundplay.sv.sentence.candidate.301","Skatan pickar"],
 ["soundplay.sv.sentence.candidate.302","Rådjuret skuttar"],
 ["soundplay.sv.sentence.candidate.307","Spaden glänser"],
 ["soundplay.sv.sentence.candidate.309","Pojken trummar"],
 ["soundplay.sv.sentence.candidate.313","Roboten dansar"],
 ["soundplay.sv.sentence.candidate.403","Hjulet lossnar"],
 ["soundplay.sv.sentence.candidate.406","Farfar nyser"],
 ["soundplay.sv.sentence.candidate.410","Spöket viskar"],
 ["soundplay.sv.sentence.candidate.415","Tomten skyndar"],
 ["soundplay.sv.sentence.candidate.420","Svanen flyger"],
]) {
 const candidate=banks.sentence.find(item=>item.row.id===id)?.row;
 verify(Boolean(candidate), "Missing editorially revised phrase: "+id);
 verify(candidate?.spokenText===expected && candidate?.spokenUnits.join(" ")===expected,
   "Oral text/segments diverged for "+id);
 verify(candidate?.nativeSpeechApproved===false && candidate?.playable===false,
   "Editorial source change must not activate "+id);
}
// Regression: the word "kikärtor" is kik + ärtor. The visual beat line
// must not move the final k of "kik" into the next syllable ("ki|kär").
// This checks an authored display boundary, NOT native TTS acceptance.
const chickpeas=banks.syllables.find(({row})=>row.id==="soundplay.sv.syllables.candidate.274")?.row;
verify(chickpeas?.spokenText==="kikärtor", "Kikärtor target changed");
verify(chickpeas?.spokenUnits.join("|")==="kik|är|tor", "Wrong kikärtor clap boundary");
verify(chickpeas?.playable===false && chickpeas?.nativeSpeechApproved===false,
  "Source-only correction must not activate gameplay");

console.log("Source QA: 1000 independent Swedish draft targets, " + checks + " checks, no structural failures.");
console.log("Only source structure verified. Native pronunciation, actual TTS, React/Vitest, build and devices remain OPEN.");
