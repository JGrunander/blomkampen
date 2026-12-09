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

// Compare rendered border boxes so automatic game scale and fullscreen are covered.
async function expectRoundActionHeights(page: import('@playwright/test').Page, pairSelector: string, matchHear = false) {
  const pair = page.locator(pairSelector + ':visible').first();
  const primary = pair.locator('[data-round-primary]');
  await expect(primary).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  // Preserve the actual visual style of the primary while showing its partner.
  const primaryStyle = () => primary.evaluate(button => {
    const css = getComputedStyle(button);
    return [css.color, css.backgroundColor, css.backgroundImage, css.borderRadius,
      css.fontSize, css.fontWeight, css.borderTopWidth];
  });
  await page.mouse.move(0,0);
  const originalStyle = await primaryStyle();
  await primary.click();
  // Remove the pointer from the primary so its intentional :hover styling is not compared.
  await page.mouse.move(0,0);
  const undo = pair.locator('[data-round-undo]');
  await expect(undo).toBeVisible();
  await expect.poll(() => pair.evaluate((element, matchHear) => {
    const primaryButton = element.querySelector('[data-round-primary]')!;
    const undoButton = element.querySelector('[data-round-undo]')!;
    const primary = primaryButton.getBoundingClientRect();
    const undo = undoButton.getBoundingClientRect();
    const hear = matchHear ? element.parentElement!.querySelector('[data-round-hear]')!.getBoundingClientRect() : null;
    // Ignore intentionally hidden/absolute icon-only labels, but not visible labels
    // or icons that escape their button or overlap one another.
    const childrenFit = (button: Element) => {
      const bounds = button.getBoundingClientRect();
      const visible = Array.from(button.children).filter(child => {
        const css = getComputedStyle(child);
        return css.visibility !== 'hidden' && css.display !== 'none';
      }).map(child => child.getBoundingClientRect());
      return visible.every((r,i) => r.left >= bounds.left - 1 && r.right <= bounds.right + 1 &&
        r.top >= bounds.top - 1 && r.bottom <= bounds.bottom + 1 &&
        visible.slice(i+1).every(other => r.right <= other.left+1 || other.right <= r.left+1 ||
          r.bottom <= other.top+1 || other.bottom <= r.top+1));
    };
    return {
      undoHeight: Math.abs(undo.height - primary.height * .9) < 1,
      sameWidth: Math.abs(undo.width - primary.width) < 1,
      centered: Math.abs((undo.top + undo.bottom) - (primary.top + primary.bottom)) < 2,
      separate: primary.right <= undo.left + 1,
      hearHeight: !hear || Math.abs(hear.height - primary.height) < 1,
      contentFits: childrenFit(primaryButton) && childrenFit(undoButton),
      horizontalFit: primary.left >= -1 && undo.right <= innerWidth+1,
    };
  }, matchHear), {timeout: 2000, intervals: [50,100,200]}).toEqual({undoHeight:true, sameWidth:true, centered:true, separate:true, hearHeight:true, contentFits:true, horizontalFit:true});
  await expect.poll(primaryStyle,{timeout:400,intervals:[50,100]}).toEqual(originalStyle);
  await undo.click();
  await expect(undo).toBeHidden();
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
    const minimumClueLength = 55;
    const searchLimit = 32;
    const advanceRound = async () => {
      const previousClue = await clue.innerText();
      await nextWord.click();
      await expect(clue).not.toHaveText(previousClue);
      await expect(clue).toBeVisible();
    };
    for (let round = 0; round < 3; round++) {
      await advanceRound();
    }
    // Sample a clue at least as long as the original 55-character layout fixture.
    // Adding words can move that particular clue to a different round.
    let clueLength = (await clue.innerText()).trim().length;
    for (let attempt = 0; clueLength < minimumClueLength && attempt < searchLimit; attempt++) {
      await advanceRound();
      clueLength = (await clue.innerText()).trim().length;
    }
    expect(clueLength, 'a long clue is reachable from the shared word queue')
      .toBeGreaterThanOrEqual(minimumClueLength);
    await expectReachable(page, true);
  });
}

