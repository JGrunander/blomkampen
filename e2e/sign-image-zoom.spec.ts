import {test,expect} from '@playwright/test';

test.use({viewport:{width:1024,height:650},hasTouch:true});

const routes = [
  {url:'/?lang=sv&entry=legacy.sv.0648',type:'hand-alphabet-letter'},
  {url:'/?lang=sv&entry=legacy.sv.0616',type:'word-sign-image'},
  {url:'/dela/teckensprak/alfabet?lang=sv&entry=legacy.sv.0648',type:'hand-alphabet-letter'},
  {url:'/dela/teckensprak/vanliga-tecken?lang=sv&entry=legacy.sv.0616',type:'word-sign-image'},
] as const;

for(const {url,type} of routes) test('landscape sign zoom '+url,async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
  await page.goto(url);
  const original=page.getByTestId(type);
  await expect(original).toBeVisible();
  const src=await original.getAttribute('src');
  const letter=await original.getAttribute('data-letter');
  const initial=await original.boundingBox();
  expect(initial).not.toBeNull();
  const trigger=page.getByRole('button',{name:'Förstora teckenbild',exact:true});
  await expect(trigger).toBeVisible();
  await original.tap();
  const dialog=page.getByRole('dialog');
  const expanded=dialog.getByTestId('sign-image-zoom-expanded');
  await expect(expanded).toHaveAttribute('src',src!);
  await expect(expanded).toBeVisible();
  const rect=await expanded.boundingBox();
  expect(rect!.height).toBeGreaterThan(initial!.height);
  expect(rect!.width).toBeGreaterThan(initial!.width);
  expect(rect!.x).toBeGreaterThan(0);
  expect(rect!.y).toBeGreaterThan(0);
  expect(rect!.x+rect!.width).toBeLessThan(1024);
  expect(rect!.y+rect!.height).toBeLessThan(650);
  expect(await expanded.evaluate(el=>getComputedStyle(el).objectFit)).toBe('contain');
  await page.keyboard.press('A');
  await dialog.getByRole('button',{name:'Stäng förstoring'}).tap();
  await expect(dialog).toHaveCount(0);
  await expect(original).toHaveAttribute('src',src!);
  if(letter)await expect(original).toHaveAttribute('data-letter',letter);
  await trigger.tap();
  await expect(dialog).toBeVisible();
  await page.getByTestId('sign-image-zoom-backdrop').tap({position:{x:5,y:5}});
  await expect(dialog).toHaveCount(0);
  await expect(original).toHaveAttribute('src',src!);
  await trigger.tap();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

for(const url of ['/teckensprak','/dela/teckensprak/referens'])test('reference images all have zoom '+url,async({page})=>{
  await page.goto(url);
  await expect(page.getByRole('button',{name:'Förstora teckenbild'})).toHaveCount(29);
  for(const image of await page.getByTestId('hand-alphabet-letter').all()){
    const src=await image.getAttribute('src');
    await image.tap();
    await expect(page.getByRole('dialog').getByTestId('sign-image-zoom-expanded')).toHaveAttribute('src',src!);
    await page.getByRole('button',{name:'Stäng förstoring'}).tap();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
});
