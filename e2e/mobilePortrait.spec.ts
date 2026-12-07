import { test, expect } from '@playwright/test';
for (const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932}]) {
 test(`original portrait layout retains new help controls at ${viewport.width}px`, async ({page}) => {
  await page.setViewportSize(viewport);
  await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));
  await page.goto('/?lang=sv&entry=legacy.sv.0000');
  const card=page.locator('.game-hint-card');
  await expect(card).toBeVisible();
  const shell=page.locator('.word-game-shell');
  await expect(shell).toHaveAttribute('data-screen-layout','mobile');
  await expect(shell).toHaveAttribute('data-size-mode','auto');
  await expect.poll(() => page.locator('.game-content').evaluate(element => {
   const scale = new DOMMatrixReadOnly(getComputedStyle(element).transform).a;
   return scale >= 0.85 && scale <= 1;
  })).toBe(true);
  const bounds=await card.boundingBox();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(viewport.width);
  const title=await page.locator('.game-about-trigger').boundingBox();
  const infoButton=page.getByRole('button',{name:'Om Blomkampen',exact:true});
  const info=await infoButton.boundingBox();
  await expect(infoButton).toBeVisible();
  expect(info!.y).toBeGreaterThanOrEqual(0);
  expect(info!.x).toBeGreaterThanOrEqual(0);
  expect(info!.x+info!.width).toBeLessThanOrEqual(viewport.width);
  expect(info!.y+info!.height).toBeLessThanOrEqual(viewport.height);
  expect(Math.abs(info!.y-title!.y)).toBeLessThanOrEqual(info!.height);
  const textBounds=await page.locator('.game-about-trigger span').first().boundingBox();
  expect(textBounds).not.toBeNull();
  const overlapX=Math.min(info!.x+info!.width,textBounds!.x+textBounds!.width)-Math.max(info!.x,textBounds!.x);
  const overlapY=Math.min(info!.y+info!.height,textBounds!.y+textBounds!.height)-Math.max(info!.y,textBounds!.y);
  expect(overlapX<=0 || overlapY<=0).toBe(true);
  expect(info!.width).toBeLessThanOrEqual(21);
  expect(Math.abs(info!.x+info!.width-(title!.x+title!.width))).toBeLessThan(info!.width);
  await infoButton.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(infoButton).toBeFocused();
  await expect(page.locator('.size-magnifier')).toBeVisible();
  await expect(page.locator('.teacher-flower-letter')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path:`test-results/mobile-word-${viewport.width}.png`,fullPage:true});
 });
}
test('landscape uses the unified hint scale while portrait retains its composition', async ({page}) => {
 await page.setViewportSize({width:1280,height:720});
 await page.goto('/?lang=sv&entry=legacy.sv.0000');
 await expect(page.locator('.hint-shell')).toHaveCSS('zoom','1');
});

