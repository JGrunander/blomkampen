'use strict';
const {createHash}=require('node:crypto');
const {origin,routes,matchesImageSource}=require('./central-image-production.cjs');
function validateImages(images){
  if(!Array.isArray(images)||images.length<1||images.length>75)throw Error('Invalid image probe manifest');
  const ids=new Set();
  for(const image of images){
    if(!image||typeof image.id!=='string'||!/^[a-z0-9][a-z0-9-]*$/.test(image.id)||ids.has(image.id)||
      image.target!=='src/assets/bornholmslek/bildbank/spraklekar-'+image.id+'.webp'||
      typeof image.sha256!=='string'||!/^[a-f0-9]{64}$/.test(image.sha256))throw Error('Invalid image probe manifest');
    ids.add(image.id);
  }
  return images;
}
async function prove({merge,images}){
  validateImages(images);
  const {chromium,expect}=require('@playwright/test');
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
      await page.getByRole('dialog').locator('[data-practice-mode="all"]').click();
      const next=sound.getByRole('button',{name:'Nästa',exact:true});
      const verified=new Map();
      const fetched=new Map();
      const roundCount=Number(await sound.getAttribute('data-round-count'));
      if(!Number.isSafeInteger(roundCount)||roundCount<1)throw Error('Game has no playable rounds');
      for(let i=0;i<roundCount&&verified.size<images.length;i++){
        const artwork=sound.locator('.sound-play-picture-art img');
        const displayed=await artwork.evaluateAll(nodes=>nodes.map(node=>({
          src:node.currentSrc,visible:node.getClientRects().length>0,
          loaded:node.complete&&node.naturalWidth>0&&node.naturalHeight>0,
        })));
        for(let index=0;index<displayed.length;index++){
          const img=artwork.nth(index);
          const {src,visible,loaded}=displayed[index];
          if(!visible)continue;
          const image=images.find(candidate=>matchesImageSource(src,candidate));
          if(!image||verified.has(image.id))continue;
          if(!loaded)await expect.poll(()=>img.evaluate(node=>node.complete&&node.naturalWidth>0&&node.naturalHeight>0)).toBe(true);
          const cached=fetched.get(image.id);
          let actual=cached?.src===src?cached.sha256:null;
          if(!actual){
            const response=await context.request.get(src,{headers:{'Cache-Control':'no-cache'}});
            if(!response.ok()||!response.headers()['content-type']?.startsWith('image/webp'))throw Error('Image fetch failed: '+image.id);
            actual=createHash('sha256').update(await response.body()).digest('hex');
            if(actual!==image.sha256)throw Error('Live image differs from manifest SHA256: '+image.id);
            fetched.set(image.id,{src,sha256:actual});
          }
          await img.locator('xpath=ancestor::button[1]').click();
          const feedback=sound.locator('p[role="status"][aria-live="polite"]');
          await expect.poll(()=>feedback.textContent(),{timeout:3000}).toMatch(/Rätt!|Försök igen!/u);
          if(await sound.getByText('Rätt!',{exact:true}).isVisible()){
            const proof={route,commit:merge,id:image.id,target:image.target,sha256:actual,src,visible:true,answeredCorrectly:true};
            probes.push(proof);
            verified.set(image.id,proof);
            break;
          }
        }
        if(verified.size<images.length){
          await next.click();
          await expect(sound).toHaveAttribute('data-round-index',String(i+1));
        }
      }
      if(verified.size!==images.length){
        const missing=images.filter(image=>!verified.has(image.id)).map(image=>image.id);
        throw Error('Approved images not answered correctly in normal practice on '+route+': '+missing.join(', '));
      }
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
module.exports={prove,validateImages};