for (const language of ['sv', 'en', 'fi', 'nb', 'da', 'es', 'fr', 'de', 'sr', 'zh-Hans', 'ja', 'ko']) {
  test(`layout remains reachable in ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: 1180, height: 720 });
    await prepare(page, language);
    await expectReachable(page, false);
    await expectRoundActionHeights(page, '.round-word-actions');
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
    await expectRoundActionHeights(page, '.sound-play-next-pair', true);
  });
}

test('first-visit size settings and normal controls fit on a landscape tablet', async ({ page }) => {
  await page.setViewportSize({ width: 1180, height: 720 });
  await prepare(page, 'sv', false);
  const sizeSettings = page.getByRole('button', { name: 'Spelinställningar', exact: true });
  await expect(sizeSettings).toBeVisible();
  await expect(sizeSettings).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
  await page.getByRole('button',{name:'Zooma spelet',exact:true}).click();
  await page.getByRole('region',{name:'Zooma spelet',exact:true}).getByRole('button',{name:'Zooma spelet',exact:true}).click();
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
  await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
  await page.getByRole('button',{name:'Zooma spelet',exact:true}).click();
  await page.getByRole('region',{name:'Zooma spelet',exact:true}).getByRole('button',{name:'Zooma spelet',exact:true}).click();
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

for (const viewport of [{width:390,height:844},{width:844,height:390},{width:820,height:1180},{width:1180,height:820},{width:1440,height:900}]) {
  test(`round action heights at ${viewport.width}x${viewport.height}`, async ({page}) => {
    await page.setViewportSize(viewport);
    await prepare(page);
    await expectRoundActionHeights(page, '.round-word-actions');
    await page.goto('/?lang=sv');
    await page.locator('[data-start-game="sound"]').click();
    await expectRoundActionHeights(page, '.sound-play-next-pair', true);
    if (await page.evaluate(() => document.fullscreenEnabled)) {
      await page.getByRole('button',{name:'Helskärm',exact:true}).click();
      await expect(page.locator('.word-game-shell')).toHaveAttribute('data-fullscreen','true');
      await expectRoundActionHeights(page, '.sound-play-next-pair', true);
    }
  });
}


// Real touch contexts, not just desktop browsers resized to tablet dimensions.
for (const viewport of [{width:820,height:1180},{width:1180,height:820}]) {
  test.describe('touch tablet round actions '+viewport.width+'x'+viewport.height, () => {
    test.use({viewport, hasTouch:true, isMobile:true});
    test('round actions restore the actual sign or beginner round', async ({page}) => {
      await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));

      await page.goto('/dela/teckensprak/alfabet?lang=sv');
      const letter = page.getByTestId('hand-alphabet-letter').first();
      await expect(letter).toBeVisible();
      await page.getByRole('button',{name:'⌨️ Tangentbord',exact:true}).click();
      const initialLetter = await letter.getAttribute('data-letter');
      await expectRoundActionHeights(page,'.round-word-actions');
      await expect(letter).toHaveAttribute('data-letter',initialLetter!);
      await page.getByRole('button',{name:'Byt till dra och släpp',exact:true}).click();
      await expectRoundActionHeights(page,'.round-word-actions');
      await expect(letter).toHaveAttribute('data-letter',initialLetter!);

      await page.goto('/?lang=sv&entry=sv.sign.common.sjohast');
      const picture = page.getByTestId('word-sign-image');
      await expect(picture).toBeVisible();
      const initialImage = await picture.getAttribute('src');
      await expectRoundActionHeights(page,'.round-word-actions');
      await expect(picture).toHaveAttribute('src',initialImage!);

      await page.goto('/?lang=sv');
      await page.locator('[data-start-game="sound"]').click();
      await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
      await page.locator('[data-game-settings-overlay]').getByRole('button',{name:'Välj träning',exact:true}).click();
      await page.getByRole('dialog').locator('[data-practice-mode="beginner"]').click();
      const beginner = page.locator('[data-beginner-play]');
      await expect(beginner).toBeVisible();
      const initialId = await beginner.getAttribute('data-beginner-current-id');
      await expectRoundActionHeights(page,'.round-word-actions');
      await expect(beginner).toHaveAttribute('data-beginner-current-id',initialId!);
    });
  });
}

// The same measured geometry contract applies to each active word language.
for (const language of ['sv', 'en', 'fi', 'nb', 'da', 'es', 'fr', 'de', 'sr', 'zh-Hans', 'ja', 'ko']) {
  test('round action geometry in '+language, async ({page}) => {
    await page.setViewportSize({width:1180,height:820});
    await prepare(page, language);
    await expectRoundActionHeights(page, '.round-word-actions');
    await page.goto('/?lang='+encodeURIComponent(language));
    await page.locator('[data-start-game="sound"]').click();
    await expectRoundActionHeights(page, '.sound-play-next-pair', true);
  });
}
