#!/usr/bin/env node
// Source-only QA for en-AU counting/clapping draft. Run from repository root.
// This does NOT assert phonetic, TTS, image, web, or iPad acceptance.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const load = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const draft = load('src/content/soundPlay/en-au-oral-20261123-draft.json');
const base = load('src/content/englishListeningPath.json');
const expansion = fs.readFileSync(path.join(root, 'src/content/englishListeningExpansion20261112.ts'), 'utf8');
const [sentenceExpansion,syllableExpansion=''] = expansion.split('export const additionalEnglishSyllables');
const norm = s => s.toLowerCase().replace(/[.!?]/g,'').trim();
const originalSentences = new Set(base.sentences.map(([s]) => norm(s)));
const originalSyllables = new Set(base.syllables.map(([s]) => norm(s)));
const sentences = draft.sentenceTasks;
const syllables = draft.syllableTasks;

test('the two draft groups are source-only and reach the 50/50 editorial milestone', () => {
  assert.ok(sentences.length >= 50);
  assert.ok(syllables.length >= 50);
  assert.equal(draft.counts.newSentenceDrafts, sentences.length);
  assert.equal(draft.counts.newSyllableDrafts, syllables.length);
  assert.equal(draft.counts.newPlayable, 0);
  assert.equal(draft.playableTasks, 0);
  assert.equal(draft.published, false);
});
test('all IDs are unique and no draft is mislabelled as playable', () => {
  const ids = new Set();
  for (const task of [...sentences, ...syllables]) {
    assert.ok(!ids.has(task.id), task.id);
    ids.add(task.id);
    assert.equal(task.locale, 'en-AU');
    assert.equal(task.sourceOnly, true);
    assert.equal(task.playable, false);
    assert.equal(task.realVoiceApproved, false);
  }
});
test('sentences preserve explicitly authored word boundaries and natural unpunctuated prompts', () => {
  const seen = new Set();
  for (const task of sentences) {
    assert.equal(task.mode,'sentence');
    assert.equal(task.words.join(' '),task.spoken);
    assert.equal(task.count,task.words.length);
    assert.match(task.spoken,/^[A-Z][a-zA-Z ]+$/);
    assert.ok(task.words.length >= 3 && task.words.length <= 12);
    assert.ok(!originalSentences.has(norm(task.spoken)),task.spoken);
    assert.ok(!sentenceExpansion.includes(JSON.stringify(task.spoken)),task.spoken);
    assert.ok(!seen.has(norm(task.spoken)),task.spoken);
    seen.add(norm(task.spoken));
  }
  assert.ok(new Set(sentences.map(t=>t.count)).size >= 5);
});
test('syllable segment sources are written exactly once and recompose to the target spelling', () => {
  const seen = new Set();
  for (const task of syllables) {
    assert.equal(task.mode,'syllables');
    assert.equal(task.proposedParts.join(''),task.word);
    assert.equal(task.count,task.proposedParts.length);
    assert.ok(task.count >= 2 && task.count <= 5);
    assert.ok(!originalSyllables.has(norm(task.word)),task.word);
    assert.ok(!syllableExpansion.includes(JSON.stringify(task.word)),task.word);
    assert.ok(!seen.has(norm(task.word)),task.word);
    assert.equal(task.phonologyApproved,false);
    seen.add(norm(task.word));
  }
});
test('both readiness gates and asset counts remain honestly open', () => {
  const a=draft.acceptance;
  for(const field of ['actualEnAUTTSListened','nativePronunciationApproved','semanticAndAgeReviewFinalized','appVitest','typescriptBuild','cloudflareProduction','browser','physicalIPad']) {
    assert.equal(a[field],false,field);
  }
  assert.equal(draft.newApprovedAudioClips,0);
  assert.equal(draft.newImageAssets,0);
  assert.equal(draft.status,'UNACTIVATED_SOURCE_DRAFT');
});
