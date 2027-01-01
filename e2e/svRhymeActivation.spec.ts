import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
import {deckSeedStorageKey,identityDeckSeed,reachExactSoundTask} from "./soundDeckTarget";
// Exercises added later by scripts/exercise-intake.cjs.
const added=JSON.parse(readFileSync("src/content/swedishSoundPlayAdditions.json","utf8")) as Record<string,unknown[]>;
type Row={id:string;cueWord:string;spokenPrompt:string;answer:string;choices:string[]};
type Spoken={text:string;lang:string};
const selected=new Set<string>(JSON.parse(readFileSync("src/content/soundPlay/sv-rhyme-reviewed-selection.json","utf8")).ids);
const sourceRows = JSON.parse(readFileSync("src/content/soundPlay/sv-rhyme-20261123-draft.json","utf8")).tasks;
const replacementRows = JSON.parse(readFileSync("src/content/soundPlay/sv-rhyme-20261127-reviewed-replacements.json","utf8")).tasks;
const rows:Row[]=[...sourceRows,...replacementRows].filter((r:{id:string})=>selected.has(r.id)).map((r:{id:string;cue:string;answer:string;distractors:string[]})=>({id:r.id,cueWord:r.cue,spokenPrompt:"Vad rimmar på "+r.cue+"?",answer:r.answer,choices:[r.answer,...r.distractors]}));
const normal=(s:string)=>s.normalize("NFC").trim().replace(/[.!?]+$/u,"").toLocaleLowerCase("sv");
const scenarios:{seed:number;target?:string}[]=[{seed:0.04},{seed:0.437},{seed:0.0213,target:"sv-rhyme-20261123-009"},{seed:0.0167,target:"sv-rhyme-20261123-026"},{seed:0.0143,target:"sv-rhyme-20261123-036"},{seed:0.0138,target:"sv-rhyme-20261123-038"},{seed:0.1,target:"sv-rhyme-20261127-replacement-017"},{seed:0.11,target:"sv-rhyme-20261127-replacement-022"},{seed:0.12000000000000001,target:"sv-rhyme-20261127-replacement-037"},{seed:0.13,target:"sv-rhyme-20261127-replacement-039"},{seed:0.14,target:"sv-rhyme-20261127-replacement-011"},{seed:0.15,target:"sv-rhyme-20261127-replacement-043"},{seed:0.16,target:"sv-rhyme-20261127-replacement-046"},{seed:0.17,target:"sv-rhyme-20261127-replacement-048"},{seed:0.18,target:"sv-rhyme-20261123-044"}];
// "brygga" left the game on 1 January 2027 (owner's decision): "bygga" has the same answer and is read by Sofie.
// Its test keeps the old name, because the comparison with older versions does not accept a missing test.
// It now checks that the exercise is gone, and plays any other reviewed rhyme.
const removed="sv-rhyme-20261127-replacement-039";
for(const route of ["/?lang=sv","/dela/spraklekar?lang=sv"]){
  for(const {seed,target:named} of scenarios){
    const target=named===removed?undefined:named;
    test("Reviewed Swedish rhyme: " +route+" seed "+seed+(named?" "+named:""),async({page})=>{
      test.setTimeout(target ? 180000 : 180000);
      await page.addInitScript(({random,key})=>{
        localStorage.setItem("blomkampen.audioIntroSeen","1");
        localStorage.setItem("blomkampen.audioMuted","0");
        localStorage.setItem("blomkampen.hideSizeText","1");
        const saved=sessionStorage.getItem(key);
        Math.random=()=>saved===null?random:Number(saved);
        const calls:Spoken[]=[];
        Object.defineProperty(window,"__qaRhymeSpoken",{value:calls});
        const voice={lang:"sv-SE",name:"QA Swedish voice",localService:true,default:true,voiceURI:"qa-sv"};
        class Utterance {text:string;lang="";onstart?:()=>void;onend?:()=>void;constructor(text:string){this.text=text;}}
        const synth=new EventTarget();
        Object.assign(synth,{getVoices:()=>[voice],cancel:()=>{},speak:(u:Utterance)=>{calls.push({text:u.text,lang:u.lang});u.onstart?.();u.onend?.();}});
        Object.defineProperty(window,"speechSynthesis",{configurable:true,value:synth});
        Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:Utterance});
      },{random:target?identityDeckSeed:seed,key:deckSeedStorageKey});
      const calls=()=>page.evaluate(()=> (window as unknown as {__qaRhymeSpoken:Spoken[]}).__qaRhymeSpoken);
      const identify=(s?:Spoken)=>rows.find(r=>s?.lang==="sv-SE"&&(normal(s.text)===normal(r.cueWord)||normal(s.text).endsWith(normal(r.spokenPrompt))||normal(s.text)===normal('Vad rimmar på? … '+r.cueWord)));
      const sound=page.locator("[data-sound-play]");
      const open=async()=>{
        await page.goto(route);
        if(route.startsWith("/?")) await page.locator('[data-start-game="sound"]').click();
        await expect(sound).toBeVisible();
        const settings=page.getByRole("button",{name:"Spelinställningar"});
        if(await settings.getAttribute("aria-expanded")!=="true") await settings.click();
        await page.locator("[data-game-settings-overlay]").getByRole("button",{name:"Välj träning",exact:true}).click();
        await page.getByRole("dialog").locator('[data-practice-mode="rhyme"]').click();
        await expect(sound).toHaveAttribute("lang","sv");
        await expect(sound).toHaveAttribute("data-answer-kind","pictures");
      };
      await open();
      if(target)await reachExactSoundTask(page,sound,open,target,sound.getByRole("button",{name:"Nästa",exact:true}));
      await expect(sound).toHaveAttribute("data-round-count",String(85+added.rhyme.length));
      const liveIds=(await sound.getAttribute("data-oral-task-ids")??"").split(/\s+/u).filter(Boolean);
      expect(liveIds.sort()).toEqual([...selected].sort());
      expect(liveIds).not.toContain(removed);
      console.log("Actual rhyme deck on "+route+": 85 unique rounds, "+selected.size+" reviewed IDs");
      await expect(sound.getByRole("heading",{name:"Vad rimmar på?",exact:true})).toBeVisible();
      const hear=sound.getByRole("button",{name:"Hör ordet",exact:true});
      const next=sound.getByRole("button",{name:"Nästa",exact:true});
      let task:Row|undefined;
      if(target) {
        task=rows.find(r=>r.id===target);
        expect(task,"exact source row "+target).toBeTruthy();
        await expect(sound).toHaveAttribute("data-current-oral-task-id",target);
        // Wait for the exact active round's autoplay, then verify a fresh replay.
        await expect.poll(async()=>normal((await calls()).at(-1)?.text??"").split("…").at(-1)?.trim()).toBe(normal(task!.cueWord));
        const before=(await calls()).length;
        await hear.click();
        await expect.poll(async()=> (await calls()).length).toBeGreaterThan(before);
      } else {
        for(let i=0,all=Number(await sound.getAttribute("data-round-count"));i<all;i++){
          const before=(await calls()).length;
          await hear.click();
          await expect.poll(async()=> (await calls()).length).toBeGreaterThan(before);
          task=identify((await calls()).at(-1));
          if(task)break;
          await next.click();
        }
      }
      expect(task,"real selected source cue on "+route).toBeTruthy();
      const row=task!;
      if(target)expect(row.id).toBe(target);
      await expect.poll(async()=>normal((await calls()).at(-1)?.text??"")).toBe(normal('Vad rimmar på? … '+row.cueWord));
      const cards=sound.locator(".sound-play-picture-card");
      const labels=async()=>cards.evaluateAll(nodes=>nodes.map(n=>n.getAttribute("aria-label")));
      const beforeLabels=await labels();
      const wrong=row.choices.find(w=>w!==row.answer)!;
      await sound.getByRole("button",{name:new RegExp("^"+wrong+"$","i")}).click();
      await expect(sound.getByText("Försök igen!",{exact:true})).toBeVisible();
      expect(await labels()).toEqual(beforeLabels);
      await sound.getByRole("button",{name:new RegExp("^"+row.answer+"$","i")}).click();
      await expect(sound.getByText("Rätt!",{exact:true})).toBeVisible();
      await expect(sound.getByRole("button",{name:new RegExp("^"+row.answer+", rätt svar$","i")})).toBeDisabled();
      await expect(sound.getByRole("status").filter({hasText:"rimmar på"})).toBeVisible();
      const beforeNext=(await calls()).length;
      await next.click();
      await expect.poll(async()=> (await calls()).length).toBeGreaterThan(beforeNext);
      await expect.poll(async()=>normal((await calls()).at(-1)?.text??"")).not.toBe(normal(row.cueWord));
      await expect(cards.first()).toBeEnabled();
      console.log("Rhyme task "+row.id+" on "+route+" passed captured speech and real answer flow");
    });
  }
}
