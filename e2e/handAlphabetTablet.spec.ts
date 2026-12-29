import {test,expect,type Locator,type Page} from '@playwright/test';

// What a player sees of the flower. Its own box also has an empty quarter on each side.
const flowerBoxes='.sign-flower-row .flower-canvas-wrap';
const visibleFlowerBox=(page:Page)=>page.locator(flowerBoxes).evaluate(wrap=>{
 const painted=[...wrap.querySelectorAll('*')].filter(element=>{
  const style=getComputedStyle(element);
  return element.getBoundingClientRect().width>2&&(style.backgroundColor!=='rgba(0, 0, 0, 0)'||style.backgroundImage!=='none');
 }).map(element=>element.getBoundingClientRect());
 const x=Math.min(...painted.map(box=>box.left)),right=Math.max(...painted.map(box=>box.right)),own=wrap.getBoundingClientRect();
 return {x,y:own.y,width:right-x,height:own.height};
});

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
   await expect(target).toHaveCSS('width',mode==='drag'?'55.1875px':'48.2969px');
   await expect(target).toHaveCSS('height','55.1875px');
   const slotSize=await target.evaluate(element=>{
     const style=getComputedStyle(element);
     return {width:Number.parseFloat(style.width),height:Number.parseFloat(style.height)};
   });
   // The typing box and the round drag target are equally tall (owner decision 26 December).
   expect(slotSize.width).toBeCloseTo(mode==='drag'?slotSize.height:42*1.15,1);
   expect(slotSize.height).toBeCloseTo(48*1.15,1);
   const before=await target.boundingBox();
   const img=page.locator('.sign-character');
   const letter=await page.getByTestId('hand-alphabet-letter').getAttribute('data-letter');
   const keyboard=mode==='keyboard'?page.locator('[data-game-keyboard]'):page.locator('[data-drag-keyboard]');
   const keys=mode==='keyboard'?keyboard.locator('[data-testid="letter-row"] > div > button:first-child'):keyboard.locator('[data-drag-keys] > div > div');
   await expect(keys).toHaveCount(29);
   await expect.poll(async()=>{
    const [i,a,f,k]=await Promise.all([img.boundingBox(),target.boundingBox(),visibleFlowerBox(page),keys.first().boundingBox()]);
    return !!i&&!!a&&!!f&&!!k&&i.x+i.width<=a.x+2&&a.x+a.width<=f.x+2&&Math.abs(a.x+a.width/2-page.viewportSize()!.width/2)<=2&&Math.abs(2*(a.x+a.width/2)-(i.x+i.width/2)-(f.x+f.width/2))<=3&&Math.abs((i.y+i.height/2)-(a.y+a.height/2))<20&&Math.abs((f.y+f.height/2)-(a.y+a.height/2))<25&&a.width<i.width*.8&&k.height>=42&&k.y>=a.y+a.height&&k.x>=0;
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
   const afterWrong=await target.boundingBox();
   expect(before).not.toBeNull(); expect(afterWrong).not.toBeNull();
   for(const axis of ['x','y','width','height'] as const) expect(Math.abs(afterWrong![axis]-before![axis])).toBeLessThanOrEqual(2);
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
   await expect(target).toHaveCSS('width',mode==='drag'?'55.1875px':'48.2969px');
   await expect(target).toHaveCSS('height','55.1875px');
   const after=await target.boundingBox();
   expect(before).not.toBeNull(); expect(after).not.toBeNull();
   for(const axis of ['x','y','width','height'] as const) expect(Math.abs(after![axis]-before![axis])).toBeLessThanOrEqual(2);
   if(mode==='drag') await expect(keyboard.locator('[data-drag-keys]')).toBeHidden();
   const result=page.getByRole('dialog');
   await expect(result.getByText(letter!,{exact:true})).toBeVisible();
   await result.getByRole('button',{name:'Nästa',exact:true}).click();
   await expect(result).toBeHidden();
   await expect(target).toHaveText('?');
   const afterNext=await target.boundingBox();
   expect(before).not.toBeNull(); expect(afterNext).not.toBeNull();
   for(const axis of ['x','y','width','height'] as const) expect(Math.abs(afterNext![axis]-before![axis])).toBeLessThanOrEqual(2);
   await expect(keys.first()).toBeVisible();
  });
 });
}

