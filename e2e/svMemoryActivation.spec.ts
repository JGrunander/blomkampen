import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
import {deckSeedStorageKey,identityDeckSeed,reachExactSoundTask} from "./soundDeckTarget";
const read=(name:string)=>JSON.parse(readFileSync("src/content/soundPlay/"+name+".json","utf8"));
type SourceRow={id:string;visibleQuestion:string;spokenSequence:string[];correctAnswer:string;correctPosition:number;choices:string[]};
const names=["sv-memory-next50-draft","sv-memory-next50b-20261122-draft","sv-memory-next50c-20261122-draft","sv-memory-next50d-20261122-draft","sv-memory-next50e-20261122-draft"];
const selection=read("sv-memory-reviewed-selection");
const ids=new Set<string>(selection.ids);
const corrections:Map<string,{from:string;to:string}>=new Map(selection.corrections.map((c:{id:string;from:string;to:string})=>[c.id,c] as const));
const rows:SourceRow[]=names.flatMap(name=>read(name).entries).filter((row:SourceRow)=>ids.has(row.id)).map((row:SourceRow)=>{
 const fix=corrections.get(row.id);if(!fix)return row;
 const replace=(word:string)=>word===fix.from?fix.to:word;
 return {...row,spokenSequence:row.spokenSequence.map(replace),choices:row.choices.map(replace)};
});
if(rows.length!==250||new Set(rows.map(r=>r.id)).size!==250)throw new Error("Missing Swedish memory source IDs");
const norm=(s:string)=>s.normalize("NFC").toLocaleLowerCase("sv").trim().replace(/[.!?]+$/u,"");
type Spoken={text:string;lang:string};
// Auto-fit can measure the new round on a later animation frame. Keep the
// normal pointer click and verify the actual target instead of forcing it.
async function replayGeometry(hear: import("@playwright/test").Locator) {
 const geometry = await hear.evaluate(async button => {
  const snapshot = () => {
   const r=button.getBoundingClientRect();
   const x=r.left+r.width/2,y=r.top+r.height/2;
   const hit=document.elementFromPoint(x,y);
   const fit=button.closest(".game-content");
   return {x,y,w:r.width,h:r.height,hit:hit?.closest("button")?.getAttribute("aria-label")??hit?.closest("button")?.textContent?.trim()??null,
     hitsReplay:!!hit&&button.contains(hit),transform:fit?getComputedStyle(fit).transform:null,scrollY:window.scrollY};
  };
  const samples=[snapshot()];
  for(let n=0;n<5;n++){
   await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
   samples.push(snapshot());
  }
  return samples;
 });
 const last=geometry.at(-1)!;
 const stable=geometry.slice(-4).every(s=>s.hitsReplay&&s.w>0&&s.h>0&&
  Math.abs(s.x-last.x)<0.25&&Math.abs(s.y-last.y)<0.25&&
  Math.abs(s.w-last.w)<0.25&&Math.abs(s.h-last.h)<0.25&&s.transform===last.transform&&s.scrollY===last.scrollY);
 return {stable,geometry};
}

