import {test,expect} from '@playwright/test';

for(const viewport of [{width:768,height:1024},{width:1024,height:768}]){
 test.describe(`touch tablet ${viewport.width}×${viewport.height}`,()=>{
  test.use({viewport,hasTouch:true,isMobile:true,deviceScaleFactor:1});
  for(const mode of ['keyboard','drag'] as const) test(`one centered answer target in ${mode} mode`,async({page})=>{
   await page.addInitScript(()=>{localStorage.setItem('blomkampen.audioIntroSeen','1');localStorage.setItem('blomkampen.hideSizeText','1');localStorage.setItem('blomkampen.audioMuted','1');});
   await page.goto('/dela/teckensprak/alfabet?lang=sv');
   await page.getByRole('button',{name:mode==='keyboard'?'⌨️ Tangentbord':'✋ Dra & Släpp',exact:true}).click();
   const host=page.locator('[data-sign-tablet-answer-host]');
   await expect(host).toBeVisible();
   await expect(host.locator('[data-sign-round-answer]')).toHaveCount(1);
   await expect(page.locator('[data-sign-round-answer]')).toHaveCount(1);
   const target=host.locator(mode==='drag'?'[data-sign-drop-slot]':'.word-letter-well');
   await expect(target).toHaveCount(1);
   await expect(target).toHaveText('?');
   await expect(target).toHaveCSS('width','42px');
   await expect(target).toHaveCSS('height','48px');
   const before=await target.boundingBox();
   const img=page.locator('.sign-character');
   const flower=page.locator('.sign-flower-row .flower-canvas-wrap');
   const letter=await page.getByTestId('hand-alphabet-letter').getAttribute('data-letter');
   const keyboard=mode==='keyboard'?page.locator('[data-game-keyboard]'):page.locator('[data-drag-keyboard]');
   const keys=mode==='keyboard'?keyboard.locator('[data-testid="letter-row"] > div > button:first-child'):keyboard.locator('[data-drag-keys] > div > div');
   await expect(keys).toHaveCount(29);
   await expect.poll(async()=>{
    const [i,a,f,k]=await Promise.all([img.boundingBox(),target.boundingBox(),flower.boundingBox(),keys.first().boundingBox()]);
    return !!i&&!!a&&!!f&&!!k&&i.x+i.width<=a.x+2&&a.x+a.width<=f.x+2&&Math.abs((a.x-i.x-i.width)-(f.x-a.x-a.width))<=2&&Math.abs((i.y+i.height/2)-(a.y+a.height/2))<20&&Math.abs((f.y+f.height/2)-(a.y+a.height/2))<25&&a.width<i.width*.8&&k.height>=42&&k.y>=a.y+a.height&&k.x>=0;
   }).toBe(true);
   const wrong=keys.filter({hasNotText:new RegExp('^'+letter+'$')}).first();
   if(mode==='keyboard') await wrong.click();
   else {
    const from=(await wrong.boundingBox())!,to=(await target.boundingBox())!;
    await page.mouse.move(from.x+from.width/2,from.y+from.height/2);
    await page.mouse.down();
    await page.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:10});
    await page.mouse.up();
   }
   await expect(target).toHaveText('?');
   if(mode==='keyboard') await expect(wrong).toBeDisabled();
   else await expect(wrong).not.toBeVisible();
   const key=keys.filter({hasText:new RegExp('^'+letter+'$')});
   if(mode==='keyboard') await key.click();
   else {
    const from=(await key.boundingBox())!,to=(await target.boundingBox())!;
    await page.mouse.move(from.x+from.width/2,from.y+from.height/2);
    await page.mouse.down();
    await page.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:10});
    await page.mouse.up();
   }
   await expect(host.locator('[data-sign-round-answer]')).toContainText(letter!);
   await expect(target).toHaveText(letter!);
   await expect(target).toHaveCSS('width','42px');
   await expect(target).toHaveCSS('height','48px');
   const after=await target.boundingBox();
   expect(before).not.toBeNull(); expect(after).not.toBeNull();
   for(const axis of ['x','y','width','height'] as const) expect(Math.abs(after![axis]-before![axis])).toBeLessThanOrEqual(2);
   if(mode==='drag') await expect(keyboard.locator('[data-drag-keys]')).toBeHidden();
   const result=page.getByRole('dialog');
   await expect(result.getByText(letter!,{exact:true})).toBeVisible();
   await result.getByRole('button',{name:'Nästa',exact:true}).click();
   await expect(result).toBeHidden();
   await expect(target).toHaveText('?');
   await expect(keys.first()).toBeVisible();
  });
 });
}
