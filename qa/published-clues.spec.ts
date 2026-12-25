import {test,expect} from '@playwright/test';
// The shared page deliberately ignores ?entry=, so a pupil link cannot reveal a
// chosen word. Prove instead which clue bank the shared page really downloads.
type Pair = {hint:string;vagueHint:string};
type Entry = {id:string;language:string;before:Pair;after:Pair};
const plan=JSON.parse(process.env.QA_IMPACT_PLAN||'null');
const side=process.env.QA_IMPACT_SIDE as 'before'|'after';
if(!Array.isArray(plan?.entries)||!plan.entries.length||!['before','after'].includes(side))throw new Error('Missing exact clue plan or side');
test.use({serviceWorkers:'block'});
test('the shared page loads the '+side+' clues',async({page,baseURL})=>{
  test.setTimeout(120000);
  const sources:Promise<string>[]=[];
  page.on('response',response=>{
    if(new URL(response.url()).origin===new URL(baseURL!).origin&&/\.(?:js|json)(?:\?|$)/.test(response.url()))sources.push(response.text().catch(()=>''));
  });
  await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
  await page.goto('/dela/alla-ord?lang='+plan.entries[0].language);
  await expect(page.locator('[data-start-game="word"]')).toBeVisible();
  await page.locator('[data-start-game="word"]').click();
  await expect(page.locator('.hint-clue-text')).toBeVisible();
  const loaded=(await Promise.all(sources)).join('\n').normalize('NFC');
  const contains=(text:string)=>{
    const json=JSON.stringify(text).slice(1,-1);
    return [json,json.replace(/'/g,"\\'"),json.replace(/\\"/g,'"'),json.replace(/\\/g,'\\\\')].some(form=>loaded.includes(form));
  };
  for(const entry of plan.entries as Entry[])for(const field of ['hint','vagueHint'] as const)
    expect(contains(entry[side][field]),entry.id+' '+field+' on the shared page').toBe(true);
});
