import { test } from '@playwright/test';
import { playReviewedWord } from './ordinaryReview';

const pairs=[['sv','bus-driver'],['en','firefighter'],['sr','farmer'],['de','firefighter'],['es','farmer'],['fr','bus-driver'],['zh-Hans','journalist'],['ja','journalist'],['ko','journalist']] as const;

for (const [language, key] of pairs) {
  test('reviewed job has Swedish support clues and a solvable native answer: ' + language, async ({ page }) => {
    await playReviewedWord(page, language, 'subject.job.' + key, false);
  });
}
