import { test, expect } from '@playwright/test';
for (const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932}]) {
 test(`portrait keeps help inside settings at ${viewport.width}px`, async ({page}) => {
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
  await expect(page.locator('.game-title-row .game-info-badge')).toBeHidden();
  await expect.poll(() => page.locator('.menu-row').evaluate(menu => {
   const title = menu.parentElement!.querySelector('.game-title-row')!;
   return Math.round(menu.getBoundingClientRect().top - title.getBoundingClientRect().bottom);
  })).toBe(0);
  const keyboard = await page.locator('[data-game-keyboard]').boundingBox();
  expect(keyboard!.y + keyboard!.height).toBeLessThanOrEqual(viewport.height + 1);
  await expect(page.locator('.size-magnifier')).toHaveCount(0);
  await expect(page.locator('.teacher-flower-letter')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
  await expect(page.getByRole('button',{name:'Om spelet',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Zooma spelet',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
  await page.screenshot({path:`test-results/mobile-word-${viewport.width}.png`,fullPage:true});
 });
}
test('landscape uses the unified hint scale while portrait retains its composition', async ({page}) => {
 await page.setViewportSize({width:1280,height:720});
 await page.goto('/?lang=sv&entry=legacy.sv.0000');
 await expect(page.locator('.hint-shell')).toHaveCSS('zoom','1');
 await expect(page.locator('.game-title-row .game-info-badge')).toHaveCount(0);
});


test('Språklekar place the controls directly below the title on portrait mobile', async ({page}) => {
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));
 await page.goto('/?lang=sv');
 await page.locator('[data-start-game="sound"]').click();
 const shell = page.locator('.word-game-shell[data-game-mode="sound"]');
 await expect(shell.locator('.parklek-title')).toBeVisible();
 await expect(shell.locator('.game-title-row .game-info-badge')).toBeHidden();
 await expect.poll(() => shell.locator('.menu-row').evaluate(menu => {
  const title = menu.parentElement!.querySelector('.game-title-row')!;
  return Math.round(menu.getBoundingClientRect().top - title.getBoundingClientRect().bottom);
 })).toBe(0);
});

// Hand alphabet must keep the original drag-mode flow on phones, even when
// the keyboard is chosen. On short screens the whole page may scroll.
for (const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932}]) {
 test.describe(`hand alphabet portrait ${viewport.width}px`,()=>{
  test.use({viewport,hasTouch:true,isMobile:true,deviceScaleFactor:1});
  test('keyboard preserves the full hand card and flower above the controls',async({page})=>{
   await page.addInitScript(()=>{localStorage.setItem('blomkampen.audioIntroSeen','1');localStorage.setItem('blomkampen.audioMuted','1');});
   await page.goto('/dela/teckensprak/alfabet?lang=sv');
   await page.getByRole('button',{name:'✋ Dra & Släpp',exact:true}).click();
   const upper=page.locator('.hint-flower-group');
   const hand=page.locator('.sign-character');
   const flower=page.locator('.sign-flower-row .flower-canvas-wrap');
   await expect(upper).toHaveCSS('overflow-y','visible');
   await expect(hand).toBeVisible();
   await page.getByRole('button',{name:'Byt till tangentbord',exact:true}).click();
   await expect(page.locator('[data-sign-alphabet]')).toBeVisible();
   await expect(page.locator('[data-sign-tablet-answer-host]')).toHaveCount(0);
   await expect(upper).toHaveCSS('overflow-y','visible');
   const keyboard=page.locator('[data-game-keyboard]');
   const answer=page.locator('[data-sign-round-answer]');
   await expect(keyboard).toBeVisible();
   await expect(answer).toBeVisible();
   await expect.poll(async()=>{
    const [u,h,f,a,k]=await Promise.all([upper.boundingBox(),hand.boundingBox(),flower.boundingBox(),answer.boundingBox(),keyboard.boundingBox()]);
    return !!u&&!!h&&!!f&&!!a&&!!k&&h.y>=u.y-2&&h.y+h.height<=u.y+u.height+2&&h.y+h.height<=a.y+2&&f.y+f.height<=k.y+2&&a.y+a.height<=k.y+2;
   }).toBe(true);
   const letter=await page.getByTestId('hand-alphabet-letter').getAttribute('data-letter');
   await page.getByRole('button',{name:'Förstora teckenbild'}).click();
   await expect(page.getByTestId('sign-image-zoom')).toBeVisible();
   await page.getByRole('button',{name:'Stäng förstoring'}).click();
   await page.getByRole('button',{name:letter!,exact:true}).click();
   await expect(page.getByRole('dialog',{name:/BRA JOBBAT/})).toBeVisible();
  });
 });
}
