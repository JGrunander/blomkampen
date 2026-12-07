import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
const read=(name:string)=>JSON.parse(readFileSync("src/content/soundPlay/"+name+".json","utf8"));
type Row={id:string;answer:string;options:string[];answerExplanation:string;compoundWord?:string;removedPart?:string};
type Spoken={text:string;lang:string};
const selected=read("fi-challenge-reviewed-selection");
const fixes=new Map<string,{replacements:{from:string;to:string}[];answerExplanation:string}>(selected.corrections.map((c:any)=>[c.id,c]));
const corrected=(t:any,options:string[]):Row=>({...t,options:options.map(w=>fixes.get(t.id)?.replacements.find(c=>c.from===w)?.to??w),answerExplanation:fixes.get(t.id)?.answerExplanation??t.answerExplanation});
const sourceOdd:Row[]=read("fi-odd-onset-draft-20261122").tasks.filter((t:any)=>selected.oddOnset.includes(t.id)).map((t:any)=>corrected(t,t.spokenWords));
const sourceRemoval:Row[]=read("fi-remove-part-44-draft-20261122-2000").tasks.filter((t:any)=>selected.removePart.includes(t.id)).map((t:any)=>corrected(t,t.choices));
const norm=(s:string)=>s.normalize("NFC").toLocaleLowerCase("fi-FI").trim().replace(/[.!?]+$/u,"");
for(const group of [{mode:"oddOnset",rows:sourceOdd,base:16,total:48,heading:"Mikä alkaa eri äänteellä?",prefix:"fi-odd-onset-"},{mode:"removePart",rows:sourceRemoval,base:14,total:57,heading:"Mikä sana jää jäljelle?",prefix:"fi-remove-part-"}] as const)
for(const route of ["/?lang=fi","/dela/spraklekar?lang=fi"])
for(const selectionCase of [{correctedOnly:false,targetId:""},{correctedOnly:true,targetId:""},...(group.mode==="removePart"?["fi-remove-part-draft-20261122-2000-021","fi-remove-part-draft-20261122-2000-032","fi-remove-part-draft-20261122-2000-033","fi-remove-part-draft-20261122-2000-034","fi-remove-part-draft-20261122-2000-023","fi-remove-part-draft-20261122-2000-026","fi-remove-part-draft-20261122-2000-030","fi-remove-part-draft-20261122-2000-017","fi-remove-part-draft-20261122-2000-018","fi-remove-part-draft-20261122-2000-022","fi-remove-part-draft-20261122-2000-024","fi-remove-part-draft-20261122-2000-039"].map(targetId=>({correctedOnly:false,targetId})):[])]){
 const {correctedOnly,targetId}=selectionCase;
 test("Reviewed Finnish "+group.mode+": "+route+(correctedOnly?" corrected source ID":"")+(targetId?" exact "+targetId:""),async({page})=>{
  test.setTimeout(150000);
  const candidates=targetId?group.rows.filter(r=>r.id===targetId):correctedOnly?group.rows.filter(r=>fixes.has(r.id)):group.rows;
  await page.addInitScript(()=>{
   localStorage.setItem("blomkampen.audioIntroSeen","1");localStorage.setItem("blomkampen.audioMuted","0");localStorage.setItem("blomkampen.hideSizeText","1");
   Math.random=()=>0.437;
   const calls:Spoken[]=[];Object.defineProperty(window,"__qaFiChallengeSpoken",{value:calls});
   const voice={lang:"fi-FI",name:"QA Finnish voice",localService:true,default:true,voiceURI:"qa-fi"};
   class Utterance{text:string;lang="";onstart?:()=>void;onend?:()=>void;constructor(text:string){this.text=text;}}
   const synth=new EventTarget();Object.assign(synth,{getVoices:()=>[voice],cancel:()=>{},speak:(u:Utterance)=>{calls.push({text:u.text,lang:u.lang});u.onstart?.();u.onend?.();}});
   Object.defineProperty(window,"speechSynthesis",{configurable:true,value:synth});Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:Utterance});
  });
  const calls=()=>page.evaluate(()=> (window as unknown as {__qaFiChallengeSpoken:Spoken[]}).__qaFiChallengeSpoken);
  await page.goto(route);if(route.startsWith("/?"))await page.locator('[data-start-game="sound"]').click();
  const sound=page.locator("[data-sound-play]");await expect(sound).toBeVisible();
  const settings=page.locator('div:has(> [data-game-settings-overlay]) > button[aria-expanded]').first();
  if(await settings.getAttribute("aria-expanded")!=="true")await settings.click();
  await page.locator("[data-game-settings-overlay]").getByRole("button",{name:"Valitse harjoitus",exact:true}).click();
  await page.getByRole("dialog").locator('[data-practice-mode="'+group.mode+'"]').click();
  await expect(sound).toHaveAttribute("lang","fi");await expect(sound).toHaveAttribute("data-answer-kind","pictures");
  await expect(sound).toHaveAttribute("data-round-count",String(group.total));
  const live=(await sound.getAttribute("data-oral-task-ids")??"").split(/\s+/u).filter(Boolean);
  expect(live.sort()).toEqual([...Array.from({length:group.base},(_,i)=>group.prefix+String(i+1).padStart(3,"0")),...group.rows.map(r=>r.id)].sort());
  await expect(sound.getByRole("heading",{name:group.heading,exact:true})).toBeVisible();
  const hear=sound.getByRole("button",{name:"Kuuntele sanat",exact:true}),next=sound.getByRole("button",{name:"Seuraava leikki",exact:true});
  const cards=sound.locator(".sound-play-picture-card"),replays=sound.locator(".sound-play-picture-replay");
  let row:Row|undefined;let words:string[]=[];
  for(let i=0;i<group.total;i++){
   const before=(await calls()).length;await hear.click();
   await expect.poll(async()=> (await calls()).length).toBeGreaterThan(before);
   const utterances=(await calls()).slice(before).filter(c=>c.lang==="fi-FI").map(c=>norm(c.text));
   row=candidates.find(r=>utterances.some(t=>group.mode==="oddOnset"?r.options.every(w=>t.includes(w)):t.includes(r.compoundWord!)&&t.includes(r.removedPart!)));
   if(row){
    words=[];
    for(let j=0;j<3;j++){
     const start=(await calls()).length;await replays.nth(j).click();
     await expect.poll(async()=> (await calls()).slice(start).some(c=>c.lang==="fi-FI"&&row!.options.includes(norm(c.text)))).toBe(true);
     words.push(norm((await calls()).slice(start).find(c=>c.lang==="fi-FI"&&row!.options.includes(norm(c.text)))!.text));
    }
    if(new Set(words).size===3&&row.options.every(w=>words.includes(w)))break;
    row=undefined;
   }
   await next.click();
  }
  expect(row,"reviewed source task selected in the real deck").toBeTruthy();
  if(correctedOnly)expect(fixes.has(row!.id)).toBe(true);
  if(targetId)expect(row!.id).toBe(targetId);
  await expect(cards).toHaveCount(3);
  const beforeArt=await cards.locator(".sound-play-picture-art").allTextContents();
  const right=words.indexOf(row!.answer),wrong=words.findIndex(w=>w!==row!.answer);
  expect(right).toBeGreaterThanOrEqual(0);
  await cards.nth(wrong).click();await expect(cards.nth(right)).toBeEnabled();
  expect(await cards.locator(".sound-play-picture-art").allTextContents()).toEqual(beforeArt);
  await cards.nth(right).click();await expect(cards.nth(right)).toBeDisabled();
  await expect(sound.getByRole("status").filter({hasText:row!.answerExplanation})).toBeVisible();
  const beforeNext=(await calls()).length;await next.click();await expect(cards.first()).toBeEnabled();
  await expect.poll(async()=> (await calls()).length).toBeGreaterThan(beforeNext);
  console.log("QA "+row!.id+" on "+route+"; "+live.length+" live IDs, captured fi-FI replay, wrong/right, explanation and next");
 });
}
