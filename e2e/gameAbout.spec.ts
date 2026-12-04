import { test, expect } from '@playwright/test';
for (const viewport of [{width:320,height:568},{width:390,height:844},{width:820,height:1180},{width:1180,height:820},{width:1280,height:720},{width:1920,height:1080},{width:2560,height:1080}]) {
 test(`title information fits ${viewport.width}px and returns to the same round`, async ({page}) => {
  await page.setViewportSize(viewport);
  await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));
  await page.goto('/?lang=sv&entry=legacy.sv.0000');
  const title=page.getByRole('button',{name:'Om Blomkampen'});
  await title.click();
  const dialog=page.getByRole('dialog',{name:'Om Blomkampen'});
  await expect(dialog).toBeVisible();
  const box=await dialog.boundingBox();
  expect(box!.x).toBe(0);
  expect(box!.width).toBe(viewport.width);
  expect(box!.height).toBe(viewport.height);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x+box!.width).toBeLessThanOrEqual(viewport.width);
  expect(box!.y+box!.height).toBeLessThanOrEqual(viewport.height);
  await expect(dialog.getByRole('button',{name:'Tillbaka till spelet'}).last()).toBeInViewport();
  await page.screenshot({path:`test-results/about-${viewport.width}.png`});
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(title).toBeFocused();
  await page.getByRole('button',{name:'Lärarläge',exact:true}).click();
  await page.getByRole('button',{name:'Om lärarläget',exact:true}).click();
  const teacher=page.getByRole('dialog',{name:'Om lärarläget'});
  await expect(teacher).toBeVisible();
  await expect(teacher.getByRole('button',{name:'Tillbaka till spelet'}).first()).toBeInViewport();
  await page.keyboard.press('Escape');
  await title.press('Enter');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button',{name:'Tillbaka till spelet'}).last().click();
  await expect(dialog).toHaveCount(0);
 });
}
