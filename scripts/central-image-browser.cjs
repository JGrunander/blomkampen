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
// Vite adds an eight character content hash. A longer tail is another picture:
// mouse must never match mouse-animal.
function isExactSource(src,image,site){
  return matchesImageSource(src,image,site)&&
    new RegExp('/spraklekar-'+image.id+'(?:-[A-Za-z0-9_-]{8})?\\.webp$').test(new URL(src).pathname);
}
function findPublishedSource(scripts,image,site){
  // The code also holds the source name without a hash; only the hashed file is published.
  const name=new RegExp('spraklekar-'+image.id+'-[A-Za-z0-9_-]{8}\\.webp','g');
  const names=new Set(scripts.flatMap(text=>text.match(name)??[]));
  if(names.size!==1)throw Error('Image is not published exactly once: '+image.id);
  return site+'/assets/'+[...names][0];
}
// Every picture is fetched and compared byte for byte. The game then shows how
// it is used: as a correct answer, only as an alternative, or not in the Swedish
// rounds that fit in the time limit. The receipt says which one applied.
async function prove({merge,images},{site=origin,routeMilliseconds=200000}={}){
  validateImages(images);
  const {chromium,expect}=require('@playwright/test');
  const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
  try{
    const context=await browser.newContext({locale:'sv-SE',viewport:{width:1024,height:768},serviceWorkers:'block'});
    const build=async()=>{const r=await context.request.get(site+'/build-info.json?central='+Date.now(),{headers:{'Cache-Control':'no-cache'}});
      if(!r.ok())throw Error('Cloudflare build-info unavailable');return (await r.json()).commit;};
    const servedBefore=await build();
    if(servedBefore!==merge)throw Error('Cloudflare not on exact image merge');
    const probes=[];
    for(const route of routes){
      const page=await context.newPage();
      const scripts=[];
      page.on('response',response=>{
        if(response.ok()&&new URL(response.url()).origin===site&&/\.js$/.test(new URL(response.url()).pathname))
          scripts.push(response.text().catch(()=>''));
      });
      await page.addInitScript(()=>{
        localStorage.setItem('blomkampen.audioIntroSeen','1');
        localStorage.setItem('blomkampen.audioMuted','0');
        localStorage.setItem('blomkampen.hideSizeText','1');
        Math.random=()=>0.999999999;
      });
      await page.goto(site+route+'?lang=sv',{waitUntil:'domcontentloaded'});
      if(route==='/')await page.locator('[data-start-game="sound"]').click({timeout:15000});
      const sound=page.locator('[data-sound-play]');
      await expect(sound).toBeVisible({timeout:15000});
      const settings=page.getByRole('button',{name:'Spelinställningar'});
      if(await settings.getAttribute('aria-expanded')!=='true')await settings.click();
      await page.locator('[data-game-settings-overlay]').getByRole('button',{name:'Välj träning',exact:true}).click();
      await page.getByRole('dialog').locator('[data-practice-mode="all"]').click();
      const next=sound.getByRole('button',{name:'Nästa',exact:true});
      const texts=await Promise.all(scripts);
      const verified=new Map();
      for(const image of images){
        const src=findPublishedSource(texts,image,site);
        const response=await context.request.get(src,{headers:{'Cache-Control':'no-cache'}});
        if(!response.ok()||!response.headers()['content-type']?.startsWith('image/webp'))throw Error('Image fetch failed: '+image.id);
        const actual=createHash('sha256').update(await response.body()).digest('hex');
        if(actual!==image.sha256)throw Error('Live image differs from manifest SHA256: '+image.id);
        verified.set(image.id,{route,commit:merge,id:image.id,target:image.target,sha256:actual,src,
          visible:false,answeredCorrectly:false,shownAs:'published-file'});
      }
      const roundCount=Number(await sound.getAttribute('data-round-count'));
      if(!Number.isSafeInteger(roundCount)||roundCount<1)throw Error('Game has no playable rounds');
      const deadline=Date.now()+routeMilliseconds;
      const open=()=>images.some(image=>!verified.get(image.id).answeredCorrectly);
      for(let i=0;i<roundCount&&open()&&Date.now()<deadline;i++){
        const artwork=sound.locator('.sound-play-picture-art img');
        const displayed=await artwork.evaluateAll(nodes=>nodes.map(node=>({
          src:node.currentSrc,visible:node.getClientRects().length>0,
          loaded:node.complete&&node.naturalWidth>0&&node.naturalHeight>0,
        })));
        for(let index=0;index<displayed.length;index++){
          const {src,visible,loaded}=displayed[index];
          if(!visible)continue;
          const image=images.find(candidate=>isExactSource(src,candidate,site));
          const proof=image&&verified.get(image.id);
          if(!proof||proof.answeredCorrectly)continue;
          if(proof.src!==src)throw Error('Game shows another file than the published one: '+image.id);
          const img=artwork.nth(index);
          if(!loaded)await expect.poll(()=>img.evaluate(node=>node.complete&&node.naturalWidth>0&&node.naturalHeight>0)).toBe(true);
          await img.locator('xpath=ancestor::button[1]').click();
          const feedback=sound.locator('p[role="status"][aria-live="polite"]');
          await expect.poll(()=>feedback.textContent(),{timeout:3000}).toMatch(/Rätt!|Försök igen!/u);
          const answeredCorrectly=await sound.getByText('Rätt!',{exact:true}).isVisible();
          verified.set(image.id,{...proof,visible:true,answeredCorrectly,shownAs:answeredCorrectly?'correct-answer':'alternative'});
          if(answeredCorrectly)break;
        }
        // The last round has no successor: Nästa starts again from the first.
        if(open()&&i+1<roundCount){
          await next.click();
          await expect(sound).toHaveAttribute('data-round-index',String(i+1));
        }
      }
      probes.push(...verified.values());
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
module.exports={findPublishedSource,isExactSource,prove,validateImages};
