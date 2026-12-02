import { expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { gameText } from '../src/content/gameLocale';
import { formatHintText } from '../src/content/hintOrthography';
import type { ContentLanguage, ContentPackage } from '../src/content/validation';

const bank: ContentPackage = JSON.parse(readFileSync('src/content/published.json', 'utf8'));

export async function playReviewedWord(
  page: Page,
  language: ContentLanguage,
  conceptId: string,
  checkVagueClue: boolean,
) {
  const entry = bank.entries.find(row => row.language === language && row.conceptId === conceptId);
  const support = bank.entries.find(row => row.language === 'sv' && row.conceptId === conceptId);
  if (!entry || !support) throw new Error('Missing reviewed word or Swedish support for ' + conceptId);

  await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen', '1'));
  const search = new URLSearchParams({ lang: language, entry: entry.entryId, support: 'sv' });
  await page.goto('/?' + search, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('lang', language);
  const clue = page.locator('.game-hint-card p');
  await expect(clue).toContainText(formatHintText(support.hint, 'sv'));

  if (checkVagueClue) {
    if (!support.vagueHint) throw new Error('Missing Swedish vague clue for ' + conceptId);
    await page.getByRole('button', { name: gameText(language, 'Spelinställningar', 'Game settings', 'Подешавања игре'), exact: true }).click();
    await page.locator('[data-game-settings-overlay] .difficulty-settings-trigger').click();
    const settings = page.getByRole('dialog');
    await settings.getByRole('button', { name: gameText(language, 'Vaga', 'Vague', 'Нејасни'), exact: true }).click();
    await page.keyboard.press('Escape');
    await expect(clue).toContainText(formatHintText(support.vagueHint, 'sv'));
  }

  const answer = entry.acceptedAnswers[0];
  const keyboard = page.getByTestId('character-input');
  const pages = keyboard.getByTestId('character-pages');
  for (const letter of new Set(answer)) {
    if (!/\p{L}/u.test(letter)) continue;
    if (await pages.count()) {
      const previous = pages.getByRole('button').first();
      const next = pages.getByRole('button').last();
      while (await previous.isEnabled()) await previous.click();
      while (!(await keyboard.getByRole('button', { name: letter, exact: true }).count()) && await next.isEnabled()) {
        await next.click();
      }
    }
    await page.getByRole('button', { name: letter, exact: true }).click();
  }
  const result = page.getByRole('dialog');
  await expect(result.getByRole('heading', { level: 2 })).toBeVisible();
  await expect(result.getByText(answer, { exact: true })).toBeVisible();
}
