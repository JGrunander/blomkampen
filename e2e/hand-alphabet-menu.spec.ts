import {test,expect} from '@playwright/test';
for (const path of ['/', '/dela/alla-ord']) test(`hand alphabet can be played from the pupil category menu on ${path}`,async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
 await page.goto(`${path}?lang=sv`);
 await page.locator('[data-start-game="word"]').click();
 await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
 await page.getByRole('button',{name:'Alla ord',exact:true}).click();
 const categories=page.getByRole('dialog',{name:'Vad vill du träna?'});
 await expect(categories.getByRole('heading',{name:'Teckenspråk',exact:true})).toBeVisible();
 await expect(categories.getByRole('button',{name:/Vanliga tecken/})).toBeEnabled();
 await categories.getByRole('button',{name:/Alfabet/}).click();
 await categories.getByRole('button',{name:/Träna på.*Alfabet/}).click();
 await expect(page.getByTestId('hand-alphabet-letter')).toBeVisible();
 await page.getByRole('button',{name:'⌨️ Tangentbord',exact:true}).click();
 const letter=await page.getByTestId('hand-alphabet-letter').getAttribute('data-letter');
 await page.getByRole('button',{name:letter!,exact:true}).click();
 const result=page.getByRole('dialog');
 await expect(result.getByText(letter!,{exact:true})).toBeVisible();
 await result.getByRole('button',{name:'Nästa',exact:true}).click();
 await expect(result).toBeHidden();
 await expect(page.getByTestId('hand-alphabet-letter')).toBeVisible();
});
for(const [i,word] of ['HEJ','HEJDÅ','TACK','SNÄLL','FÖRLÅT','JA'].entries())test('restored word sign '+word,async({page})=>{
 await page.goto('/?lang=sv&entry=legacy.sv.'+String(616+i).padStart(4,'0'));
 const picture=page.getByTestId('word-sign-image');await expect(picture).toBeVisible();
 expect(await picture.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true);
 const zoomAlt = word === 'TACK'
   ? 'L-handen rör vid hakan och förs framåt.'
   : 'Svenskt ordtecken i förstoring';
 await page.getByRole('button',{name:'Förstora teckenbild'}).click();
 const enlargedImage = page.getByTestId('sign-image-zoom').getByRole('img',{name:zoomAlt,exact:true});
 await expect(enlargedImage).toBeVisible();
 await expect(enlargedImage).toHaveAttribute('src',(await picture.getAttribute('src'))!);
});

for (const [url, imageId] of [
  ['/dela/teckensprak/alfabet?lang=sv', 'hand-alphabet-letter'],
  ['/teckensprak', 'hand-alphabet-letter'],
  ['/dela/teckensprak/referens', 'hand-alphabet-letter'],
] as const) test('sign zoom preserves the current image: '+url, async ({page}) => {
  await page.setViewportSize({width:1024,height:768});
  await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
  await page.goto(url);
  const alphabetReference = url.endsWith('/referens') || url === '/teckensprak';
  const image = alphabetReference
    ? page.getByTestId(imageId).and(page.locator('[data-letter="Ö"]'))
    : page.getByTestId(imageId).first();
  await expect(image).toBeVisible();
  if (alphabetReference) await expect(image).toHaveAttribute('src', '/sign-language/alphabet/oe.svg');
  const source=await image.getAttribute('src');
  await image.click();
  const dialog=page.getByTestId('sign-image-zoom');
  await expect(dialog).toBeVisible();
  const large=dialog.getByRole('img',{name:/ i förstoring$/});
  await expect(large).toHaveAttribute('src', source!);
  await expect.poll(()=>large.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true);
  const geometry=await large.evaluate((el:HTMLImageElement)=>{
    const r=el.getBoundingClientRect();
    return {inside:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight, ratioError:Math.abs(r.width/r.height-el.naturalWidth/el.naturalHeight)};
  });
  expect(geometry.inside).toBe(true);
  expect(geometry.ratioError).toBeLessThan(0.03);
  await dialog.getByRole('button',{name:'Stäng förstoring'}).click();
  await expect(dialog).toBeHidden();
  await expect(image).toHaveAttribute('src',source!);
  await image.click();
  await expect(dialog).toBeVisible();
  await page.getByTestId('sign-image-zoom-overlay').click({position:{x:4,y:4}});
  await expect(dialog).toBeHidden();
  await expect(image).toHaveAttribute('src',source!);
});


/** Stable entry IDs are essential: the one-step image and the three-step
 * strip use different accessible triggers, dialogs and mobile media. */
