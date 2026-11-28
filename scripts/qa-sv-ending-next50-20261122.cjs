#!/usr/bin/env node
"use strict";
/**
 * Structural source-only check for the 50 draft final-sound tasks.
 * This is NOT a TTS/listening, child-image, browser, physical-iPad,
 * runtime, TypeScript or production-acceptance test.
 * Run from repo root: node --test scripts/qa-sv-ending-next50-20261122.cjs
 */
const assert = require("node:assert/strict");
const {test} = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = rel => fs.readFileSync(path.join(root, rel), "utf8");
const bank = JSON.parse(read("src/content/soundPlay/sv-ending-next50-20261122-draft.json"));
const source = read("src/content/swedishSoundPlayWords.ts");
const photoBank = source.slice(source.indexOf("export const soundPlayWords"), source.indexOf("export type SoundPlayRound"));
const pictures = {};
for (const found of photoBank.matchAll(/\[\s*"([^"]+)"\s*,\s*"([^"]+)"(?:\s*,\s*"[^"]+")?\s*\]/gu)) {
  pictures[found[1]] = found[2];
}
const phonemes = {};
for (const found of read("src/content/swedishFinalSounds.ts").matchAll(/([a-zåäö]+):'([^']+)'/gu)) {
  phonemes[found[1]] = found[2];
}
Object.assign(phonemes, {
  "båt":"t", "traktor":"r", "dator":"r", "helikopter":"r",
  "byxor":"r", "skidor":"r", "tiger":"r", "säng":"ŋ",
  "ballong":"ŋ", "ring":"ŋ", "tand":"d", "bröd":"d",
  "groda":"a", "panda":"a", "fluga":"a", "krabba":"a",
  "gurka":"a",
});
const previousSources = read("src/content/swedishListeningPath.ts") +
  read("src/content/swedishFinalSoundExpansion20261117.ts");
const previousCueWords = new Set([...previousSources.matchAll(
  /Vilket ord slutar med samma ljud som ([^?"]+)\?/gu
)].map(m => m[1].toLowerCase()));
for (const row of bank.entries) phonemes[row.cueWord] = row.cueFinalPhoneme;
test("draft count, gate and source separation", () => {
  assert.equal(bank.meta.newSourceBaseTasks, 50);
  assert.equal(bank.meta.newPlayableBaseTasks, 0);
  assert.equal(bank.entries.length, 50);
  assert.ok(Object.keys(pictures).length >= 250);
});
const seen = new Set();
for (const [index, row] of bank.entries.entries()) {
  test("source-only Swedish final-sound candidate " + row.id, () => {
    assert.equal(row.id, "sv-ending-20261122-" + String(index + 51).padStart(3, "0"));
    assert.equal(row.language, "sv");
    assert.equal(row.mode, "ending");
    assert.equal(row.visibleQuestion, "Vilket ord slutar med samma ljud?");
    assert.equal(row.spokenPrompt, "Vilket ord slutar med samma ljud som " + row.cueWord + "?");
    assert.ok(!row.visibleQuestion.includes(row.cueWord));
    assert.ok(!previousCueWords.has(row.cueWord), "reuses an earlier cue");
    assert.ok(!seen.has(row.cueWord), "duplicate cue"); seen.add(row.cueWord);
    assert.equal(row.choices.length, 3);
    assert.equal(new Set(row.choices).size, 3);
    assert.equal(row.pictureChoices.length, 3);
    assert.equal(row.choices[row.correctPosition], row.answer);
    assert.equal(phonemes[row.answer], row.cueFinalPhoneme);
    assert.equal(row.answerFinalPhoneme, row.cueFinalPhoneme);
    const imageKeys = row.pictureChoices.map((p, i) => {
      assert.equal(p.word, row.choices[i]);
      assert.ok(pictures[p.word], "missing image " + p.word);
      assert.equal(p.picture, pictures[p.word]);
      return p.picture.replace(/\uFE0F/g, "");
    });
    assert.equal(new Set(imageKeys).size, 3, "ambiguous pictured choices");
    assert.equal(row.distractorReview.length, 2);
    for (const d of row.distractorReview) {
      assert.ok(row.choices.includes(d.word));
      assert.notEqual(d.word, row.answer);
      assert.equal(d.finalPhoneme, phonemes[d.word]);
      assert.notEqual(d.finalPhoneme, row.cueFinalPhoneme);
      assert.ok(d.whyIncorrect && d.whyIncorrect.length > 10);
    }
    assert.equal(row.clip, null);
    assert.equal(row.playable, false);
    assert.equal(row.nativeSpeechApproved, false);
    assert.equal(row.childPictureApproved, false);
  });
}
