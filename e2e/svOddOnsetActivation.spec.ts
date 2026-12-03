import {test,expect} from "@playwright/test";
import {reviewedSwedishOddOnsetRounds} from "../src/content/swedishOddOnsetReviewed";
import {swedishOddOnsetRounds} from "../src/content/swedishOralChallenges";
const original=swedishOddOnsetRounds.slice(0,16);
const rows=reviewedSwedishOddOnsetRounds(original);
const norm=(s:string)=>s.normalize("NFC").toLocaleLowerCase("sv").trim().replace(/[.!?]+$/u,"");
type Spoken={text:string;lang:string};
for(const route of ["/?lang=sv","/dela/spraklekar?lang=sv"]){
 test("Reviewed Swedish odd onset: "+route,async({page})=>{
  test.setTimeout(65000);
  await page.addInitScript(()=>{
   localStorage.setItem("blomkampen.audioIntroSeen","1");
   localStorage.setItem("blomkampen.audioMuted","0");
   localStorage.setItem("blomkampen.hideSizeText","1");
   Math.random=()=>0.437;
   const calls:Spoken[]=[];
   Object.defineProperty(window,"__qaOddSpoken",{value:calls});
   const voice={lang:"sv-SE",name:"QA Swedish voice",localService:true,default:true,voiceURI:"qa-sv"};
   class Utterance{text:string;lang="";onstart?:()=>void;onend?:()=>void;constructor(text:string){this.text=text;}}
   const synth=new EventTarget();
   Object.assign(synth,{getVoices:()=>[voice],cancel:()=>{},speak:(u:Utterance)=>{calls.push({text:u.text,lang:u.lang});u.onstart?.();u.onend?.();}});
   Object.defineProperty(window,"speechSynthesis",{configurable:true,value:synth});
   Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:Utterance});
  });
  const calls=()=>page.evaluate(()=> (window as unknown as {__qaOddSpoken:Spoken[]}).__qaOddSpoken);
  await page.goto(route);
  if(route.startsWith("/?"))await page.locator('[data-start-game="sound"]').click();
  const sound=page.locator("[data-sound-play]");
  await expect(sound).toBeVisible();
  const settings=page.getByRole("button",{name:"Spelinställningar"});
  if(await settings.getAttribute("aria-expanded")!=="true")await settings.click();
  await page.locator("[data-game-settings-overlay]").getByRole("button",{name:"Välj träning",exact:true}).click();
  await page.getByRole("dialog").locator('[data-practice-mode="oddOnset"]').click();
  await expect(sound).toHaveAttribute("lang","sv");
  await expect(sound.getByRole("heading",{name:"Vilket ord börjar annorlunda?",exact:true})).toBeVisible();
  const hear=sound.getByRole("button",{name:"Hör orden",exact:true});
  const next=sound.getByRole("button",{name:"Nästa",exact:true});
  const cards=sound.locator(".sound-play-picture-card"),replays=sound.locator(".sound-play-picture-replay");
  let row:typeof rows[number]|undefined,words:string[]=[];
  for(let i=0;i<20;i++){
   const before=(await calls()).length;
   await hear.click();
   await expect.poll(async()=> (await calls()).length).toBeGreaterThan(before);
   const last=(await calls()).at(-1)!;
   expect(last.lang).toBe("sv-SE");
   words=last.text.split("…").map(norm).filter(Boolean);
   row=rows.find(r=>words.length===3&&r[2].every(w=>words.includes(w)));
   if(row)break;
   await next.click();
  }
  expect(row,"real reviewed source trio in game").toBeTruthy();
  await expect(cards).toHaveCount(3);
  const beforeLabels=await cards.evaluateAll(nodes=>nodes.map(n=>n.getAttribute("aria-label")));
  for(let i=0;i<3;i++){
   const before=(await calls()).length;
   await replays.nth(i).click();
   await expect.poll(async()=> (await calls()).length).toBeGreaterThan(before);
   expect(norm((await calls()).at(-1)!.text)).toBe(words[i]);
  }
  const right=words.indexOf(row![1]),wrong=words.findIndex(w=>w!==row![1]);
  await cards.nth(wrong).click();
  await expect(cards.nth(right)).toBeEnabled();
  expect(await cards.evaluateAll(nodes=>nodes.map(n=>n.getAttribute("aria-label")))).toEqual(beforeLabels);
  await cards.nth(right).click();
  await expect(cards.nth(right)).toBeDisabled();
  await expect(sound.getByRole("status").filter({hasText:row![3]!.answerExplanation!})).toBeVisible();
  const beforeNext=(await calls()).length;
  await next.click();
  await expect.poll(async()=> (await calls()).length).toBeGreaterThan(beforeNext);
  await expect(cards.first()).toBeEnabled();
  console.log("Odd onset task "+row![3]!.oralTaskId+" on "+route+" passed");
 });
}
