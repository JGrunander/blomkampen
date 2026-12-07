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
 await page.getByRole('button',{name:'Förstora teckenbild'}).click();await expect(page.getByRole('dialog').getByRole('img',{name:'Svenskt ordtecken i förstoring'})).toBeVisible();
});

for (const [url, imageId] of [
  ['/dela/teckensprak/alfabet?lang=sv', 'hand-alphabet-letter'],
  ['/dela/teckensprak/vanliga-tecken?lang=sv', 'word-sign-image'],
  ['/teckensprak', 'hand-alphabet-letter'],
  ['/dela/teckensprak/referens', 'hand-alphabet-letter'],
] as const) test('sign zoom preserves the current image: '+url, async ({page}) => {
  await page.setViewportSize({width:1024,height:768});
  await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
  await page.goto(url);
  const image=page.getByTestId(imageId).first();
  await expect(image).toBeVisible();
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
  await expect(dialog.getByRole('img')).toHaveAttribute('src', '/sign-language/words/sjohast.webp');
  await expect.poll(() => dialog.evaluate(element => {
    const bounds = element.getBoundingClientRect();
    return bounds.left >= 0 && bounds.top >= 0 && bounds.right <= innerWidth && bounds.bottom <= innerHeight;
  })).toBe(true);
});

test('common signs theme picker is part of Game Settings', async ({page}) => {
 await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
 await page.goto('/?lang=sv');
 await page.locator('[data-start-game="word"]').click();
 const settings=page.getByRole('button',{name:'Spelinställningar',exact:true});
 await settings.click();
 const allWords=page.getByRole('button',{name:'Alla ord',exact:true});
 await expect(allWords).toContainText('Välj träning');
 await allWords.click();
 const categories=page.getByRole('dialog',{name:'Vad vill du träna?'});
 await categories.getByRole('button',{name:/^Vanliga tecken$/}).click();
 await categories.getByRole('button',{name:/Träna på Vanliga tecken/}).click();
 const theme=page.getByRole('combobox',{name:'Välj tema',exact:true});
 await expect(theme).toBeHidden();
 await settings.click();
 await expect(theme).toBeVisible();
 await expect(theme).toHaveValue('');
 await expect(theme.getByRole('option',{name:'Alla teman',exact:true})).toHaveCount(1);
 await theme.selectOption({index:1});
 await expect(theme).not.toHaveValue('');
 await theme.selectOption('');
 await expect(theme).toHaveValue('');
});
