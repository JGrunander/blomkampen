const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const draft = JSON.parse(fs.readFileSync(path.join(root, "src/content/soundPlay/sv-odd-onset-50-20261123-draft.json"), "utf8"));
const soundSource = fs.readFileSync(path.join(root, "src/content/swedishSoundPlayWords.ts"), "utf8");
const sourceBank = soundSource.split("export const soundPlayWords")[1].split("\n];")[0];
const symbolMap = new Map([...sourceBank.matchAll(/\[\s*"([^"]+)"\s*,\s*"([^"]+)"/gu)].map(m => [m[1], m[2]]));
test("50 separate Swedish oral odd-onset source prompts and no early activation", () => {
  assert.equal(draft.status, "draft-only-not-playable");
  assert.equal(draft.rows.length, 50);
  assert.equal(new Set(draft.rows.map(r => r.id)).size, 50);
  assert.equal(new Set(draft.rows.map(r => r.spokenWords.join("|"))).size, 50);
  assert.equal(new Set(draft.rows.map(r => r.answer)).size, 32);
  for(const row of draft.rows){
    assert.equal(row.locale, "sv-SE");
    assert.equal(row.mode, "oddOnset");
    assert.equal(row.visibleQuestion, "Vilket ord börjar annorlunda?");
    assert.equal(row.spokenWords.length, 3);
    assert.deepEqual(row.options, row.spokenWords);
    assert.equal(row.answer, row.spokenWords[2]);
    assert.equal(new Set(row.options).size, 3);
    assert.equal(new Set(row.pictureSymbols).size, 3);
    assert.notEqual(row.sharedInitialSound, row.oddInitialSound);
    assert.equal(row.playable, false);
    assert.equal(row.nativeSpeechApproved, false);
    assert.equal(row.pictureDeviceApproved, false);
    for(let i = 0; i < 3; i++){
      assert.equal(row.pictureSymbols[i], symbolMap.get(row.pictureKeys[i]));
      assert.equal(row.pictureKeys[i], row.spokenWords[i]);
    }
  }
});
test("The draft cannot silently turn into a runtime import",()=>{
  const source = fs.readFileSync(path.join(root, "src/pages/SwedishSoundPlay.tsx"),"utf8");
  assert.equal(source.includes("sv-odd-onset-50-20261123-draft"), false);
});
