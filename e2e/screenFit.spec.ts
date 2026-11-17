import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const bank = JSON.parse(readFileSync('src/content/published.json', 'utf8'));
function shortEntry(language: string): string {
  if (language === 'sv') return 'legacy.sv.0000';
  const entry = bank.entries.find((entry: { language: string; acceptedAnswers: string[]; hint: string; categoryIds: string[] }) =>
    entry.language === language && entry.acceptedAnswers[0].length >= 3 && entry.acceptedAnswers[0].length <= 6 &&
    entry.hint.length < 100 && !entry.categoryIds.some(category => /geo|sign|babblarna|nursery|building|exam/i.test(category)));
  if (!entry) throw new Error(`No short layout fixture for ${language}`);
  return entry.entryId;
}
async function prepare(page: import('@playwright/test').Page, language = 'sv', hideHelp = true) {
  await page.addInitScript(({ hideHelp }) => {
    localStorage.setItem('blomkampen.audioIntroSeen', '1');
    if (hideHelp) localStorage.setItem('blomkampen.hideSizeText', '1');
  }, { hideHelp });
  await page.goto(`/?lang=${language}&entry=${encodeURIComponent(shortEntry(language))}`);
  await expect(page.locator('[data-game-keyboard], [data-testid="character-input"]')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('.game-scale-frame')).not.toHaveCSS('height', '0px');
}
async function expectReachable(page: import('@playwright/test').Page, noVerticalScroll: boolean) {
  await expect.poll(async () => page.evaluate(() => {
    const root = document.documentElement;
    const frame = document.querySelector('.game-scale-frame')!.getBoundingClientRect();
    const content = document.querySelector('.game-content')!.getBoundingClientRect();
    const keyboard = document.querySelector('[data-game-keyboard], [data-testid="character-input"]')!.getBoundingClientRect();
    return { widthFits: root.scrollWidth <= innerWidth + 2, frameFits: Math.abs(frame.height - content.height) <= 2,
      keyboardVisible: keyboard.bottom <= innerHeight && keyboard.top >= 0,
      heightFits: root.scrollHeight <= innerHeight + 2 };
  })).toMatchObject({ widthFits: true, frameFits: true, ...(noVerticalScroll ? { keyboardVisible: true, heightFits: true } : {}) });
}