const signShareRoute = '/dela/teckensprak/alfabet?lang=sv';
const desktopViewports = [
  { width: 1280, height: 800 },
  { width: 1366, height: 768 },
  { width: 1920, height: 1080 },
  // An ordinary laptop window: tabs, address bar and taskbar take their share.
  {width:1366,height:625},
];

async function openSharedAlphabet(page: Page, mode: 'keyboard' | 'drag', route = signShareRoute) {
  await page.addInitScript(() => {
    localStorage.setItem('blomkampen.audioIntroSeen','1');
    localStorage.setItem('blomkampen.hideSizeText','1');
    localStorage.setItem('blomkampen.audioMuted','1');
  });
  await page.goto(route);
  await page.getByRole('button',{name:mode==='keyboard'?'⌨️ Tangentbord':'✋ Dra & Släpp',exact:true}).click();
}

async function expectStableBox(page: Page, target: Locator, expected: NonNullable<Awaited<ReturnType<Locator['boundingBox']>>>, scroll: {x:number;y:number}) {
  const actual = await target.boundingBox();
  const currentScroll = await page.evaluate(()=>({x:window.scrollX,y:window.scrollY}));
  expect(actual).not.toBeNull();
  expect(currentScroll).toEqual(scroll);
  for (const axis of ['x','y','width','height'] as const) {
    expect(Math.abs(actual![axis] - expected[axis]),`${axis} changed from ${expected[axis]} to ${actual![axis]}`).toBeLessThanOrEqual(2);
  }
}

