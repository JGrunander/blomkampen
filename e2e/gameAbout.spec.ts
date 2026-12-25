import { test, expect } from '@playwright/test';
import { openSettings } from './helpers/game';
for (const viewport of [{width:481,height:844},{width:820,height:1180},{width:1180,height:820},{width:1280,height:720},{width:1920,height:1080},{width:2560,height:1080}]) {
 test(`game and teacher information fits ${viewport.width}px and returns to the same round`, async ({page}) => {
  await page.setViewportSize(viewport);
  await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));
  await page.goto('/?lang=sv&entry=legacy.sv.0000');
  const clue=page.locator('.hint-clue-text');
  await expect(clue).toBeVisible();
  const round=await clue.innerText();
  await openSettings(page);
  const overlay=page.locator('[data-game-settings-overlay]');
  const about=overlay.getByRole('button',{name:'Om spelet',exact:true});
  await about.click();
  await expect(about).toHaveAttribute('aria-expanded','true');
  await expect(overlay.getByRole('button',{name:'Läs Introduktion',exact:true})).toBeVisible();
  const fits=async () => {
   const box=await overlay.boundingBox();
   expect(box!.x).toBeGreaterThanOrEqual(0);
   expect(box!.y).toBeGreaterThanOrEqual(0);
   expect(box!.x+box!.width).toBeLessThanOrEqual(viewport.width);
   expect(box!.y+box!.height).toBeLessThanOrEqual(viewport.height);
  };
  await fits();
  await page.screenshot({path:`test-results/about-${viewport.width}.png`});
  await about.click();
  await expect(about).toHaveAttribute('aria-expanded','false');
  await expect(about).toBeFocused();
  const teacher=overlay.getByRole('button',{name:'Lärarläge',exact:true});
  await teacher.click();
  await expect(teacher).toHaveAttribute('aria-expanded','true');
  await expect(overlay.getByRole('link',{name:'Öppna lärarläget',exact:true})).toBeInViewport();
  await fits();
  await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
  await expect(overlay).toBeHidden();
  await expect(clue).toHaveText(round);
 });
}
