'use strict';
/**
 * Read-only audit of explicitly authored clue translations in ordinary Blomkampen.
 * A hit is a review candidate, not an automatic content correction.
 * This does not inspect fallback via equivalentEntry or sound-play banks.
 */
const fs = require('node:fs');
const path = require('node:path');

const escapeRegex = value => value.replace(/[.*+?^{}$()|[\]\\]/g, '\\$&');
const lexicalLength = value => [...value].filter(c => /[\p{L}\p{N}]/u.test(c)).length;
// Match the apostrophe shapes accepted by French answer input without removing accents.
const normalizeClueOrthography = value => value.normalize('NFC').replace(/[’‘ʼ＇]/gu, "'");

function exactAnswerInText(text, answer) {
  if (typeof text !== 'string' || typeof answer !== 'string' || !answer.trim()) return false;
  const normalizedAnswer = normalizeClueOrthography(answer).trim();
  const normalizedText = normalizeClueOrthography(text);
  const escaped = escapeRegex(normalizedAnswer).replace(/\s+/g, '\\s+');
  return new RegExp('(?:^|[^\\p{L}\\p{N}])' + escaped + '(?=$|[^\\p{L}\\p{N}])', 'iu').test(normalizedText);
}

function auditExplicitCrossLanguageClues(bank, options = {}) {
  const minAnswerLetters = options.minAnswerLetters ?? 5;
  if (!bank || !Array.isArray(bank.entries)) throw new TypeError('Expected a content bank with entries');
  let publishedEntries = 0;
  let checkedTranslatedPairs = 0;
  let checkedTexts = 0;
  const hits = [];
  for (const entry of bank.entries) {
    if (entry.reviewStatus !== 'published') continue;
    publishedEntries++;
    const answers = [...new Set((entry.acceptedAnswers || []).filter(a =>
      typeof a === 'string' && lexicalLength(a) >= minAnswerLetters))];
    for (const [clueLanguage, pair] of Object.entries(entry.hintTranslations || {})) {
      if (clueLanguage === entry.language || !pair || typeof pair !== 'object') continue;
      checkedTranslatedPairs++;
      for (const kind of ['hint', 'vagueHint']) {
        if (typeof pair[kind] !== 'string') continue;
        checkedTexts++;
        for (const answer of answers) {
          if (exactAnswerInText(pair[kind], answer)) {
            hits.push({entryId: entry.entryId, wordLanguage: entry.language,
              clueLanguage, kind, answer, clue: pair[kind]});
          }
        }
      }
    }
  }
  return {scope: 'published entries; explicit cross-language hintTranslations only',
    minAnswerLetters, publishedEntries, checkedTranslatedPairs, checkedTexts, hits};
}

if (require.main === module) {
  const file = path.join(__dirname, '../src/content/published.json');
  if (!fs.existsSync(file)) {
    console.error('Missing generated bank. Run npm run content:build before this read-only audit.');
    process.exitCode = 2;
  } else {
    const report = auditExplicitCrossLanguageClues(JSON.parse(fs.readFileSync(file, 'utf8')));
    console.log(JSON.stringify(report, null, 2));
    // This is an editorial review report. A hit must not unexpectedly fail the build.
  }
}

module.exports = { exactAnswerInText, auditExplicitCrossLanguageClues };
