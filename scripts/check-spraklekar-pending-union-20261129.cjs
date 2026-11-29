// Pending-source identity audit, never writes approved-banks or starts CI.
// Run from repo root: node scripts/check-spraklekar-pending-union-20261129.cjs
// Scope: projected registry keys, not full loader, runtime QA or bank approval.
const fs=require("node:fs"),crypto=require("node:crypto"),assert=require("node:assert/strict");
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
  ],
  [
    "src/content/soundPlay/pending-review/sv-rhyme-pr53-supplement-20261128.json",
    "1b6232f4e4707929181c140583d2fa57a601be22",
    16
  ],
  [
    "src/content/soundPlay/pending-review/sv-rhyme-pr57-supplement-20261128.json",
    "d94d5ca5933de8856a6c659ec63a5e40e4548636",
    7
  ],
  [
    "src/content/soundPlay/pending-review/sv-ending-pr57-registry-prep-20261128.json",
    "3998fc53d026d8c938d4b30056bffdd6e4747c63",
    65
  ],
  [
    "src/content/soundPlay/pending-review/sv-oddOnset-older-source-registry-prep-20261128.json",
    "a2b5cc0e08f2143564381d0d25a7410c74873f44",
    59
  ],
  [
    "src/content/soundPlay/pending-review/sv-removePart-pr53-supplement-20261128.json",
    "fc4718e4c0438d37d4b061f54618bc845a3daea6",
    7
  ],
  [
    "src/content/soundPlay/pending-review/sv-removePart-registry-prep-20261128.json",
    "e4dff1f5d8408f0795c2e5f0f50af0d188ff77e7",
    186
  ],
  [
    "src/content/soundPlay/pending-review/sv-compounds-pr57-supplement-20261128.json",
    "29ae550bb34b26c039aedf1723b294b385d6b459",
    2
  ],
  [
    "src/content/soundPlay/pending-review/fi-removePart-pr97-held-replacements-20261128.json",
    "60478339b5201539c9faf956b651663a6b0efebc",
    2
  ],
  [
    "src/content/soundPlay/pending-review/sv-ending-held-rn-replacements-20261128.json",
    "d94f59cc9d55e46c00ffd50cdfb657df0200b9af",
    2
  ],
  [
    "src/content/soundPlay/pending-review/sv-ending-pr57-held-replacements-20261128.json",
    "ec44fac645e5cbf52825ee28feaabb8a6b839d23",
    11
  ],
  [
    "src/content/soundPlay/pending-review/sv-rhyme-held-replacements-20261128.json",
    "90462ad83b7ac44582294678a6606658943e3753",
    9
  ],
  [
    "src/content/soundPlay/pending-review/en-AU-oddOnset-pr215-registry-prep-20261128.json",
    "ac94729a9eb2f6d7c0cdbfac869141d092de381d",
    39
  ]
];
function read(path,sha){const raw=fs.readFileSync(path);assert.equal(crypto.createHash("sha1").update("blob "+raw.length+"\0").update(raw).digest("hex"),sha,"Changed source: "+path);return raw.toString("utf8");}
const reg=read("src/content/soundPlayBankRegistry.ts","387e44eb1f618295cd6aa5807f421f3014b2d144");
const keyCode=reg.slice(reg.indexOf("function normalizeSoundPlayText"),reg.indexOf("function soundPlayCountMatches")).replaceAll(": string","")+reg.slice(reg.indexOf("export function soundPlayBankKey"),reg.indexOf("export function soundPlayBankRounds")).replace("export function","function").replace(": SoundPlayRound","").replace("fallbackStage?: string","fallbackStage");
const bankKey=Function(keyCode+";return soundPlayBankKey")();
const ids=new Map(),keys=new Map(),sets=new Set(),counts={};
for(const [path,sha,count] of bankPins){
 const b=JSON.parse(read(path,sha));assert.equal(b.status,"pending-review");assert.equal(b.tasks.length,count);
 for(const t of b.tasks){
  const stage=b.mode==="blend"?"compounds":b.mode;
  const q=t.sequence?.join(" … ")??(stage==="oddOnset"?t.options.join(" … "):stage==="removePart"?t.compoundWord:t.spokenPrompt);
  const meta={stage,taps:typeof t.answer==="number"?t.answer:undefined,oralPrompt:!["oddOnset","memory","removePart"].includes(stage)?q:undefined,compoundWord:t.compoundWord,removedPart:t.removedPart,position:t.position,clip:t.clip};
  const k=JSON.stringify([b.language,bankKey([q??"",String(t.answer),t.options??[],meta])]);
  assert(!ids.has(t.id),"Repeated ID: "+t.id);ids.set(t.id,path);
  assert(!keys.has(k),"Repeated key: "+t.id+" / "+keys.get(k));keys.set(k,t.id);
  if(t.sequence){const set=JSON.stringify([b.language,t.sequence.map(w=>w.normalize("NFC").trim().toLowerCase()).sort()]);assert(!sets.has(set),"Permuted memory set: "+t.id);sets.add(set);}
  const mode=b.language+"/"+b.mode;counts[mode]=(counts[mode]??0)+1;
 }
}
assert.equal(ids.size,2144);assert.equal(keys.size,2144);assert.equal(sets.size,250);
console.log(JSON.stringify({scope:"pending key projection only; not new, accepted or playable",ids:ids.size,keys:keys.size,memorySets:sets.size,counts},null,2));