for (const viewport of [
  { width: 1024, height: 650 }, { width: 1024, height: 768 }, { width: 1180, height: 720 },
  { width: 1366, height: 680 }, { width: 1440, height: 900 },
  { width: 1920, height: 1080 }, { width: 2560, height: 1440 },
]) {
  test(`screen fit keeps whole normal round visible at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await prepare(page);
    await expect(page.locator('.word-game-shell')).toHaveAttribute('data-screen-layout', 'large');
    await expectReachable(page, true);
    await page.screenshot({ path: `test-results/screen-fit-${viewport.width}x${viewport.height}.png` });
  });
}
for (const language of ['sv', 'en', 'fi', 'nb', 'da', 'es', 'fr', 'de', 'sr', 'zh-Hans', 'ja', 'ko']) {
  test(`layout remains reachable in ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: 1180, height: 720 });
    await prepare(page, language);
    await expectReachable(page, false);
  });
  test(`Bornholmslek has the same structural layout marker in ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: 1180, height: 720 });
    await prepare(page, language);
    await page.locator('.category-picker-trigger').click();
    await page.locator('.category-picker-all [role="radio"]').nth(1).click();
    await page.locator('.category-picker-apply').click();
    await expect(page.locator('[data-sound-play]')).toBeVisible();
    await expect(page.locator('.word-game-shell')).toHaveAttribute('data-game-mode', 'sound');
    await expect(page.locator('.game-content')).toHaveCSS('min-height', '0px');
    await expect.poll(async () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
  });
}

test('first-visit help and all normal controls fit on a landscape tablet', async ({ page }) => {
  await page.setViewportSize({ width: 1180, height: 720 });
  await prepare(page, 'sv', false);
  await expect(page.locator('.size-help-note')).toBeVisible();
  await expectReachable(page, true);
});

test('manual size, automatic return, keyboard choice and guesses survive resizing', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 680 });
  await prepare(page);
  await page.getByRole('button', { name: 'A', exact: true }).click();
  await expect(page.getByRole('button', { name: 'A', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: /ABCD.*Tangentbord/ }).click();
  const keyboardChoice = await page.getByRole('button', { name: /ABCD.*Tangentbord/ }).textContent();
  await page.getByRole('button', { name: 'Ändra storlek på spelet', exact: true }).click();
  await page.locator('.size-panel').getByRole('button', { name: 'Helsida', exact: true }).click();
  const input = page.locator('.size-panel input[type="number"]');
  await input.fill('150'); await input.press('Enter');
  await expect(page.locator('.word-game-shell')).toHaveAttribute('data-size-mode', 'manual');
  await expect(page.locator('.game-content')).toHaveCSS('transform', 'matrix(1.5, 0, 0, 1.5, 0, 0)');
  await page.locator('.size-panel').getByRole('button', { name: 'Anpassa till skärmen', exact: true }).click();
  await page.setViewportSize({ width: 1920, height: 1080 });
  await expect(page.locator('.word-game-shell')).toHaveAttribute('data-size-mode', 'auto');
  await expect(page.getByRole('button', { name: 'A', exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: /ABCD.*Tangentbord/ })).toHaveText(keyboardChoice!);
  await expectReachable(page, true);
});

test('actual fullscreen transition preserves the round when supported', async ({ page }) => {
  await prepare(page);
  test.skip(!await page.evaluate(() => document.fullscreenEnabled), 'Fullscreen not supported by this browser');
  await page.getByRole('button', { name: 'A', exact: true }).click();
  await page.getByRole('button', { name: 'Helskärm', exact: true }).click();
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true);
  await expect(page.getByRole('button', { name: 'A', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Avsluta helskärm', exact: true }).click();
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(false);
  await expect(page.getByRole('button', { name: 'A', exact: true })).toBeDisabled();
});

// The approved controls stay alongside each other between the answer and alphabet
// on mobile, tablet, large desktop and at the same logical scale in fullscreen.
for (const viewport of [
  {width:320,height:640}, {width:390,height:844},
  {width:768,height:1024}, {width:1180,height:720},
  {width:1920,height:1080}
]) {
  test(`new word and ABCD controls share one row at ${viewport.width}x${viewport.height}`,async({page})=>{
    await page.setViewportSize(viewport);
    await prepare(page);
    const actions=page.getByTestId('game-action-row');
    await expect(actions).toBeVisible();
    await expect(actions.getByRole('button',{name:'Nytt ord'})).toHaveCount(1);
    await expect(page.getByRole('button',{name:'Nytt ord'})).toHaveCount(1);
    const geometry=await page.evaluate(()=>{
      const row=document.querySelector('[data-testid="game-action-row"]')!.getBoundingClientRect();
      const switchButton=document.querySelector('.game-action-row .game-layout-toggle')!.getBoundingClientRect();
      const newWordButton=document.querySelector('.game-action-row .game-new-word-button')!.getBoundingClientRect();
      const answer=document.querySelector('.answer-and-mistakes')!.getBoundingClientRect();
      const letters=document.querySelector('[data-testid="letter-row"]')!.getBoundingClientRect();
      return {sameRow:Math.abs(switchButton.top-newWordButton.top)<3,
        equalHeight:Math.abs(switchButton.height-newWordButton.height)<3,
        order:switchButton.right<=newWordButton.left+2 && answer.bottom<=row.top+2 && row.bottom<=letters.top+2,
        inside:document.documentElement.scrollWidth<=innerWidth+2};
    });
    expect(geometry).toEqual({sameRow:true,equalHeight:true,order:true,inside:true});
  });
}