async function verifyDesktopRound(page: Page, mode: 'keyboard' | 'drag', sizeMode: 'auto' | 'manual' = 'auto') {
  await expect.poll(()=>page.evaluate(()=>matchMedia('(pointer: fine)').matches)).toBe(true);
  const shell = page.locator('.word-game-shell');
  const host = page.locator('[data-sign-tablet-answer-host]');
  await expect(shell).toHaveAttribute('data-sign-tablet-layout','true');
  await expect(shell).toHaveAttribute('data-size-mode',sizeMode);
  await expect(host).toBeVisible();
  await expect(host.locator('[data-sign-round-answer]')).toHaveCount(1);
  await expect(page.locator('[data-sign-round-answer]')).toHaveCount(1);
  const target = host.locator(mode==='drag'?'[data-sign-drop-slot]':'.word-letter-well');
  await expect(target).toHaveCount(1);
  await expect(target).toHaveText('?');
  await expect(target).toHaveCSS('width',mode==='drag'?'55.1875px':'48.2969px');
  await expect(target).toHaveCSS('height','55.1875px');

  const image = page.locator('.sign-character');
  const letter = await page.getByTestId('hand-alphabet-letter').getAttribute('data-letter');
  const keyboard = mode==='keyboard'?page.locator('[data-game-keyboard]'):page.locator('[data-drag-keyboard]');
  const keys = mode==='keyboard'
    ? keyboard.locator('[data-testid="letter-row"] > div > button:first-child')
    : keyboard.locator('[data-drag-keys] > div > div');
  await expect(keys).toHaveCount(29);
  await expect.poll(async()=>{
    const [imageBox,targetBox,flowerBox,keyBox]=await Promise.all([
      image.boundingBox(),target.boundingBox(),visibleFlowerBox(page),keys.first().boundingBox(),
    ]);
    if(!imageBox||!targetBox||!flowerBox||!keyBox) return false;
    const imageGap=targetBox.x-imageBox.x-imageBox.width;
    const flowerGap=flowerBox.x-targetBox.x-targetBox.width;
    const imageCenterError=Math.abs(imageBox.y+imageBox.height/2-(targetBox.y+targetBox.height/2));
    const flowerCenterError=Math.abs(flowerBox.y+flowerBox.height/2-(targetBox.y+targetBox.height/2));
    // The answer is in the middle of the page and the hand and the flower are equally far out (owner decision 29 December).
    const middle=(box:{x:number,width:number})=>box.x+box.width/2;
    const answerError=Math.abs(middle(targetBox)-page.viewportSize()!.width/2);
    const sideError=Math.abs(middle(targetBox)*2-middle(imageBox)-middle(flowerBox));
    const valid=imageGap>=-2&&flowerGap>=-2&&answerError<=2&&sideError<=3
      &&imageCenterError<20&&flowerCenterError<25
      &&keyBox.height>=(page.viewportSize()!.height<700?41:42)&&keyBox.y>=targetBox.y+targetBox.height&&keyBox.x>=0;
    return valid?true:{imageGap,flowerGap,answerError,sideError,imageCenterError,flowerCenterError,target:targetBox,key:keyBox};
  }).toBe(true);
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2)).toBe(true);
  await expect.poll(async()=>{
    const first=await target.boundingBox();
    await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>resolve())));
    const second=await target.boundingBox();
    return !!first&&!!second&&Math.abs(first.x-second.x)<0.5&&Math.abs(first.y-second.y)<0.5;
  }).toBe(true);
  const before = await target.boundingBox();
  expect(before).not.toBeNull();
  const initialScroll=await page.evaluate(()=>({x:window.scrollX,y:window.scrollY}));

  const wrong = keys.filter({hasNotText:new RegExp('^'+letter+'$')}).first();
  if(mode==='keyboard') await wrong.click();
  else {
    const from=(await wrong.boundingBox())!,to=(await target.boundingBox())!;
    await page.mouse.move(from.x+from.width/2,from.y+from.height/2);
    await page.mouse.down();
    await page.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:10});
    await page.mouse.up();
  }
  await expect(target).toHaveText('?');
  await expectStableBox(page,target,before!,initialScroll);
  if(mode==='keyboard') await expect(wrong).toBeDisabled();
  else await expect(wrong).not.toBeVisible();

  const correct = keys.filter({hasText:new RegExp('^'+letter+'$')});
  if(mode==='keyboard') await correct.click();
  else {
    const from=(await correct.boundingBox())!,to=(await target.boundingBox())!;
    await page.mouse.move(from.x+from.width/2,from.y+from.height/2);
    await page.mouse.down();
    await page.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:10});
    await page.mouse.up();
  }
  await expect(host.locator('[data-sign-round-answer]')).toContainText(letter!);
  await expect(target).toHaveText(letter!);
  await expectStableBox(page,target,before!,initialScroll);
  const result=page.getByRole('dialog');
  await expect(result.getByText(letter!,{exact:true})).toBeVisible();
  await result.getByRole('button',{name:'Nästa',exact:true}).click();
  await expect(result).toBeHidden();
  await expect(target).toHaveText('?');
  await expectStableBox(page,target,before!,initialScroll);
  await expect(keys.first()).toBeVisible();
}

for (const viewport of desktopViewports) {
  test.describe(`fine pointer desktop ${viewport.width}×${viewport.height}`,()=>{
    test.use({viewport,hasTouch:false,isMobile:false});
    for (const mode of ['keyboard','drag'] as const) {
      test(`uses the stable shared answer target in ${mode} mode`,async({page})=>{
        const route = viewport.width===1366 && viewport.height===768
          ? `${signShareRoute}&support=en`
          : signShareRoute;
        await openSharedAlphabet(page,mode,route);
        if(viewport.width===1366 && viewport.height===768) {
          await expect(page.locator('html')).toHaveAttribute('lang','sv');
          await expect(page.getByRole('button',{name:'Ledtråd på: English (UK)',exact:true})).toBeVisible();
        }
        await verifyDesktopRound(page,mode);
      });
    }
  });
}

