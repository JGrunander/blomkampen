'use strict';
// Exercise the ordinary guided compound-word round on both player surfaces.
// The deck seed preserves real runtime order, it does not inject a question or image.
const {chromium,expect}=require('@playwright/test');
const {createHash}=require('node:crypto');
const {origin,routes}=require('./central-image-production.cjs');
async function prove({merge,expected}){
  const browser=await chromium.launch();
  try{
    const context=await browser.newContext({locale:'sv-SE',viewport:{width:1024,height:768},serviceWorkers:'block'});
    const build=async()=>{const r=await context.request.get(origin+'/build-info.json?central='+Date.now(),{headers:{'Cache-Control':'no-cache'}});
      if(!r.ok())throw Error('Cloudflare build-info unavailable');return (await r.json()).commit;};
    const servedBefore=await build();
    if(servedBefore!==merge)throw Error('Cloudflare not on exact image merge');
    const probes=[];
    for(const route of routes){
      const page=await context.newPage();
      await page.addInitScript(()=>{
        localStorage.setItem('blomkampen.audioIntroSeen','1');
        localStorage.setItem('blomkampen.audioMuted','0');
        localStorage.setItem('blomkampen.hideSizeText','1');
        Math.random=()=>0.999999999;
      });
      await page.goto(origin+route+'?lang=sv',{waitUntil:'domcontentloaded'});
      if(route==='/')await page.locator('[data-start-game="sound"]').click({timeout:15000});
      const sound=page.locator('[data-sound-play]');
      await expect(sound).toBeVisible({timeout:15000});
      const settings=page.getByRole('button',{name:'Spelinställningar'});
      if(await settings.getAttribute('aria-expanded')!=='true')await settings.click();
      await page.locator('[data-game-settings-overlay]').getByRole('button',{name:'Välj träning',exact:true}).click();
      await page.getByRole('dialog').locator('[data-practice-mode="compounds"]').click();
      // Guided compounds intentionally conceal answer names before solving. Locate the rendered asset, not the hidden answer name.
      const card=sound.locator('.sound-play-picture-card').filter({has:page.locator('.sound-play-picture-art img[src*="/spraklekar-airplane"]')});
      const next=sound.getByRole('button',{name:'Nästa',exact:true});
      // This target is in the reviewed guided compounds bank, not a fake test fixture.
      // Bound the search and fail rather than claiming success for a downloaded file.
      let found=false;
      const count=Number(await sound.getAttribute('data-round-count'));
      if(!Number.isSafeInteger(count)||count<=0||count>80)throw Error('Unexpected compounds deck size');
      for(let i=0;i<count;i++){
        await expect(sound).toHaveAttribute('data-round-index',String(i));
        if(await card.count()>1)throw Error('Ambiguous airplane card');
        if(await card.isVisible()){
          const img=card.locator('.sound-play-picture-art img');
          await expect(img).toBeVisible();
          await expect.poll(()=>img.evaluate(node=>node.complete&&node.naturalWidth>0&&node.naturalHeight>0)).toBe(true);
          const src=await img.evaluate(node=>node.currentSrc);
          if(!src.startsWith(origin+'/')||!/\/spraklekar-airplane(?:-[^./]+)?\.webp$/.test(new URL(src).pathname))throw Error('Unexpected image URL');
          const response=await context.request.get(src,{headers:{'Cache-Control':'no-cache'}});
          if(!response.ok()||!response.headers()['content-type']?.startsWith('image/webp'))throw Error('Image fetch failed');
          const actual=createHash('sha256').update(await response.body()).digest('hex');
          if(actual!==expected)throw Error('Live image differs from approved source');
          await card.click();
          await expect(sound.getByText('Rätt!',{exact:true})).toBeVisible();
          await expect(card).toHaveAccessibleName(/^flygplan, rätt svar$/i);
          probes.push({route,commit:merge,id:'airplane',sha256:actual,src,visible:true,answeredCorrectly:true});
          found=true;break;
        }
        if(i+1<count)await next.click();
      }
      if(!found)throw Error('Flygplan not reached in normal practice on '+route);
      await page.evaluate(()=>{localStorage.clear();sessionStorage.clear()});
      await page.close();
      await context.clearCookies();
    }
    const servedAfter=await build();
    if(servedAfter!==merge)throw Error('Cloudflare changed during image browser probes');
    return {servedBefore,servedAfter,probes};
  }finally{await browser.close()}
}
if(require.main===module)prove(JSON.parse(process.argv[2])).then(p=>console.log(JSON.stringify(p))).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={prove};
