import { test, expect } from '@playwright/test';
for (const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932}]) {
 test(`portrait word game uses available width at ${viewport.width}px`, async ({page}) => {
  await page.setViewportSize(viewport);
  await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));
  await page.goto('/?lang=sv&entry=legacy.sv.0000');
  const card=page.locator('.game-hint-card');
  await expect(card).toBeVisible();
  await expect(page.locator('.game-content')).toHaveCSS('transform','matrix(1, 0, 0, 1, 0, 0)');
  const bounds=await card.boundingBox();
  expect(bounds!.width).toBeGreaterThan(viewport.width*.75);
  expect(bounds!.width).toBeLessThanOrEqual(352);
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(viewport.width);
  await expect(page.locator('.hint-category-label > span')).toHaveCSS('text-overflow','clip');
  const title=await page.locator('.game-about-trigger').boundingBox();
  const info=await page.locator('.game-info-badge').boundingBox();
  expect(info!.y+info!.height).toBeLessThan(title!.y);
  expect(info!.width).toBeLessThan(18);
  const size=await page.locator('.title-size-trigger-left').boundingBox();
  expect(size!.width).toBeGreaterThanOrEqual(44);
  const flower=await page.locator('.text-word-layout .flower-canvas-wrap').boundingBox();
  expect(flower!.height).toBe(112);
  const answers=await page.locator('.answer-and-mistakes').boundingBox();
  expect(answers!.y-flower!.y-flower!.height).toBeLessThan(24);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path:`test-results/mobile-word-${viewport.width}.png`,fullPage:true});
 });
}
test('portrait-only corrections do not change the landscape hint scale', async ({page}) => {
 await page.setViewportSize({width:1280,height:720});
 await page.goto('/?lang=sv&entry=legacy.sv.0000');
 await expect(page.locator('.hint-shell')).toHaveCSS('zoom','1.1');
});
