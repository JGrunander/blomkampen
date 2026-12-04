import {expect, type Locator, type Page} from "@playwright/test";

// The app uses Fisher–Yates for a real deck. A constant close to one leaves
// its order unchanged. Calculate a constant seed that moves the requested
// source position near the beginning, without replacing the queue or facit.
export const identityDeckSeed = 0.999999999;
export const deckSeedStorageKey = "qa.soundDeckConstantSeed";

export function positionAfterShuffle(count: number, position: number, seed: number) {
  for (let i=count-1;i>0;i--) {
    const j=Math.floor(seed*(i+1));
    if(position===i)position=j;
    else if(position===j)position=i;
  }
  return position;
}
export function seedForPosition(count: number, original: number) {
  if(!Number.isInteger(count)||count<=0||!Number.isInteger(original)||original<0||original>=count)
    throw new Error("Invalid real deck position");
  let best={seed:identityDeckSeed,position:original};
  for(let k=0;k<count*4&&best.position>8;k++) {
    const seed=(k+0.5)/(count*4);
    const position=positionAfterShuffle(count,original,seed);
    if(position<best.position)best={seed,position};
  }
  return best;
}
async function positionOf(sound: Locator, id: string) {
  const positions=JSON.parse(await sound.getAttribute("data-oral-task-positions")??"{}") as Record<string,number>;
  const pos=positions[id];
  expect(Number.isInteger(pos), "source ID has an actual deck position: "+id).toBe(true);
  return pos;
}

// open() uses the normal menu on the requested route, first with identity
// shuffle and again with the calculated constant. Verify actual positions and
// navigate with the ordinary Next button, not with a test-only round setter.
export async function reachExactSoundTask(page: Page, sound: Locator, open: ()=>Promise<void>, target: string, next: Locator) {
  const count=Number(await sound.getAttribute("data-round-count"));
  const original=await positionOf(sound,target);
  const chosen=seedForPosition(count,original);
  expect(chosen.position,"deterministic near-start position for "+target).toBeLessThan(128);
  if(chosen.seed!==identityDeckSeed) {
    await page.evaluate(({key,seed})=>{
      localStorage.clear();
      sessionStorage.clear();
      sessionStorage.setItem(key,String(seed));
    },{key:deckSeedStorageKey,seed:chosen.seed});
    await open();
  }
  await expect(sound).toHaveAttribute("data-round-count",String(count));
  expect(await positionOf(sound,target),"actual Fisher–Yates position for "+target).toBe(chosen.position);
  await expect(sound).toHaveAttribute("data-round-index","0");
  for(let i=0;i<chosen.position;i++) {
    await next.click();
    await expect(sound).toHaveAttribute("data-round-index",String(i+1));
  }
  await expect(sound).toHaveAttribute("data-current-oral-task-id",target);
  console.log("Exact source ID "+target+" reached at real deck position "+chosen.position+" / "+count);
}
