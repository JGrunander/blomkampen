import { expect, type Page } from '@playwright/test';

export async function expectWin(page: Page, answer: string) {
  const result = page.getByTestId('game-result');
  await expect(result).toBeVisible();
  await expect(result).toHaveAttribute('data-outcome', 'won');
  await expect(result.getByTestId('game-result-word')).toHaveText(answer);
  await expect(result.getByTestId('game-result-next')).toBeEnabled();
}

export async function openSettings(page: Page) {
  const trigger = page.getByTestId('game-settings-trigger');
  await expect(trigger).toBeVisible();
  if (await trigger.getAttribute('aria-expanded') !== 'true') await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
}

export async function openDifficulty(page: Page) {
  await openSettings(page);
  await page.getByTestId('difficulty-settings-trigger').click();
  await expect(page.getByTestId('hint-difficulty-hard')).toBeVisible();
}

export async function chooseLanguage(page: Page, kind: 'plain' | 'crayon', name: string) {
  await page.locator('[data-flag-style="'+kind+'"]').getByRole('button').click();
  await page.locator('[data-language-menu="'+kind+'"]').getByRole('button',{name,exact:true}).click();
}