for (const viewport of [
  {width:1024,height:480,hasTouch:false,isMobile:false},
  {width:390,height:844,hasTouch:true,isMobile:true},
  {width:844,height:390,hasTouch:true,isMobile:true},
]) {
  test.describe(`preserved layout ${viewport.width}×${viewport.height}`,()=>{
    test.use({viewport:{width:viewport.width,height:viewport.height},hasTouch:viewport.hasTouch,isMobile:viewport.isMobile});
    test('does not use the tablet answer portal on small or short screens',async({page})=>{
      await openSharedAlphabet(page,'keyboard');
      if(viewport.hasTouch) await expect.poll(()=>page.evaluate(()=>matchMedia('(pointer: coarse)').matches)).toBe(true);
      const shell=page.locator('.word-game-shell');
      await expect(shell).not.toHaveAttribute('data-sign-tablet-layout','true');
      await expect(page.locator('[data-sign-tablet-answer-host]')).toHaveCount(0);
      await expect(page.locator('[data-sign-round-answer]')).toHaveCount(1);
      await expect(page.locator('[data-game-keyboard] [data-testid="letter-row"] > div > button:first-child')).toHaveCount(29);
      await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2)).toBe(true);
    });
  });
}

test.describe('desktop resize and manual zoom',()=>{
  test.use({viewport:{width:1280,height:800},hasTouch:false,isMobile:false});

  test('switches the portal off below the breakpoint and restores it on resize',async({page})=>{
    await openSharedAlphabet(page,'keyboard');
    const shell=page.locator('.word-game-shell');
    await expect(shell).toHaveAttribute('data-sign-tablet-layout','true');
    await page.setViewportSize({width:1024,height:480});
    await expect(shell).not.toHaveAttribute('data-sign-tablet-layout','true');
    await expect(page.locator('[data-sign-tablet-answer-host]')).toHaveCount(0);
    await expect(page.locator('[data-sign-round-answer]')).toHaveCount(1);
    await page.setViewportSize({width:1280,height:800});
    await expect(page.locator('[data-sign-tablet-answer-host]')).toBeVisible();
    await verifyDesktopRound(page,'keyboard');
  });

  test('keeps the answer target aligned in manual game zoom',async({page})=>{
    await openSharedAlphabet(page,'keyboard');
    await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
    await page.getByRole('button',{name:'Zooma spelet',exact:true}).click();
    await page.getByRole('button',{name:'Helsida',exact:true}).click();
    const zoom=page.getByRole('spinbutton');
    await zoom.fill('90');
    await zoom.press('Enter');
    await expect(page.locator('.word-game-shell')).toHaveAttribute('data-size-mode','manual');
    await verifyDesktopRound(page,'keyboard','manual');
  });
});

test.describe('main game route',()=>{
  test.use({viewport:{width:1366,height:768},hasTouch:false,isMobile:false});
  test('uses the same desktop answer target after selecting the alphabet',async({page})=>{
    await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
    await page.goto('/?lang=sv');
    await page.locator('[data-start-game="word"]').click();
    await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
    await page.getByRole('button',{name:'Alla ord',exact:true}).click();
    const categories=page.getByRole('dialog',{name:'Vad vill du träna?'});
    await expect(categories.getByRole('heading',{name:'Teckenspråk',exact:true})).toBeVisible();
    await categories.getByRole('button',{name:/Alfabet/}).click();
    await categories.getByRole('button',{name:/Träna på.*Alfabet/}).click();
    await expect(page.getByTestId('hand-alphabet-letter')).toBeVisible();
    await page.getByRole('button',{name:'⌨️ Tangentbord',exact:true}).click();
    await verifyDesktopRound(page,'keyboard');
  });
});