const scenarios:{seed:number|null;target?:string}[]=[{seed:null},{seed:0.1026,target:"sv-memory-20261118-044"},{seed:0.1507,target:"sv-memory-20261122-199"},{seed:0.2402,target:"sv-memory-20261122-200"},{seed:0.1183,target:"sv-memory-20261122-245"}];
for(const route of ["/?lang=sv","/dela/spraklekar?lang=sv"]){
 for(const {seed:constant,target} of scenarios) test("Reviewed Swedish two and three word memory: "+route+(target?" "+target:""),async({page})=>{
  test.setTimeout(target ? 300000 : 150000);
  await page.addInitScript(({constant,key})=>{
   localStorage.setItem("blomkampen.audioIntroSeen","1");
   localStorage.setItem("blomkampen.audioMuted","0");
   localStorage.setItem("blomkampen.hideSizeText","1");
   // Reproducible deck, not a bypass of the actual round selector.
   let seed=20261203;
   const saved=sessionStorage.getItem(key);
   Math.random=saved!==null?()=>Number(saved):constant===null?()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}:()=>constant;
   const calls:Spoken[]=[];
   Object.defineProperty(window,"__qaMemorySpoken",{value:calls});
   // Diagnose actual pointer routing without altering the game or its random stream.
   const clicks:unknown[]=[];
   Object.defineProperty(window,"__qaMemoryClicks",{value:clicks});
   for(const kind of ["pointerdown","click"]) document.addEventListener(kind,event=>{
     const button=(event.target as Element | null)?.closest("button");
     const round=document.querySelector("[data-sound-play]");
     clicks.push({kind,button:button?.getAttribute("aria-label")??button?.textContent?.trim(),index:round?.getAttribute("data-round-index"),id:round?.getAttribute("data-current-oral-task-id"),speechCalls:calls.length});
     if(clicks.length>24)clicks.shift();
   },true);
   const voice={lang:"sv-SE",name:"QA Swedish voice",localService:true,default:true,voiceURI:"qa-sv"};
   class Utterance{text:string;lang="";onstart?:()=>void;onend?:()=>void;constructor(text:string){this.text=text;}}
   const synth=new EventTarget();
   Object.assign(synth,{getVoices:()=>[voice],cancel:()=>{},speak:(u:Utterance)=>{calls.push({text:u.text,lang:u.lang});u.onstart?.();u.onend?.();}});
   Object.defineProperty(window,"speechSynthesis",{configurable:true,value:synth});
   Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:Utterance});
  },{constant:target?identityDeckSeed:constant,key:deckSeedStorageKey});
  const calls=()=>page.evaluate(()=>(window as unknown as {__qaMemorySpoken:Spoken[]}).__qaMemorySpoken);
  const sound=page.locator("[data-sound-play]");
  const open=async()=>{
    await page.goto(route);
    if(route.startsWith("/?"))await page.locator('[data-start-game="sound"]').click();
    await expect(sound).toBeVisible();
    const settings=page.getByRole("button",{name:"Spelinställningar"});
    if(await settings.getAttribute("aria-expanded")!=="true")await settings.click();
    await page.locator("[data-game-settings-overlay]").getByRole("button",{name:"Välj träning",exact:true}).click();
    await page.getByRole("dialog").locator('[data-practice-mode="memory"]').click();
    await expect(sound).toHaveAttribute("lang","sv");
  };
  await open();
  if(target)await reachExactSoundTask(page,sound,open,target,sound.getByRole("button",{name:"Nästa",exact:true}));
  await expect(sound).toHaveAttribute("data-round-count","5559");
  const liveIds=(await sound.getAttribute("data-oral-task-ids") ?? "").split(/\s+/u).filter(Boolean);
  const expectedIds=ids;
  expect(liveIds.filter(id=>expectedIds.has(id)).sort()).toEqual([...expectedIds].sort());
  console.log("Actual deck on "+route+": 5559 rounds, "+expectedIds.size+" reviewed IDs");
  const hear=sound.getByRole("button",{name:"Hör orden",exact:true}),next=sound.getByRole("button",{name:"Nästa",exact:true});
  const cards=sound.locator(".sound-play-picture-card"),heading=sound.locator(".sound-play-task");
  await expect(hear).toBeVisible();
  const clickReplay=async()=>{
   let lastGeometry:Awaited<ReturnType<typeof replayGeometry>>|undefined;
   // Persistent overlap remains a failure. No changed seed or timeout.
   try {
    await expect.poll(async()=>{
     lastGeometry=await replayGeometry(hear);
     return lastGeometry.stable;
    },{message:"Hör orden must become a stable, unobstructed hit target after round change"}).toBe(true);
   } catch(error) {
    console.log("Replay geometry failed to settle",JSON.stringify(lastGeometry));
    // Read layout evidence only when the existing hit-target check fails.
    // No styling, scrolling, synthetic click or random-state change.
    const layout = await hear.evaluate(button => {
      const round = button.closest("[data-sound-play]");
      const canvas = button.closest(".game-content");
      const shell = button.closest(".word-game-shell");
      const r = button.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      const describe = (element: Element | null | undefined) => {
        if (!element) return null;
        const b=element.getBoundingClientRect(), c=getComputedStyle(element);
        return {tag:element.tagName,cls:element.getAttribute("class"),label:element.getAttribute("aria-label"),
          rect:{x:b.x,y:b.y,w:b.width,h:b.height,bottom:b.bottom,top:b.top},
          scrollHeight:element.scrollHeight,clientHeight:element.clientHeight,
          style:{display:c.display,position:c.position,zIndex:c.zIndex,overflow:c.overflow,flex:c.flex,
            flexShrink:c.flexShrink,minHeight:c.minHeight,height:c.height,maxHeight:c.maxHeight,
            marginTop:c.marginTop,marginBottom:c.marginBottom,gap:c.gap,transform:c.transform,
            gridTemplateRows:c.gridTemplateRows,alignItems:c.alignItems,justifyContent:c.justifyContent}};
      };
      return {viewport:{w:innerWidth,h:innerHeight},sizeMode:shell?.getAttribute("data-size-mode"),
        screenLayout:shell?.getAttribute("data-screen-layout"),roundIndex:round?.getAttribute("data-round-index"),
        anchor:canvas?getComputedStyle(canvas).getPropertyValue("--game-anchor-height"):null,
        canvas:describe(canvas),round:describe(round),hear:describe(button),hit:describe(hit),
        hitCard:describe(hit?.closest(".sound-play-picture-card")),
        hitOption:describe(hit?.closest(".sound-play-picture-option")),
        children:round?Array.from(round.children).map(describe):[],
        cards:round?Array.from(round.querySelectorAll(".sound-play-picture-card")).map(describe):[]};
    });
    console.log("Replay layout evidence",JSON.stringify(layout));
    throw error;
   }
   const before=(await calls()).length;
   await hear.click();
   const recent=await page.evaluate(()=>(window as unknown as {__qaMemoryClicks:{kind:string;button:string}[]}).__qaMemoryClicks.slice(-2));
   if(recent.some(e=>e.button!=="Hör orden")||recent.length!==2)console.log("Replay hit-test mismatch",JSON.stringify({geometry:lastGeometry,recent}));
   expect(recent.map(e=>[e.kind,e.button])).toEqual([["pointerdown","Hör orden"],["click","Hör orden"]]);
   await expect.poll(async()=> (await calls()).length).toBeGreaterThan(before);
   // Ren is a two-pictogram fallback, not an atlas tile. When encountered,
   // assert that the full motif stays in its art square and cannot steal a
   // pointer click from the separate Hör button. The normal replay checks
   // above remain unchanged.
   const reindeer=cards.and(sound.getByRole("button",{name:"Ren",exact:true}));
   if(await reindeer.count()){
    const glyph=reindeer.locator('[data-sound-picture-glyph-count]');
    await expect(glyph).toHaveAttribute("data-sound-picture-glyph-count","2");
    const size=await glyph.evaluate(element=>({width:element.clientWidth,height:element.clientHeight,scrollWidth:element.scrollWidth,scrollHeight:element.scrollHeight,pointer:getComputedStyle(element).pointerEvents}));
    expect(size.width).toBeGreaterThan(0);
    expect(size.height).toBeGreaterThan(0);
    expect(size.scrollHeight).toBeLessThanOrEqual(size.height+2);
    expect(size.scrollWidth).toBeLessThanOrEqual(size.width+2);
    expect(size.pointer).toBe("none");
   }
  };
  const found=new Set<number>();
  // Exact targets have already been reached through the actual shuffled deck.
  // Keep the general two-/three-word coverage in its independent seeded search.
  for(let i=0;i<(target?1:200)&&found.size<(target?1:2);i++){
   if(target){
    const exact=rows.find(r=>r.id===target)!;
    await expect(sound).toHaveAttribute("data-current-oral-task-id",target);
    await expect.poll(async()=> (await calls()).at(-1)?.text.split("…").map(norm).filter(w=>w&&!w.includes("?"))).toEqual(exact.spokenSequence);
   }
   try {
    await clickReplay();
   } catch(error) {
    console.log("Memory replay failure",JSON.stringify(await page.evaluate(()=>({clicks:(window as unknown as {__qaMemoryClicks:unknown[]}).__qaMemoryClicks,index:document.querySelector("[data-sound-play]")?.getAttribute("data-round-index"),id:document.querySelector("[data-sound-play]")?.getAttribute("data-current-oral-task-id"),status:document.querySelector("[data-sound-play] [role=status]")?.textContent,muted:localStorage.getItem("blomkampen.audioMuted"),speech:(window as unknown as {__qaMemorySpoken:Spoken[]}).__qaMemorySpoken.slice(-4)}))));
    throw error;
   }
   const last=(await calls()).at(-1)!;
   expect(last.lang).toBe("sv-SE");
   const words=last.text.split("…").map(norm).filter(w=>w&&!w.includes("?"));
   const row=rows.find(r=>r.spokenSequence.length===words.length&&r.spokenSequence.every((w,j)=>w===words[j])&&!found.has(words.length)&&(!target||r.id===target));
   if(target)expect(row?.id,"captured exact corrected sequence for "+target).toBe(target);
   if(row){
    await expect(heading).toHaveText(row.visibleQuestion);
    await clickReplay();
    expect((await calls()).at(-1)!.text).toBe(row.spokenSequence.join(" … "));
    await expect(cards).toHaveCount(3);
    const labels=await cards.evaluateAll(nodes=>nodes.map(n=>n.getAttribute("aria-label")||""));
    const names=labels.map(norm);
    expect([...names].sort()).toEqual([...row.choices].sort());
    const right=names.indexOf(row.correctAnswer),wrong=names.findIndex(w=>w!==row.correctAnswer);
    expect(right).toBeGreaterThanOrEqual(0);
    await cards.nth(wrong).click();
    expect(await cards.evaluateAll(nodes=>nodes.map(n=>n.getAttribute("aria-label")||""))).toEqual(labels);
    await expect(cards.nth(right)).toBeEnabled();
    await cards.nth(right).click();
    await expect(cards.nth(right)).toBeDisabled();
    await expect(sound.getByRole("status").filter({hasText:"Rätt"})).toBeVisible();
    found.add(words.length);
    console.log("Memory ID "+row.id+" on "+route+" passed");
   }
   const previousIndex=Number(await sound.getAttribute("data-round-index"));
   await next.click();
   await expect(sound).toHaveAttribute("data-round-index",String((previousIndex+1)%5559));
   await expect(cards.first()).toBeEnabled();
  }
  expect([...found].sort(), `Exact memory target ${target??"(two and three words)"} on ${route}`).toEqual(target?[rows.find(r=>r.id===target)!.spokenSequence.length]:[2,3]);
 });
}
