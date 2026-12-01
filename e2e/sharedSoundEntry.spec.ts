import { test, expect, type Page } from '@playwright/test';
import { objectSoundRounds, objectSoundCopy } from '../src/content/objectSoundPlay';

type Locale = 'sv' | 'en';

// Observe successful playback without replacing the real HTML media operation.
// This is browser/clip QA, not native-speaker or physical audio acceptance.
async function prepare(page: Page) {
  await page.route('https://ipapi.co/json/', route => route.fulfill({
    json: { country_code: 'SE' }, headers: { 'Access-Control-Allow-Origin': '*' },
  }));
  await page.addInitScript(() => {
    localStorage.setItem('blomkampen.audioIntroSeen', '1');
    localStorage.setItem('blomkampen.hideSizeText', '1');
    const events: string[] = [];
    Object.defineProperty(window, '__soundEntryPlayed', { value: events });
    const realPlay = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const source = this.currentSrc || this.src;
      return realPlay.call(this).then(() => { events.push(source); });
    };
  });
}
async function setLanguage(page: Page, locale: Locale) {
  const section = page.locator('[data-sound-play]');
  const wanted = locale === 'sv' ? 'Svenska' : 'English';
  if (await section.getAttribute('lang') !== locale) {
    await page.locator('.language-flag-selector').getByRole('button').click();
    await page.getByRole('button', { name: wanted, exact: true }).click();
  }
  await expect(section).toHaveAttribute('lang', locale);
}
async function selectListening(page: Page) {
  const settings = page.locator('[data-game-settings-overlay]').locator('..').locator('button[aria-expanded]').first();
  // The full and shared profiles both use the same settings toggle.
  await settings.click();
  await page.locator('[data-game-settings-overlay] .bornholm-mode-trigger').click();
  await page.locator('[data-practice-mode="listen"]').click();
  await expect(page.locator('[data-sound-play]')).toHaveAttribute('data-answer-kind', 'pictures');
}
async function playAndSolve(page: Page, locale: Locale) {
  const section = page.locator('[data-sound-play]');
  const bank = objectSoundRounds(locale);
  const eventCount = () => page.evaluate(() => (window as unknown as {__soundEntryPlayed: string[]}).__soundEntryPlayed.length);
  const before = await eventCount();
  await section.getByRole('button', { name: objectSoundCopy[locale].play, exact: true }).click();
  await expect.poll(eventCount, { timeout: 15000 }).toBeGreaterThan(before);
  const source = await page.evaluate(() => (window as unknown as {__soundEntryPlayed: string[]}).__soundEntryPlayed.at(-1)!);
  const name = new URL(source).pathname.split('/').at(-1)!;
  const round = bank.find(row => {
    const clip = row[3]?.clip;
    return clip && (name === clip + '.mp3' || name.startsWith(clip + '-'));
  });
  expect(round, 'played recording must map to a real existing bank question').toBeDefined();
  const answers = section.locator('.sound-play-picture-card');
  await expect(answers).toHaveCount(round![2].length);
  await expect(answers.filter({ hasText: round![1] })).toHaveCount(1);
  // Check all alternatives against the source rather than relying on card order.
  for (const label of round![2]) {
    await expect(section.getByRole('button', { name: label, exact: true })).toBeVisible();
  }
  const wrong = round![2].find(label => label !== round![1])!;
  await section.getByRole('button', { name: wrong, exact: true }).click();
  await expect(section.getByText(locale === 'sv' ? 'Försök igen' : 'Try again', { exact: true })).toBeVisible();
  await section.getByRole('button', { name: round![1], exact: true }).click();
  await expect(answers.filter({ has: page.locator('svg.lucide-check') })).toHaveCount(1);
  await expect(answers.filter({ has: page.locator('svg.lucide-check') })).toContainText(round![1]);
  await section.getByRole('button', { name: locale === 'sv' ? 'Nästa' : 'Next game', exact: true }).click();
  await expect(answers.filter({ has: page.locator('svg.lucide-check') })).toHaveCount(0);
  await expect(section).toHaveAttribute('lang', locale);
  return round![3]!.clip;
}

for (const viewport of [{ width: 390, height: 844 }, { width: 1180, height: 820 }]) {
  test(`shared Språklekar starts, plays and changes language at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await prepare(page);
    await page.goto('/dela');
    await page.getByRole('link', { name: /Språklekar/ }).click();
    await expect(page).toHaveURL(/\/dela\/spraklekar$/);
    await expect(page.locator('.word-game-shell')).toHaveAttribute('data-game-mode', 'sound');
    await setLanguage(page, 'sv');
    await selectListening(page);
    const first = await playAndSolve(page, 'sv');
    expect(await playAndSolve(page, 'sv')).not.toBe(first);
    await setLanguage(page, 'en');
    await selectListening(page);
    await playAndSolve(page, 'en');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
    await page.getByRole('link', { name: 'Byt spelläge' }).click();
    await expect(page).toHaveURL(/\/dela$/);
    await expect(page.getByRole('link', { name: /Alla ord/ })).toBeVisible();
  });
}

test('full site starts the same sound exercise from its real start menu', async ({ page }) => {
  await prepare(page);
  await page.goto('/?lang=sv');
  await page.locator('[data-start-game="sound"]').click();
  await expect(page.locator('.word-game-shell')).toHaveAttribute('data-game-mode', 'sound');
  await setLanguage(page, 'sv');
  await selectListening(page);
  const first = await playAndSolve(page, 'sv');
  expect(await playAndSolve(page, 'sv')).not.toBe(first);
});
