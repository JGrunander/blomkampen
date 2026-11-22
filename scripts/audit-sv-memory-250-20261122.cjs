#!/usr/bin/env node
"use strict";
/**
 * Source-only QA for Swedish Bornholmslek listening memory (250 candidates).
 * No implication of playable, language/audio-approved or deployed exercises.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const dir = path.resolve(__dirname, "../src/content/soundPlay");
const names = [
  "sv-memory-next50-draft.json",
  "sv-memory-next50b-20261122-draft.json",
  "sv-memory-next50c-20261122-draft.json",
  "sv-memory-next50d-20261122-draft.json",
  "sv-memory-next50e-20261122-draft.json",
];
const docs = names.map(name => JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")));
const entries = docs.flatMap(doc => doc.entries);
const ids = new Set();
const contentSets = new Set();
const knownPictures = new Map();
const levels = { easy: 0, medium: 0, hard: 0 };
let assertions = 0;
function check(condition, message) {
  assertions++;
  assert(condition, message);
}
check(docs.every(doc => doc.meta.language === "sv" && doc.meta.mode === "memory"), "Locale/mode mismatch");
check(docs.every(doc => doc.entries.length === 50), "Each source block must contain 50 entries");
check(entries.length === 250, "Expected 200 source candidates");
for (let index = 0; index < entries.length; index++) {
  const entry = entries[index];
  const contentKey = [...entry.spokenSequence].sort((a, b) => a.localeCompare(b, "sv")).join("|");
  check(!ids.has(entry.id), "Repeated ID: " + entry.id);
  ids.add(entry.id);
  check(!contentSets.has(contentKey), "Shuffled/duplicate set: " + entry.id);
  contentSets.add(contentKey);
  check([2, 3].includes(entry.spokenSequence.length), "Bad sequence: " + entry.id);
  check(new Set(entry.spokenSequence).size === entry.spokenSequence.length, "Repeated word: " + entry.id);
  check(entry.correctAnswer === entry.spokenSequence[entry.correctPosition], "Wrong position: " + entry.id);
  check(entry.choices.length === 3 && new Set(entry.choices).size === 3, "Choices: " + entry.id);
  check(entry.choices.filter(word => word === entry.correctAnswer).length === 1, "Ambiguous answer: " + entry.id);
  check(entry.pictureChoices.length === 3, "Picture count: " + entry.id);
  check(entry.pictureChoices.every((pic, i) => pic.word === entry.choices[i]), "Picture label mismatch: " + entry.id);
  check(new Set(entry.pictureChoices.map(pic => pic.picture)).size === 3, "Picture glyph collision: " + entry.id);
  for (const pic of entry.pictureChoices) {
    if (knownPictures.has(pic.word)) {
      check(knownPictures.get(pic.word) === pic.picture, "Inconsistent image for " + pic.word);
    } else {
      knownPictures.set(pic.word, pic.picture);
    }
  }
  check(entry.distractorReview.length === 2, "Missing distractor review: " + entry.id);
  check(entry.distractorReview.every(item =>
    entry.choices.includes(item.word) && item.word !== entry.correctAnswer && !!item.reason),
    "Invalid distractor review: " + entry.id);
  check(!entry.visibleQuestion.toLocaleLowerCase("sv").includes(entry.correctAnswer.toLocaleLowerCase("sv")),
    "Answer leaks into question: " + entry.id);
  check(entry.spokenPrompt === entry.visibleQuestion + " " + entry.spokenSequence.join(". ") + ".",
    "Prompt not matching sequence: " + entry.id);
  check(entry.playable === false && entry.audiblePronunciationAccepted === false && entry.childPictureAccepted === false,
    "Unapproved exercise activated: " + entry.id);
  if (index >= 200) {
    const level = index < 220 ? "easy" : index < 240 ? "medium" : "hard";
    check(entry.difficulty === level, "Incorrect difficulty partition: " + entry.id);
    check(entry.spokenSequence.length === (level === "easy" ? 2 : 3), "Level sequence length: " + entry.id);
    check(entry.editorialFocus && entry.editorialFocus.length > 10, "Missing per-exercise focus: " + entry.id);
    levels[level]++;
  }
}
check(JSON.stringify(levels) === JSON.stringify({easy:20,medium:20,hard:10}), "New block mix");
check(docs[4].meta.importedIntoRuntime === false && docs[4].meta.playableTasksAdded === 0, "Draft release gate");
check(contentSets.size === 250, "Content uniqueness");
console.log(JSON.stringify({
  result: "passed", assertions, uniqueSourceSets: contentSets.size,
  newSourceSets: docs[3].entries.length, levels,
  uniquePictureLabels: knownPictures.size, newPlayable: 0,
}, null, 2));
