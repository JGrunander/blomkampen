import {test,expect} from '@playwright/test';
test.beforeEach(async ({page})=>{
 await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
});
test('image questions show a portrait and accept alphabet guesses, never drag controls',async ({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/?lang=sv&entry=pop.image.simba.sv', { waitUntil: 'domcontentloaded' });
 const portrait=page.locator('svg.flower-side-art');
 await expect(portrait).toBeVisible();
 await expect(portrait).toHaveAttribute('aria-hidden', 'true');
 await expect(page.locator('.game-hint-card p')).toContainText('Vilken karaktär passar ledtrådarna till?');
 await expect(page.getByRole('button',{name:/Dra & Släpp/})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'S',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'S',exact:true}).click();
 await expect(page.getByRole('button',{name:'S',exact:true})).toBeDisabled();
 await page.screenshot({path:'test-results/character-simba-mobile.png',fullPage:true});
});
test('each category has an image question that works on a landscape tablet',async ({page})=>{
 await page.setViewportSize({width:1024,height:768});
 for(const id of ['simba','woody','chase']){
  await page.goto('/?lang=en&entry=pop.image.'+id+'.en', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('svg.flower-side-art')).toBeVisible();
  await expect(page.getByRole('button',{name:'Drag & Drop'})).toHaveCount(0);
 }
 await page.screenshot({path:'test-results/character-image-ipad.png',fullPage:true});
});

