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
for (const viewport of [{ width: 1024, height: 650 }, { width: 1366, height: 680 }]) {
  test(`shared word round with a long clue fits at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      let seed = 17341;
      Math.random = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 2 ** 32;
      };
      localStorage.setItem('blomkampen.audioIntroSeen', '1');
      localStorage.setItem('blomkampen.hideSizeText', '1');
    });
    await page.goto('/dela/alla-ord?lang=sv');
    await page.locator('[data-start-game="word"]').click();
    await expect(page.locator('[data-game-keyboard]')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const nextWord = page.getByRole('button', { name: 'Nytt ord', exact: true });
    const clue = page.locator('.hint-clue-text');
    for (let round = 0; round < 3; round++) {
      const previousClue = await clue.textContent();
      await nextWord.click();
      await expect(clue).not.toHaveText(previousClue ?? '');
    }
    await expect(clue).toHaveText('En maskin som kan utföra uppgifter efter instruktioner.');
    await expectReachable(page, true);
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
    await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen', '1'));
    await page.goto(`/?lang=${language}`);
    await page.locator('[data-start-game="sound"]').click();
    await expect(page.locator('[data-sound-play]')).toBeVisible();
    await expect(page.locator('.word-game-shell')).toHaveAttribute('data-game-mode', 'sound');
    const content = page.locator('.game-content');
    await expect.poll(() => content.evaluate(element => {
      const style = getComputedStyle(element);
      const anchor = parseFloat(style.getPropertyValue('--game-anchor-height'));
      return anchor > 0 && Math.abs(parseFloat(style.minHeight) - anchor) < 0.1;
    })).toBe(true);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
  });
}

test('first-visit size settings and normal controls fit on a landscape tablet', async ({ page }) => {
  await page.setViewportSize({ width: 1180, height: 720 });
  await prepare(page, 'sv', false);
  const sizeSettings = page.getByRole('button', { name: 'Ändra storlek på spelet', exact: true });
  await expect(sizeSettings).toBeVisible();
  await expect(sizeSettings).toHaveAttribute('aria-expanded', 'false');
  await sizeSettings.click();
  await expect(page.locator('.size-panel').getByRole('button', { name: 'Anpassa till skärmen', exact: true })).toBeVisible();
  await sizeSettings.click();
  await expect(sizeSettings).toHaveAttribute('aria-expanded', 'false');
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
  const exitButton = page.getByRole('button', { name: 'Avsluta helskärm', exact: true });
  const confirmation = page.getByRole('group', { name: 'Lämna helskärm?' });
  await exitButton.click();
  await expect(confirmation).toBeVisible();
  await confirmation.getByRole('button', { name: 'Nej', exact: true }).click();
  await expect(confirmation).toBeHidden();
  expect(await page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true);
  await exitButton.click();
  await confirmation.getByRole('button', { name: 'Ja', exact: true }).click();
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(false);
  await expect(page.getByRole('button', { name: 'A', exact: true })).toBeDisabled();
});

for (const mode of ['listen', 'syllables'] as const) {
  for (const viewport of [{ width: 1024, height: 768 }, { width: 1920, height: 1080 }]) {
    test(`fullscreen keeps ${mode} together at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.addInitScript(() => {
        localStorage.setItem('blomkampen.audioIntroSeen', '1');
        localStorage.setItem('blomkampen.hideSizeText', '1');
        localStorage.setItem('blomkampen.audioMuted', '0');
      });
      await page.goto('/dela/spraklekar?lang=sv');
      test.skip(!await page.evaluate(() => document.fullscreenEnabled), 'Fullscreen not supported by this browser');
      const settings = page.getByRole('button', { name: 'Spelinställningar' });
      if (await settings.getAttribute('aria-expanded') !== 'true') await settings.click();
      await page.locator('[data-game-settings-overlay]').getByRole('button', { name: 'Välj träning', exact: true }).click();
      await page.getByRole('dialog').locator(`[data-practice-mode="${mode}"]`).click();
      const round = page.locator('[data-sound-play]');
      const shell = page.locator('.word-game-shell');
      await expect(round).toHaveAttribute('data-answer-kind', mode === 'listen' ? 'pictures' : 'count');
      await page.getByRole('button', { name: 'Helskärm', exact: true }).click();
      await expect(shell).toHaveAttribute('data-fullscreen', 'true');
      await expect(shell).toHaveAttribute('data-size-mode', 'auto');
      try {
      await expect.poll(() => round.evaluate(element => {
        const bounds = (selector: string) => element.querySelector(selector)!.getBoundingClientRect();
        const focus = bounds('[data-testid="sound-play-focus"]');
        const question = bounds('.sound-play-task');
        const actions = bounds('.sound-play-compact-actions');
        const answerArea = element.querySelector('.sound-play-answer-area')!;
        const answers = answerArea.getBoundingClientRect();
        const aboveAnswers = answerArea.previousElementSibling!.getBoundingClientRect();
        const countRow = element.querySelector('.sound-play-count-row')?.getBoundingClientRect();
        const check = element.querySelector('.sound-play-count-check')?.getBoundingClientRect();
        return {
          questionNearActions: actions.top - question.bottom <= 24,
          questionGroupCentered: Math.abs((question.top - focus.bottom) - (answers.top - aboveAnswers.bottom)) <= 3,
          answersAtBottom: answers.bottom >= innerHeight - 36,
          answersFit: answers.bottom <= innerHeight + 2 && answers.left >= 0 && answers.right <= innerWidth + 2,
          countAligned: !countRow || !check || Math.abs(countRow.width - check.width) <= 2,
        };
      })).toEqual({ questionNearActions: true, questionGroupCentered: true, answersAtBottom: true, answersFit: true, countAligned: true });
      } finally {
        console.log("fullscreen geometry", JSON.stringify(await round.evaluate(element => {
          const canvas = element.closest<HTMLElement>(".game-content")!;
          const answers = element.querySelector(".sound-play-answer-area")!;
          const rect = (node: Element) => {
            const box = node.getBoundingClientRect();
            return { top: box.top, bottom: box.bottom, height: box.height };
          };
          return {
            viewportHeight: innerHeight,
            visualViewportHeight: visualViewport?.height,
            canvas: rect(canvas),
            logicalCanvasHeight: canvas.offsetHeight,
            canvasBottomPadding: getComputedStyle(canvas).paddingBottom,
            canvasTransform: getComputedStyle(canvas).transform,
            round: rect(element),
            answers: rect(answers),
            answerBottomGap: innerHeight - answers.getBoundingClientRect().bottom,
          };
        })));
      }
    });
  }
}

