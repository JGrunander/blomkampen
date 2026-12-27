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
// Every constant that moves the position near the beginning, nearest first.
export function seedsForPosition(count: number, original: number) {
  if(!Number.isInteger(count)||count<=0||!Number.isInteger(original)||original<0||original>=count)
    throw new Error("Invalid real deck position");
  const found=[{seed:identityDeckSeed,position:original}];
  for(let k=0;k<count*4;k++) {
    const seed=(k+0.5)/(count*4);
    found.push({seed,position:positionAfterShuffle(count,original,seed)});
  }
  // One constant per position: neighbours with the same position give nearly the same deck.
  const seen=new Set<number>();
  return found.sort((x,y)=>x.position-y.position)
    .filter(({position})=>!seen.has(position)&&Boolean(seen.add(position)));
}
export const seedForPosition=(count: number, original: number)=>seedsForPosition(count,original)[0];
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
  // The app also keeps equal answers apart, which can move a task after the shuffle.
  // Try the nearest constants until the task really is near the beginning.
  // Decks grow with every reviewed package, so take the best of a few starts instead
  // of requiring a fixed place.
  let position=original,best={seed:identityDeckSeed,position:original};
  const start=async(seed: number)=>{
    await page.evaluate(({key,seed})=>{
      localStorage.clear();
      localStorage.setItem('blomkampen.qa.wholeBank','1'); // the checks open the whole bank, see src/content/pictureStyle.ts
      sessionStorage.clear();
      sessionStorage.setItem(key,String(seed));
    },{key:deckSeedStorageKey,seed});
    await open();
    await expect(sound).toHaveAttribute("data-round-count",String(count));
    return positionOf(sound,target);
  };
  for(const {seed} of seedsForPosition(count,original).slice(0,12)) {
    if(position<=60)break;
    position=await start(seed);
    if(position<best.position)best={seed,position};
  }
  if(position>best.position)position=await start(best.seed);
  expect(position,"position of "+target).toBeLessThan(count);
  await expect(sound).toHaveAttribute("data-round-index","0");
  for(let i=0;i<position;i++) {
    await next.click();
    await expect(sound).toHaveAttribute("data-round-index",String(i+1));
  }
  await expect(sound).toHaveAttribute("data-current-oral-task-id",target);
  console.log("Exact source ID "+target+" reached at real deck position "+position+" / "+count);
}
