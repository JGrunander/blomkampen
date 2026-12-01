import { test } from '@playwright/test';
import { playReviewedWord } from './ordinaryReview';

const pairs=[['sv','lonely'],['en','proud'],['sr','nervous'],['de','excited'],['es','excited'],['fr','proud'],['zh-Hans','excited'],['ja','proud'],['ko','lonely']] as const;

for (const [language, key] of pairs) {
  test('feeling has both Swedish clue levels and a solvable native answer: ' + language, async ({ page }) => {
    await playReviewedWord(page, language, 'shared.feeling.' + key, true);
  });
}
