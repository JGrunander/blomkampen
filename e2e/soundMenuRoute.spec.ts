import {test, expect} from '@playwright/test';

const labels: Record<string,string> = {phone:'Telefon',piano:'Piano',drum:'Trumma',clock:'Väckarklocka',flute:'Flöjt',siren:'Ambulans',engine:'Motorcykel',guitar:'Gitarr',dog:'Hund'};

for (const path of ['/?lang=sv','/dela?lang=sv']) {
  test('Språklekar: menu, sound request, answer, next '+path, async ({page})=>{
    test.setTimeout(65000);
    await page.setViewportSize({width:1024,height:768});
    await page.addInitScript(()=>{
      localStorage.removeItem('blomkampen.startChoice.v1');
      sessionStorage.removeItem('blomkampen.startChoice.v1');
      localStorage.setItem('blomkampen.audioMuted','0');
      const clips:string[]=[];
      Object.defineProperty(window,'__qaClips',{value:clips});
      HTMLMediaElement.prototype.play=function(){clips.push(this.src);return Promise.resolve();};
      HTMLMediaElement.prototype.pause=function(){};
    });
    await page.goto(path);
    // Both fresh profiles use GameStartChoice. Wait for lazy route hydration;
    // an immediate isVisible() is not evidence that the chooser is absent.
    const start=page.locator('[data-start-game="sound"]');
    await expect(start).toBeVisible({timeout:20000});
    await start.click();
    const game=page.locator('[data-sound-play]');
    await expect(game).toBeVisible();
    const dialog=page.locator('.sound-mode-dialog');
    if(!await dialog.isVisible()){
      if(!await page.locator('.bornholm-mode-trigger').isVisible()) await page.getByRole('button',{name:'Spelinställningar'}).click();
      await page.locator('.bornholm-mode-trigger').click();
    }
    await dialog.locator('[data-practice-mode="listen"]').click();
    await expect(game).toHaveAttribute('lang','sv');
    await expect(game).toHaveAttribute('data-answer-kind','pictures');
    await expect(game.locator('.sound-play-picture-card')).toHaveCount(3);
    const clips=()=>page.evaluate(()=>(window as unknown as {__qaClips:string[]}).__qaClips);
    const hear=game.getByRole('button',{name:'Hör ljudet',exact:true});
    await hear.click();
    await expect.poll(async()=> (await clips()).length,{timeout:15000}).toBeGreaterThan(0);
    const first=(await clips()).at(-1)!;
    const id=Object.keys(labels).find(key=>new RegExp('/'+key+'(?:[-.]|$)').test(first));
    expect(id).toBeTruthy();
    expect((await page.request.get(first)).ok()).toBe(true);
    await game.getByRole('button',{name:labels[id!],exact:true}).click();
    await expect(game.getByText('Rätt!',{exact:true})).toBeVisible();
    const before=(await clips()).length;
    await game.getByRole('button',{name:'Nästa',exact:true}).click();
    await expect(game.getByText('Rätt!',{exact:true})).toHaveCount(0);
    await expect(game.locator('.sound-play-picture-card')).toHaveCount(3);
    await hear.click();
    await expect.poll(async()=> (await clips()).length,{timeout:15000}).toBeGreaterThan(before);
    expect((await clips()).at(-1)).not.toBe(first);
  });
}
