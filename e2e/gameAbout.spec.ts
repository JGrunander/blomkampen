import { test, expect } from '@playwright/test';
for (const viewport of [{width:390,height:844},{width:820,height:1180},{width:1440,height:900}]) {
 test(`title information fits ${viewport.width}px and returns to the same round`, async ({page}) => {
  await page.setViewportSize(viewport);
  await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));
  await page.goto('/?lang=sv&entry=legacy.sv.0000');
  const title=page.getByRole('button',{name:'Om Blomkampen'});
  await title.click();
  const dialog=page.getByRole('dialog',{name:'Om Blomkampen'});
  await expect(dialog).toBeVisible();
  const box=await dialog.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x+box!.width).toBeLessThanOrEqual(viewport.width);
  expect(box!.y+box!.height).toBeLessThanOrEqual(viewport.height);
  await expect(dialog.getByRole('button',{name:'Tillbaka till spelet'}).last()).toBeInViewport();
  await page.screenshot({path:`test-results/about-${viewport.width}.png`});
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(title).toBeFocused();
  await title.press('Enter');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button',{name:'Tillbaka till spelet'}).last().click();
  await expect(dialog).toHaveCount(0);
 });
}
