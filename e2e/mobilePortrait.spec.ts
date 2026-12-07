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
  expect(info!.y+info!.height).toBeLessThan(title!.y);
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


/* Isolated QA-only measurement. Do not merge this diagnostic branch. */
for (const target of ['build', 'production'] as const) {
 for (const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932}]) {
  for (const mode of ['word','sound'] as const) {
   test(`manual mobile diagnostic ${target} ${mode} ${viewport.width}px normal and fullscreen`, async ({page}) => {
    test.setTimeout(90000);
    const origin = target === 'production' ? 'https://blomkampen.joakimgrunander.workers.dev' : '';
    async function deployedCommit() {
     const response = await page.request.get(origin + '/build-info.json?check=' + Date.now(), {headers:{'Cache-Control':'no-cache'}});
     expect(response.ok()).toBe(true);
     const info = await response.json();
     expect(info.commit).toMatch(/^[a-f0-9]{40}$/);
     return info.commit as string;
    }
    const before = target === 'production' ? await deployedCommit() : null;
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
     localStorage.setItem('blomkampen.audioIntroSeen','1');
     localStorage.setItem('blomkampen.hideSizeText','1');
     localStorage.setItem('blomkampen.audioMuted','0');
    });
    await page.goto(origin + (mode === 'word' ? '/?lang=sv&entry=legacy.sv.0000' : '/dela/spraklekar?lang=sv'));
    const shell = page.locator('.word-game-shell');
    await expect(shell).toHaveAttribute('data-game-mode',mode);
    await expect(shell).toHaveAttribute('data-screen-layout','mobile');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.game-info-badge')).toBeVisible();
    await expect(page.locator('.game-fullscreen-corner')).toBeVisible();
    for (const state of ['normal','fullscreen'] as const) {
     if (state === 'fullscreen') {
      expect(await page.evaluate(() => document.fullscreenEnabled)).toBe(true);
      await page.locator('.game-fullscreen-corner').click();
      await expect(shell).toHaveAttribute('data-fullscreen','true');
      await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
     }
     await expect.poll(() => page.locator('.game-content').evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThan(0);
     await page.screenshot({path:`test-results/manual-${target}-${mode}-${viewport.width}-${state}.png`,animations:'disabled'});
     const geometry = await page.evaluate(() => {
      const rect = (selector: string) => {
       const el = document.querySelector(selector);
       if (!el) return null;
       const r = el.getBoundingClientRect();
       return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom,position:getComputedStyle(el).position};
      };
      return {viewport:{w:innerWidth,h:innerHeight}, title:rect('.game-about-trigger'), badge:rect('button.game-info-badge'), badgeSvg:rect('button.game-info-badge svg'), audio:rect('.game-audio-corner > button'), audioSvg:rect('.game-audio-corner > button > svg'), fullscreen:rect('.game-fullscreen-corner'), fullscreenSvg:rect('.game-fullscreen-corner > svg'), keyboard:rect('[data-game-keyboard]'), flower:rect('.flower-canvas-wrap'), scrollWidth:document.documentElement.scrollWidth};
     });
     console.log('MANUAL_GEOMETRY',JSON.stringify({target,commit:before,mode,viewport,state,...geometry}));
     const full = geometry.fullscreen!, fullSvg = geometry.fullscreenSvg!, badge = geometry.badge!, title = geometry.title!;
     for (const circle of [full, ...(geometry.audio ? [geometry.audio] : [])]) {
      expect.soft(circle.w).toBeCloseTo(28,0);
      expect.soft(circle.h).toBeCloseTo(28,0);
      expect.soft(circle.y).toBeGreaterThanOrEqual(0);
      expect.soft(circle.y).toBeLessThanOrEqual(8);
     }
     for (const symbol of [fullSvg, ...(geometry.audioSvg ? [geometry.audioSvg] : [])]) {
      expect.soft(symbol.w).toBeCloseTo(13.6,0);
      expect.soft(symbol.h).toBeCloseTo(13.6,0);
     }
     expect.soft(geometry.viewport.w-full.right).toBeLessThanOrEqual(8);
     expect.soft(full.position).toBe('fixed');
     if (mode === 'word') {
      expect.soft(geometry.audio).not.toBeNull();
      if (geometry.audio) expect.soft(geometry.audio.x).toBeLessThanOrEqual(8);
      expect.soft(geometry.keyboard).not.toBeNull();
      if (geometry.keyboard) expect.soft(geometry.keyboard.bottom).toBeLessThanOrEqual(geometry.viewport.h+2);
     } else {
      // Existing listen-on-demand rule intentionally omits the global mute switch.
      expect.soft(geometry.audio).toBeNull();
     }
     expect.soft(badge.y).toBeGreaterThanOrEqual(0);
     expect.soft(badge.bottom).toBeLessThanOrEqual(title.y+0.5);
     expect.soft(Math.abs(badge.right-title.right)).toBeLessThanOrEqual(badge.w);
     expect.soft(title.y).toBeLessThanOrEqual(40);
     expect.soft(geometry.scrollWidth).toBeLessThanOrEqual(geometry.viewport.w+2);
     await page.locator('button.game-info-badge').click();
     await expect(page.getByRole('dialog')).toBeVisible();
     await page.keyboard.press('Escape');
     await expect(page.locator('button.game-info-badge')).toBeFocused();
     await page.screenshot({path:`test-results/manual-${target}-${mode}-${viewport.width}-${state}-focus.png`,animations:'disabled'});
    }
    if (before) expect(await deployedCommit()).toBe(before);
   });
  }
 }
}
