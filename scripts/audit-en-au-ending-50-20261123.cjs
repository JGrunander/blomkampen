#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const bankPath = path.resolve(__dirname, '../src/content/soundPlay/en-au-ending-50-20261123-draft.json');
const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8'));
function check(d) {
  assert.equal(d.meta.status, 'isolated-unplayable-source-draft');
  assert.equal(d.entries.length, 50);
  const ids = new Set(), cues = new Set(), answers = new Set(), phonemes = new Map();
  const positions = [0,0,0];
  for (const e of d.entries) {
    assert.equal(ids.has(e.id), false, 'duplicate ID ' + e.id); ids.add(e.id);
    assert.equal(cues.has(e.cueWord.toLowerCase()), false, 'duplicate cue ' + e.cueWord); cues.add(e.cueWord.toLowerCase());
    assert.equal(answers.has(e.answer.toLowerCase()), false, 'duplicate answer ' + e.answer); answers.add(e.answer.toLowerCase());
    assert.equal(e.choices.length, 3);
    assert.equal(new Set(e.choices).size, 3);
    assert.equal(e.choices[e.correctPosition], e.answer);
    assert.equal(e.pictureChoices.length, 3);
    for (let i=0;i<3;i++) {
      assert.equal(e.pictureChoices[i].word, e.choices[i]);
      assert.ok(e.pictureChoices[i].imageConcept.length>=5);
      assert.equal(e.pictureChoices[i].imageAssetId, null);
      assert.equal(e.pictureChoices[i].pictureApproved, false);
    }
    assert.equal(e.distractorReview.length, 2);
    for (const w of e.distractorReview) {
      assert.notEqual(w.finalIPA, e.answerFinalIPA);
      assert.ok(e.choices.includes(w.word));
      assert.ok(w.whyIncorrect.includes(e.answerFinalIPA));
    }
    assert.equal(e.cueFinalIPA,e.answerFinalIPA);
    assert.equal(e.locale,'en-AU'); assert.equal(e.mode,'ending');
    assert.equal(e.playable,false); assert.equal(e.ttsVerified,false);
    assert.equal(e.nativePronunciationVerified,false);
    assert.equal(e.physicalDeviceVerified,false); assert.equal(e.audioClip,null);
    assert.ok(e.spokenPrompt.includes(e.cueWord));
    assert.equal(e.spokenPrompt.includes(e.answer),false);
    assert.equal(e.pictureChoices[e.correctPosition].word,e.answer);
    positions[e.correctPosition]++;
    phonemes.set(e.cueFinalIPA,(phonemes.get(e.cueFinalIPA)||0)+1);
  }
  assert.equal(phonemes.size,10);
  assert.ok([...phonemes.values()].every(n=>n===5));
  assert.ok(Math.max(...positions)-Math.min(...positions)<=1);
}
check(bank);
for (const mutate of [
 d=>{d.entries[1].id=d.entries[0].id},
 d=>{d.entries[0].answerFinalIPA='/d/'},
 d=>{d.entries[0].choices[1]=d.entries[0].choices[0]},
 d=>{d.entries[0].pictureChoices[0].imageAssetId='invented.png'},
 d=>{d.entries[0].playable=true},
 d=>{d.entries[0].distractorReview[0].finalIPA=d.entries[0].answerFinalIPA}
]) {
 const d=structuredClone(bank); mutate(d);
 assert.throws(()=>check(d));
}
console.log('PASS: 50 candidate entries, 10 final phonemes, 3 balanced answer positions, 6 mutation checks');