for (const viewport of [{ width: 1024, height: 768 }, { width: 390, height: 844 }]) {
  for (const route of ['/', '/dela/teckensprak/vanliga-tecken']) {
    test(`one-step sign zoom preserves SJÖHÄST on ${route} at ${viewport.width}×${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen', '1'));
      await page.goto(route + '?lang=sv&entry=sv.sign.common.sjohast');
      const source = '/sign-language/words/sjohast.webp';
      const original = page.getByTestId('word-sign-image');
      const trigger = page.getByRole('button', { name: 'Förstora teckenbild', exact: true });
      const dialog = page.getByTestId('sign-image-zoom');
      const enlarged = dialog.getByRole('img', { name: 'Svenskt ordtecken i förstoring', exact: true });
      await expect(original).toBeVisible();
      await expect(original).toHaveAttribute('src', source);
      await expect.poll(() => original.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      await trigger.click();
      await expect(dialog).toBeVisible();
      await expect(enlarged).toHaveAttribute('src', source);
      // Keep the exact acceptance bounds; retain geometry and CSS diagnostics on failure.
      try {
        await expect.poll(() => enlarged.evaluate((el: HTMLImageElement) => {
          if (!el.complete || !el.naturalWidth || !el.naturalHeight) return false;
          const r = el.getBoundingClientRect();
          return r.height > 0 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight
            && Math.abs(r.width / r.height - el.naturalWidth / el.naturalHeight) < 0.03;
        })).toBe(true);
      } catch (error) {
        console.error('Word-sign zoom geometry', await enlarged.evaluate((el: HTMLImageElement) => {
          const r = el.getBoundingClientRect(), css = getComputedStyle(el);
          return JSON.stringify({ rect: r.toJSON(), viewport: [innerWidth, innerHeight],
            natural: [el.naturalWidth, el.naturalHeight], complete: el.complete,
            css: { width: css.width, height: css.height, maxWidth: css.maxWidth,
              maxHeight: css.maxHeight, aspectRatio: css.aspectRatio, objectFit: css.objectFit } });
        }));
        throw error;
      }
      await dialog.getByRole('button', { name: 'Stäng förstoring', exact: true }).click();
      await expect(dialog).toBeHidden();
      await expect(original).toHaveAttribute('src', source);
      await original.click();
      await expect(dialog).toBeVisible();
      await expect(enlarged).toHaveAttribute('src', source);
      await page.getByTestId('sign-image-zoom-overlay').click({ position: { x: 4, y: 4 } });
      await expect(dialog).toBeHidden();
      await expect(original).toHaveAttribute('src', source);
    });

    test(`three-step sign zoom preserves SJÖSTJÄRNA on ${route} at ${viewport.width}×${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen', '1'));
      await page.goto(route + '?lang=sv&entry=sv.sign.common.sjostjarna');
      const source = '/sign-language/words/sjostjarna.webp';
      const mobileSource = '/sign-language/sjostjarna-mobile.webp';
      const original = page.getByTestId('word-sign-image');
      const trigger = page.getByRole('button', { name: 'Förstora tecknet', exact: true });
      const dialog = page.getByRole('dialog', { name: 'Svenskt ordtecken', exact: true });
      const small = viewport.width < 600;
      const preview = original.getByRole('button', { name: 'Steg 1 av 3, visa nästa', exact: true });
      const image = original.getByRole('img', { name: 'Tecknets tre steg', exact: true });
      await expect(original).toBeVisible();
      if (small) {
        await expect(preview).toBeVisible();
        expect(await preview.evaluate(el => getComputedStyle(el).backgroundImage)).toContain(mobileSource);
      } else {
        await expect(image).toHaveAttribute('src', source);
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      }
      await trigger.click();
      await expect(dialog).toBeVisible();
      if (small) {
        const first = dialog.getByRole('button', { name: 'Steg 1 av 3, visa nästa', exact: true });
        await expect(first).toBeVisible();
        expect(await first.evaluate(el => getComputedStyle(el).backgroundImage)).toContain(mobileSource);
        await expect.poll(() => first.evaluate(el => {
          const r = el.getBoundingClientRect();
          return r.height > 0 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight
            && Math.abs(r.width / r.height - 1) < 0.03;
        })).toBe(true);
        await dialog.getByRole('button', { name: 'Nästa steg', exact: true }).click();
        await expect(dialog.getByRole('button', { name: 'Steg 2 av 3, visa nästa', exact: true })).toBeVisible();
        await dialog.getByRole('button', { name: 'Föregående steg', exact: true }).click();
        await expect(first).toBeVisible();
      } else {
        const enlarged = dialog.getByRole('img', { name: 'Tecknets tre steg', exact: true });
        await expect(enlarged).toHaveAttribute('src', source);
        await expect.poll(() => enlarged.evaluate((el: HTMLImageElement) => {
          if (!el.complete || !el.naturalWidth || !el.naturalHeight) return false;
          const r = el.getBoundingClientRect();
          return r.height > 0 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight
            && Math.abs(r.width / r.height - el.naturalWidth / el.naturalHeight) < 0.03;
        })).toBe(true);
      }
      await dialog.getByRole('button', { name: 'Close', exact: true }).click();
      await expect(dialog).toBeHidden();
      if (small) {
        await expect(preview).toBeVisible();
        expect(await preview.evaluate(el => getComputedStyle(el).backgroundImage)).toContain(mobileSource);
      } else await expect(image).toHaveAttribute('src', source);
      await trigger.click();
      await expect(dialog).toBeVisible();
      if (small) {
        const first = dialog.getByRole('button', { name: 'Steg 1 av 3, visa nästa', exact: true });
        await expect(first).toBeVisible();
        expect(await first.evaluate(el => getComputedStyle(el).backgroundImage)).toContain(mobileSource);
      } else await expect(dialog.getByRole('img', { name: 'Tecknets tre steg', exact: true })).toHaveAttribute('src', source);
      await page.mouse.click(4, 4);
      await expect(dialog).toBeHidden();
      if (small) {
        await expect(preview).toBeVisible();
        expect(await preview.evaluate(el => getComputedStyle(el).backgroundImage)).toContain(mobileSource);
      } else await expect(image).toHaveAttribute('src', source);
    });
  }
}

