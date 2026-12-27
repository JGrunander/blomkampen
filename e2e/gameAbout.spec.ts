import { test, expect } from '@playwright/test';
import { openSettings } from './helpers/game';
for (const viewport of [{width:390,height:844},{width:481,height:844},{width:820,height:1180},{width:1180,height:820},{width:1280,height:720},{width:1920,height:1080},{width:2560,height:1080}]) {
 test(`Om spelet fits ${viewport.width}px and returns to the same round`, async ({page}) => {
  await page.setViewportSize(viewport);
  await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));
  await page.goto('/?lang=sv&entry=legacy.sv.0000');
  const clue=page.locator('.hint-clue-text');
  await expect(clue).toBeVisible();
  const round=await clue.innerText();
  await openSettings(page);
  const overlay=page.locator('[data-game-settings-overlay]');
  const about=overlay.getByRole('button',{name:'Om spelet',exact:true});
  const fits=async () => {
   const box=await overlay.boundingBox();
   expect(box!.x).toBeGreaterThanOrEqual(0);
   expect(box!.y).toBeGreaterThanOrEqual(0);
   expect(box!.x+box!.width).toBeLessThanOrEqual(viewport.width);
   expect(box!.y+box!.height).toBeLessThanOrEqual(viewport.height);
  };
  await fits();
  await about.click();
  const hub=page.locator('.about-hub');
  await expect(hub.getByRole('heading',{name:'Om spelet',exact:true})).toBeVisible();
  await hub.getByRole('button',{name:'Läs: Så spelar du Blomkampen',exact:true}).click();
  await expect(hub.locator('.about-steps li')).toHaveCount(4);
  expect(await hub.evaluate(node=>[...node.querySelectorAll('.about-body, .about-steps li')].every(e=>e.scrollWidth<=e.clientWidth+1))).toBe(true);
  for (const picture of await hub.locator('.about-steps img').all()) {
   await picture.scrollIntoViewIfNeeded();
   await expect.poll(()=>picture.evaluate(img=>(img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  // Every step fits on a big screen without scrolling.
  await hub.getByRole('button',{name:'Visa på storbild',exact:true}).click();
  for (let step=1; step<=4; step++) {
   await expect(hub.getByRole('img',{name:`Steg ${step} av 4`,exact:true})).toBeInViewport({ratio:1});
   await expect(hub.locator('.about-big-step h3')).toBeInViewport({ratio:1});
   await expect(hub.locator('.about-big-step p')).toBeInViewport({ratio:1});
   if (step===2) await page.screenshot({path:`test-results/about-${viewport.width}.png`});
   if (step<4) await page.keyboard.press('ArrowRight');
  }
  await expect(hub.getByRole('button',{name:'Nästa steg',exact:true})).toBeDisabled();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await hub.getByRole('button',{name:'Stäng',exact:true}).click();
  await expect(hub).toHaveCount(0);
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

test('Prova nu starts the game that the article is about', async ({page}) => {
 await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));
 await page.goto('/?lang=sv');
 await page.locator('[data-start-game="word"]').click();
 const article=async (name: string) => {
  await openSettings(page);
  await page.getByRole('button',{name:'Om spelet',exact:true}).click();
  await page.locator('.about-hub').getByRole('button',{name}).click();
  await page.locator('.about-hub').getByRole('button',{name:'Prova nu',exact:true}).click();
  await expect(page.locator('.about-hub')).toHaveCount(0);
 };
 await article('Läs: Så leker du Språklekar');
 await expect(page.locator('[data-game-mode="sound"]')).toBeVisible();
 await article('Blomkampen för nybörjare');
 await expect(page.getByRole('region',{name:'Blomkampen nybörjare'})).toBeVisible();
 await article('Teckenspråk');
 await expect(page.locator('[data-sign-alphabet]')).toBeVisible();
 await article('Läs: Så spelar du Blomkampen');
 await expect(page.locator('[data-sign-alphabet]')).toHaveCount(0);
 await expect(page.locator('[data-game-mode="word"] [data-game-keyboard]')).toBeVisible();
});

test('Om spelet stays open longer than the settings menu', async ({page}) => {
 await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));
 await page.goto('/?lang=sv');
 await page.locator('[data-start-game="word"]').click();
 await openSettings(page);
 await page.getByRole('button',{name:'Om spelet',exact:true}).click();
 await page.locator('.about-hub').getByRole('button',{name:'Se filmen: Så använder du Lärarläget'}).click();
 await page.waitForTimeout(12000); // The menu closes itself after ten seconds without activity.
 await expect(page.locator('.about-hub video')).toBeVisible();
});
