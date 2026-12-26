import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
import {deckSeedStorageKey,identityDeckSeed,reachExactSoundTask} from "./soundDeckTarget";
// Exercises added later by scripts/exercise-intake.cjs.
const added=JSON.parse(readFileSync("src/content/swedishSoundPlayAdditions.json","utf8")) as Record<string,unknown[]>;
type Row={id:string;compoundWord:string;removedPart:string;answer:string;options:string[];answerExplanation:string};
type Spoken={text:string;lang:string};
const selection=JSON.parse(readFileSync("src/content/soundPlay/sv-remove-part-reviewed-selection.json","utf8")) as {ids:string[];rows:Row[]};
if(selection.ids.length!==163||new Set(selection.ids).size!==163||selection.rows.length!==163)throw new Error("Invalid approved removal ID manifest");
const norm=(s:string)=>s.normalize("NFC").toLocaleLowerCase("sv").trim().replace(/[.!?]+$/u,"");
const legacy=Array.from({length:18},(_,i)=>"sv-remove-part-"+String(i+1).padStart(3,"0"));
for(const route of ["/?lang=sv","/dela/spraklekar?lang=sv"])
for(const target of ["sv-remove-part-020","sv-remove-part-next50c-20261122-001","sv-remove-part-next51d-20261122-051","sv-remove-part-023","sv-remove-part-next50c-20261122-013","sv-remove-part-next51d-20261122-034"]){
 test("Reviewed Swedish part removal: "+route+" "+target,async({page})=>{
  test.setTimeout(150000);
  await page.addInitScript(({key,identity})=>{
   localStorage.setItem("blomkampen.audioIntroSeen","1");
   localStorage.setItem("blomkampen.audioMuted","0");
   localStorage.setItem("blomkampen.hideSizeText","1");
   const saved=sessionStorage.getItem(key);Math.random=()=>saved===null?identity:Number(saved);
   const calls:Spoken[]=[];Object.defineProperty(window,"__qaSvRemovalSpoken",{value:calls});
   const voice={lang:"sv-SE",name:"QA Swedish voice",localService:true,default:true,voiceURI:"qa-sv"};
   class Utterance{text:string;lang="";onstart?:()=>void;onend?:()=>void;constructor(text:string){this.text=text;}}
   const synth=new EventTarget();Object.assign(synth,{getVoices:()=>[voice],cancel:()=>{},speak:(u:Utterance)=>{calls.push({text:u.text,lang:u.lang});u.onstart?.();u.onend?.();}});
   Object.defineProperty(window,"speechSynthesis",{configurable:true,value:synth});
   Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:Utterance});
  },{key:deckSeedStorageKey,identity:identityDeckSeed});
  const calls=()=>page.evaluate(()=>(window as unknown as {__qaSvRemovalSpoken:Spoken[]}).__qaSvRemovalSpoken);
  const sound=page.locator("[data-sound-play]");
  const open=async()=>{
   await page.goto(route);if(route.startsWith("/?"))await page.locator('[data-start-game="sound"]').click();
   await expect(sound).toBeVisible();
   const settings=page.getByRole("button",{name:"Spelinställningar"});
   if(await settings.getAttribute("aria-expanded")!=="true")await settings.click();
   await page.locator("[data-game-settings-overlay]").getByRole("button",{name:"Välj träning",exact:true}).click();
   await page.getByRole("dialog").locator('[data-practice-mode="removePart"]').click();
   await expect(sound).toHaveAttribute("lang","sv");
  };
  await open();
  const next=sound.getByRole("button",{name:"Nästa",exact:true}),hear=sound.getByRole("button",{name:"Hör orden",exact:true});
  await expect(sound).toHaveAttribute("data-answer-kind","pictures");
  await expect(sound).toHaveAttribute("data-round-count",String(181+added.removePart.length));
  const live=(await sound.getAttribute("data-oral-task-ids")??"").split(/\s+/u).filter(Boolean);
  expect(live.filter(id=>!id.includes("-added-")).sort()).toEqual([...legacy,...selection.ids].sort());
  await reachExactSoundTask(page,sound,open,target,next);
  const row=selection.rows.find(r=>r.id===target)!;
  await expect(sound.getByRole("heading",{name:"Vad blir kvar?",exact:true})).toBeVisible();
  const before=(await calls()).length;await hear.click();
  const cue=norm(row.compoundWord+" … utan … "+row.removedPart);
  await expect.poll(async()=> (await calls()).slice(before).some(c=>c.lang==="sv-SE"&&norm(c.text)===norm("Vad blir kvar? … "+row.compoundWord+" … utan … "+row.removedPart))).toBe(true);
  const cards=sound.locator(".sound-play-picture-card"),replays=sound.locator(".sound-play-picture-replay");
  await expect(cards).toHaveCount(3);
  const words:string[]=[];
  for(let i=0;i<3;i++){
   const start=(await calls()).length;await replays.nth(i).click();
   await expect.poll(async()=> (await calls()).slice(start).some(c=>c.lang==="sv-SE"&&row.options.includes(norm(c.text)))).toBe(true);
   words.push(norm((await calls()).slice(start).find(c=>c.lang==="sv-SE"&&row.options.includes(norm(c.text)))!.text));
  }
  expect([...words].sort()).toEqual([...row.options].sort());
  const right=words.indexOf(row.answer),wrong=words.findIndex(w=>w!==row.answer);
  expect(right).toBeGreaterThanOrEqual(0);
  const labels=await cards.evaluateAll(nodes=>nodes.map(n=>n.getAttribute("aria-label")));
  const art=await cards.locator(".sound-play-picture-art").allTextContents();
  await cards.nth(wrong).click();await expect(cards.nth(right)).toBeEnabled();
  expect(await cards.evaluateAll(nodes=>nodes.map(n=>n.getAttribute("aria-label")))).toEqual(labels);
  expect(await cards.locator(".sound-play-picture-art").allTextContents()).toEqual(art);
  await cards.nth(right).click();await expect(cards.nth(right)).toBeDisabled();
  await expect(sound.getByRole("status").filter({hasText:row.answerExplanation})).toBeVisible();
  const beforeNext=(await calls()).length;await next.click();await expect(cards.first()).toBeEnabled();
  await expect(sound).not.toHaveAttribute("data-current-oral-task-id",target);
  await expect.poll(async()=> (await calls()).length).toBeGreaterThan(beforeNext);
  console.log("QA "+target+" on "+route+"; "+live.length+" live IDs; replay, wrong/right, explanation and next");
 });
}