for (const viewport of [
  { width: 1024, height: 768 },
  { width: 390, height: 844 },
  { width: 1366, height: 768 },
]) test(`wide word sign fits beside the flower at ${viewport.width}×${viewport.height}`, async ({ page }) => {
  await page.setViewportSize(viewport);
  await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen', '1'));
  await page.goto('/?lang=sv&entry=sv.sign.common.sjohast');
  const picture = page.getByTestId('word-sign-image');
  const flower = page.locator('.sign-flower-row .flower-canvas-wrap');
  const keyboard = page.locator('[data-game-keyboard]');
  await expect(picture).toBeVisible();
  await expect(keyboard).toBeVisible();
  await expect(picture).toHaveAttribute('src', '/sign-language/words/sjohast.webp');
  await expect.poll(() => picture.evaluate((image: HTMLImageElement) =>
    image.complete && image.naturalWidth > image.naturalHeight)).toBe(true);
  await expect.poll(async () => {
    const [imageBox, flowerBox, keyboardBox] = await Promise.all([
      picture.boundingBox(), flower.boundingBox(), keyboard.boundingBox(),
    ]);
    if (!imageBox || !flowerBox || !keyboardBox) return false;
    return imageBox.x >= 0 && imageBox.x + imageBox.width <= flowerBox.x + 2
      && flowerBox.x + flowerBox.width <= viewport.width + 2
      && imageBox.y + imageBox.height <= keyboardBox.y + 2;
  }).toBe(true);
  await page.getByRole('button', { name: 'Förstora teckenbild' }).click();
  const dialog = page.getByTestId('sign-image-zoom');
  await expect(dialog.getByRole('img', { name: 'Svenskt ordtecken i förstoring', exact: true })).toHaveAttribute('src', '/sign-language/words/sjohast.webp');
  await expect.poll(() => dialog.evaluate(element => {
    const bounds = element.getBoundingClientRect();
    return bounds.left >= 0 && bounds.top >= 0 && bounds.right <= innerWidth && bounds.bottom <= innerHeight;
  })).toBe(true);
});

/** #657: the compact answer, image and flower must retain separate space. */
for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
  test.describe(`compact common sign ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    for (const route of ['/', '/dela/teckensprak/vanliga-tecken']) {
      test(`#657 fits the full clue and picture next to the flower on ${route}`, async ({ page }) => {
        await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen', '1'));
        await page.goto(route + '?lang=sv&entry=sv.sign.common.sjohast');
        const shell = page.locator('[data-compact-common-sign]');
        const picture = shell.getByTestId('word-sign-image');
        const flower = shell.locator('.sign-flower-row .flower-canvas-wrap');
        const keyboard = shell.locator('[data-game-keyboard]');
        const clue = shell.locator('.hint-clue-text');
        await expect(picture).toHaveAttribute('src', '/sign-language/words/sjohast.webp');
        await expect(keyboard).toBeVisible();
        await expect(clue).toBeVisible();
        await expect.poll(async () => {
          const [i, f, k] = await Promise.all([picture.boundingBox(), flower.boundingBox(), keyboard.boundingBox()]);
          if (!i || !f || !k) return {missing:{image:!i,flower:!f,keyboard:!k}};
          const checks = {
            imageInViewport: i.x >= -1,
            imageBeforeFlower: i.x + i.width <= f.x + 2,
            flowerInViewport: f.x + f.width <= viewport.width + 2,
            keyboardBelowBoth: Math.max(i.y + i.height, f.y + f.height) <= k.y + 2,
          };
          return Object.values(checks).every(Boolean) ? {pass:true} : {pass:false,checks,boxes:{i,f,k}};
        }).toEqual({pass:true});
        await expect.poll(() => clue.evaluate(el => {
          const range = document.createRange(); range.selectNodeContents(el);
          const tops: number[] = [];
          for (const rect of Array.from(range.getClientRects())) {
            if (rect.width > 0 && !tops.some(top => Math.abs(top - rect.top) < 1)) tops.push(rect.top);
          }
          return tops.length > 0 && tops.length <= 3 && parseFloat(getComputedStyle(el).fontSize) >= 12;
        })).toBe(true);
        await expect.poll(() => picture.evaluate(el => getComputedStyle(el).objectFit)).toBe('contain');
        await expect.poll(() => flower.evaluate(el => Number(getComputedStyle(el).getPropertyValue('--common-sign-flower-scale')))).toBeGreaterThanOrEqual(.40);
      });
    }
  });
}
