import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
// Exercises added later by scripts/exercise-intake.cjs.
const added=JSON.parse(readFileSync("src/content/swedishSoundPlayAdditions.json","utf8")) as Record<string,unknown[]>;
// Read the authored source independently of the bundled app, as in the rhyme E2E.
// Node's ESM loader must not evaluate the app's Vite JSON imports.
const read=(name:string)=>JSON.parse(readFileSync("src/content/soundPlay/"+name+".json","utf8"));
type SourceRow={id:string;answer:string;options:string[];shared:string;odd:string};
type ExpectedRow={id:string;answer:string;options:string[];explanation:string};
const selection=read("sv-odd-onset-reviewed-selection") as {ids:string[];corrections:Record<string,string[]>};
const raw:SourceRow[]=[
 ...read("sv-odd-onset-50-20261123-draft").rows.map((r:{id:string;answer:string;options:string[];sharedInitialSound:string;oddInitialSound:string})=>({id:r.id,answer:r.answer,options:r.options,shared:r.sharedInitialSound,odd:r.oddInitialSound})),
 ...read("sv-odd-onset-third50-20261123-draft").entries.map((r:{id:string;correctAnswer:string;choices:string[];sharedInitialSoundIPA:string;oddInitialSoundIPA:string})=>({id:r.id,answer:r.correctAnswer,options:r.choices,shared:r.sharedInitialSoundIPA.replace(/\//g,""),odd:r.oddInitialSoundIPA.replace(/\//g,"")})),
];
const capital=(s:string)=>s[0].toLocaleUpperCase("sv")+s.slice(1);
const rows:ExpectedRow[]=raw.filter(r=>selection.ids.includes(r.id)).map(r=>{
 const fix=selection.corrections[r.id];
 const replace=(w:string)=>fix&&w===fix[0]?fix[1]:w;
 const answer=replace(r.answer),options=r.options.map(replace),pair=options.filter(w=>w!==answer);
 return {id:r.id,answer,options,explanation:capital(pair[0])+" och "+pair[1]+" börjar med "+r.shared+"-ljudet. "+capital(answer)+" börjar med "+r.odd+"-ljudet."};
});
if(rows.length!==97||new Set(rows.map(r=>r.id)).size!==97)throw new Error("Missing or repeated source ID in odd-onset E2E");
const norm=(s:string)=>s.normalize("NFC").toLocaleLowerCase("sv").trim().replace(/[.!?]+$/u,"");
type Spoken={text:string;lang:string};
for(const route of ["/?lang=sv","/dela/spraklekar?lang=sv"]){
 test("Reviewed Swedish odd onset: "+route,async({page})=>{
  test.setTimeout(180000);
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
  await expect(sound).toHaveAttribute("data-round-count",String(113+added.oddOnset.length));
  const liveIds=(await sound.getAttribute("data-oral-task-ids") ?? "").split(/\s+/u).filter(Boolean);
  const expectedIds=new Set(selection.ids);
  expect(liveIds.filter(id=>expectedIds.has(id)).sort()).toEqual([...expectedIds].sort());
  console.log("Actual deck on "+route+": 113 rounds, "+expectedIds.size+" reviewed IDs");
  await expect(sound.getByRole("heading",{name:"Vilket börjar annorlunda?",exact:true})).toBeVisible();
  const hear=sound.getByRole("button",{name:"Hör orden",exact:true});
  const next=sound.getByRole("button",{name:"Nästa",exact:true});
  const cards=sound.locator(".sound-play-picture-card"),replays=sound.locator(".sound-play-picture-replay");
  let row:typeof rows[number]|undefined,words:string[]=[];
  for(let i=0,all=Number(await sound.getAttribute("data-round-count"));i<all;i++){
   const before=(await calls()).length;
   await hear.click();
   await expect.poll(async()=> (await calls()).length).toBeGreaterThan(before);
   const last=(await calls()).at(-1)!;
   expect(last.lang).toBe("sv-SE");
   words=last.text.split("…").filter(w=>!w.includes("?")).map(norm).filter(Boolean);
   row=rows.find(r=>words.length===3&&r.options.every(w=>words.includes(w)));
   if(row)break;
   await next.click();
  }
  expect(row,"real reviewed source trio in game").toBeTruthy();
  await expect(cards).toHaveCount(3);
  const beforeLabels=await cards.evaluateAll(nodes=>nodes.map(n=>n.getAttribute("aria-label")));
  for(let i=0;i<3;i++){
   const before=(await calls()).length;
   await replays.nth(i).click();
   // The automatic full-round cue can arrive while a picture replay starts.
   // Require the actual new single-picture utterance, not merely any speech event.
   await expect.poll(async()=> (await calls()).slice(before).some(call=>call.lang==="sv-SE" && norm(call.text)===words[i])).toBe(true);
   const emitted=(await calls()).slice(before);
   expect(emitted.filter(call=>!call.text.includes("…")).map(call=>({text:norm(call.text),lang:call.lang}))).toEqual([{text:words[i],lang:"sv-SE"}]);
  }
  const right=words.indexOf(row!.answer),wrong=words.findIndex(w=>w!==row!.answer);
  await cards.nth(wrong).click();
  await expect(cards.nth(right)).toBeEnabled();
  expect(await cards.evaluateAll(nodes=>nodes.map(n=>n.getAttribute("aria-label")))).toEqual(beforeLabels);
  await cards.nth(right).click();
  await expect(cards.nth(right)).toBeDisabled();
  await expect(sound.getByRole("status").filter({hasText:row!.explanation})).toBeVisible();
  const beforeNext=(await calls()).length;
  await next.click();
  await expect.poll(async()=> (await calls()).length).toBeGreaterThan(beforeNext);
  await expect(cards.first()).toBeEnabled();
  console.log("Odd onset task "+row!.id+" on "+route+" passed");
 });
}
