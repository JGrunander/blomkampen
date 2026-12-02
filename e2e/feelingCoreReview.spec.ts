import { test } from '@playwright/test';
import { playReviewedWord } from './ordinaryReview';

const pairs=[['sv','tired'],['en','happy'],['sr','angry'],['de','happy'],['es','hungry'],['fr','thirsty'],['zh-Hans','brave'],['ja','angry'],['ko','thirsty']] as const;

for (const [language, key] of pairs) {
  test('reviewed feeling is solvable with a Swedish support clue: ' + language, async ({ page }) => {
    await playReviewedWord(page, language, 'shared.feeling.' + key, true);
  });
}