for (const mode of ['listen', 'syllables'] as const) {
  for (const viewport of [{ width: 1024, height: 768 }, { width: 1920, height: 1080 }]) {
    test(`fullscreen keeps ${mode} together on main at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.addInitScript(() => {
        localStorage.setItem('blomkampen.audioIntroSeen', '1');
        localStorage.setItem('blomkampen.hideSizeText', '1');
        localStorage.setItem('blomkampen.audioMuted', '0');
      });
      await page.goto('/?lang=sv');
      await page.locator('[data-start-game="sound"]').click();
      await expect(page.locator('[data-sound-play]')).toBeVisible();
      test.skip(!await page.evaluate(() => document.fullscreenEnabled), 'Fullscreen not supported by this browser');
      const settings = page.getByRole('button', { name: 'Spelinställningar' });
      if (await settings.getAttribute('aria-expanded') !== 'true') await settings.click();
      await page.locator('[data-game-settings-overlay]').getByRole('button', { name: 'Välj träning', exact: true }).click();
      await page.getByRole('dialog').locator(`[data-practice-mode="${mode}"]`).click();
      const round = page.locator('[data-sound-play]');
      const shell = page.locator('.word-game-shell');
      await expect(round).toHaveAttribute('data-answer-kind', mode === 'listen' ? 'pictures' : 'count');
      await page.getByRole('button', { name: 'Helskärm', exact: true }).click();
      await expect(shell).toHaveAttribute('data-fullscreen', 'true');
      await expect(shell).toHaveAttribute('data-size-mode', 'auto');
      try {
      await expect.poll(() => round.evaluate(element => {
        const bounds = (selector: string) => element.querySelector(selector)!.getBoundingClientRect();
        const focus = bounds('[data-testid="sound-play-focus"]');
        const question = bounds('.sound-play-task');
        const actions = bounds('.sound-play-compact-actions');
        const answerArea = element.querySelector('.sound-play-answer-area')!;
        const answers = answerArea.getBoundingClientRect();
        const aboveAnswers = answerArea.previousElementSibling!.getBoundingClientRect();
        const countRow = element.querySelector('.sound-play-count-row')?.getBoundingClientRect();
        const check = element.querySelector('.sound-play-count-check')?.getBoundingClientRect();
        return {
          questionNearActions: actions.top - question.bottom <= 24,
          questionGroupCentered: Math.abs((question.top - focus.bottom) - (answers.top - aboveAnswers.bottom)) <= 3,
          answersAtBottom: answers.bottom >= innerHeight - 36,
          answersFit: answers.bottom <= innerHeight + 2 && answers.left >= 0 && answers.right <= innerWidth + 2,
          countAligned: !countRow || !check || Math.abs(countRow.width - check.width) <= 2,
        };
      })).toEqual({ questionNearActions: true, questionGroupCentered: true, answersAtBottom: true, answersFit: true, countAligned: true });
      } finally {
        console.log("fullscreen geometry", JSON.stringify(await round.evaluate(element => {
          const canvas = element.closest<HTMLElement>(".game-content")!;
          const answers = element.querySelector(".sound-play-answer-area")!;
          const rect = (node: Element) => {
            const box = node.getBoundingClientRect();
            return { top: box.top, bottom: box.bottom, height: box.height };
          };
          return {
            viewportHeight: innerHeight,
            visualViewportHeight: visualViewport?.height,
            canvas: rect(canvas),
            logicalCanvasHeight: canvas.offsetHeight,
            canvasBottomPadding: getComputedStyle(canvas).paddingBottom,
            canvasTransform: getComputedStyle(canvas).transform,
            round: rect(element),
            answers: rect(answers),
            answerBottomGap: innerHeight - answers.getBoundingClientRect().bottom,
          };
        })));
      }
    });
  }
}

/* Actual published hand PNGs, not mock dimensions. Exercise each round in
   normal and fullscreen portrait with the keyboard selected. */
for (const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932}]) {
 test(`all 29 alphabet images fit the portrait round at ${viewport.width}px`,async({page})=>{
  test.setTimeout(360_000);
  await page.setViewportSize(viewport);
  await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
  const check=async()=>{
   await expect.poll(()=>page.locator('.sign-flower-row').evaluate(row=>{
    const image=row.querySelector<HTMLImageElement>('[data-testid="hand-alphabet-letter"]');
    const flower=row.querySelector<HTMLElement>('.game-flower-scale');
    const upper=row.closest('.hint-flower-group');
    const keyboard=document.querySelector('[data-game-keyboard]');
    const title=document.querySelector('.title-menu-group');
    if(!image||!flower||!upper||!keyboard||!title||!image.complete||!image.naturalWidth)return false;
    const a=image.getBoundingClientRect(),b=flower.getBoundingClientRect(),u=upper.getBoundingClientRect(),k=keyboard.getBoundingClientRect(),t=title.getBoundingClientRect();
    const inside=(r:DOMRect)=>r.width>0&&r.height>0&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=Math.max(u.top,t.bottom)-2&&r.bottom<=Math.min(u.bottom,k.top)+2;
    const ok=inside(a)&&inside(b)&&a.right<=b.left+2&&getComputedStyle(image).objectFit==='contain';
    return ok || JSON.stringify({image:a.toJSON(),flower:b.toJSON(),upper:u.toJSON(),keyboard:k.toJSON(),title:t.toJSON(),row:row.getBoundingClientRect().toJSON(),objectFit:getComputedStyle(image).objectFit});
   })).toBe(true);
  };
  for (const [i,letter] of [...'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ'].entries()){
   await page.goto('/?lang=sv&entry=legacy.sv.'+String(622+i).padStart(4,'0'));
   const image=page.getByTestId('hand-alphabet-letter');
   await expect(image).toHaveAttribute('data-letter',letter);
   if(!await page.locator('[data-game-keyboard]').isVisible()){
    await page.getByRole('button',{name:'⌨️ Tangentbord',exact:true}).click();
   }
   await expect(page.locator('[data-game-keyboard]')).toBeVisible();
   await check();
   if([0,9,25,26,27,28].includes(i)) await page.screenshot({path:`test-results/sign-abc-${viewport.width}-${i}-normal.png`});
   if(i===0){
    const src=await image.getAttribute('src');
    await image.click();
    const zoom=page.getByTestId('sign-image-zoom');
    await expect(zoom.locator('img')).toHaveAttribute('src',src!);
    await zoom.getByRole('button',{name:'Stäng förstoring'}).click();
    await expect(zoom).toBeHidden();
    await check();
   }
   await page.getByRole('button',{name:'Helskärm',exact:true}).click();
   await expect(page.getByRole('button',{name:'Avsluta helskärm',exact:true})).toBeVisible();
   await check();
   if([0,9,25,26,27,28].includes(i)) await page.screenshot({path:`test-results/sign-abc-${viewport.width}-${i}-fullscreen.png`});
   await page.getByRole('button',{name:'Avsluta helskärm',exact:true}).click();
   await page.getByRole('button',{name:'Ja',exact:true}).click();
   await expect(page.getByRole('button',{name:'Helskärm',exact:true})).toBeVisible();
  }
 });
}
for(const viewport of [{width:320,height:568},{width:390,height:844},{width:1024,height:768},{width:1366,height:768}]){
 for(const [entry,stepCount] of [['legacy.sv.0616',1],['sv.sign.common.hav',2],['sv.sign.common.blackfisk',3]] as const){
  test(`published sign card ${entry} fits at ${viewport.width}px`,async({page})=>{
   await page.setViewportSize(viewport);
   await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
   await page.goto('/?lang=sv&entry='+entry);
   const card=page.getByTestId('word-sign-image');
   const flower=page.locator('.sign-flower-row .flower-canvas-wrap');
   const keyboard=page.locator('[data-game-keyboard]');
   await expect(card).toBeVisible();
   await expect(keyboard).toBeVisible();
   const check=async()=>await expect.poll(async()=>{
    const [a,b,k]=await Promise.all([card.boundingBox(),flower.boundingBox(),keyboard.boundingBox()]);
    const ok=!!a&&!!b&&!!k&&a.x>=-1&&a.x+a.width<=b.x+2&&b.x+b.width<=viewport.width+2&&a.y+a.height<=k.y+2&&b.y+b.height<=k.y+2;
    return ok || JSON.stringify({card:a,flower:b,keyboard:k});
   }).toBe(true);
   await check();
   const stacked = stepCount>1 && viewport.width<=480;
   const checkSteps=async(mode:'normal'|'fullscreen')=>{
    const scroll=card.getByTestId('portrait-sign-scroll');
    await expect(scroll.locator('[data-sign-step]')).toHaveCount(stepCount);
    await expect(scroll.locator('.portrait-sign-transition')).toHaveCount(stepCount-1);
    const source=await card.getAttribute('data-sign-source');
    expect(source).toBeTruthy();
    await expect.poll(()=>page.evaluate(src=>new Promise<boolean>(resolve=>{
     const image=new Image();image.onload=()=>resolve(image.naturalWidth>0);image.onerror=()=>resolve(false);image.src=src!;
    }),source)).toBe(true);
    const before=await keyboard.boundingBox();
    for(let n=1;n<=stepCount;n++){
     const step=scroll.locator(`[data-sign-step="${n}"]`);
     await step.evaluate(el=>el.scrollIntoView({block:'start'}));
     await expect.poll(()=>step.evaluate(el=>{
      const a=el.getBoundingClientRect(),b=el.closest('[data-testid="portrait-sign-scroll"]')!.getBoundingClientRect();
      const svg=el.querySelector('svg')!.getBoundingClientRect();
      return a.top>=b.top-2&&a.bottom<=b.bottom+2&&svg.width>0&&svg.height>0;
     })).toBe(true);
     await check();
     if(n<stepCount) await expect.poll(()=>step.evaluate(el=>{
      const arrow=el.parentElement?.nextElementSibling?.querySelector('.portrait-sign-transition');
      const scroll=el.closest('[data-testid="portrait-sign-scroll"]')!;
      if(!arrow)return false;
      const a=arrow.getBoundingClientRect(),b=scroll.getBoundingClientRect();
      return a.height>0&&a.top>=b.top-2&&a.bottom<=b.bottom+2;
     })).toBe(true);
     await page.screenshot({path:`test-results/sign-${entry}-${viewport.width}-${mode}-step${n}.png`,animations:'disabled'});
    }
    const after=await keyboard.boundingBox();
    expect(after!.y).toBeCloseTo(before!.y,0);
   };
   if(stacked){
    await checkSteps('normal');
    await card.getByRole('button',{name:/Förstora teckenbild|Förstora tecknet/}).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
   }else{
    const inner=card.locator('img');
    const image=await card.evaluate(el=>el.tagName==='IMG')?card:inner;
    await expect.poll(()=>image.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true);
    await page.screenshot({path:`test-results/sign-${entry}-${viewport.width}-normal.png`});
   }
   await page.getByRole('button',{name:'Helskärm',exact:true}).click();
   await expect(page.getByRole('button',{name:'Avsluta helskärm',exact:true})).toBeVisible();
   await check();
   if(stacked)await checkSteps('fullscreen');
   else await page.screenshot({path:`test-results/sign-${entry}-${viewport.width}-fullscreen.png`});
  });
 }
}
