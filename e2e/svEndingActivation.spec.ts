import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
import {deckSeedStorageKey,identityDeckSeed,reachExactSoundTask} from "./soundDeckTarget";
type Row={id:string;cueWord:string;spokenPrompt:string;answer:string;choices:string[]};
type Spoken={text:string;lang:string};
const selected=new Set<string>(JSON.parse(readFileSync("src/content/soundPlay/sv-ending-reviewed-selection.json","utf8")));
const rows:Row[]=["sv-ending-101-150-20261122-draft.json","sv-ending-151-200-20261122-draft.json","sv-ending-001-026-20261117-source.json"].flatMap(file=>JSON.parse(readFileSync("src/content/soundPlay/"+file,"utf8")).entries).filter((row:Row)=>selected.has(row.id));
const scenarios:{seed:number;target?:string}[]=[{seed:0.04},{seed:0.437},{seed:0.04,target:"sv-ending-20261117-001"},{seed:0.04,target:"sv-ending-20261117-011"},{seed:0.04,target:"sv-ending-20261117-024"}];
const normal=(s:string)=>s.normalize("NFC").trim().replace(/[.!?]+$/u,"").toLocaleLowerCase("sv");
for(const route of ["/?lang=sv","/dela/spraklekar?lang=sv"]){
  for(const {seed,target} of scenarios){
    test("Reviewed Swedish ending: "+route+" seed "+seed+(target?" "+target:""),async({page})=>{
      test.setTimeout(target?180000:65000);
      await page.addInitScript(({random,key})=>{
        localStorage.setItem("blomkampen.audioIntroSeen","1");
        localStorage.setItem("blomkampen.audioMuted","0");
        localStorage.setItem("blomkampen.hideSizeText","1");
        const saved=sessionStorage.getItem(key);
        Math.random=()=>saved===null?random:Number(saved);
        const calls:Spoken[]=[];
        Object.defineProperty(window,"__qaEndingSpoken",{value:calls});
        const voice={lang:"sv-SE",name:"QA Swedish voice",localService:true,default:true,voiceURI:"qa-sv"};
        class Utterance {text:string;lang="";onstart?:()=>void;onend?:()=>void;constructor(text:string){this.text=text;}}
        const synth=new EventTarget();
        Object.assign(synth,{getVoices:()=>[voice],cancel:()=>{},speak:(u:Utterance)=>{calls.push({text:u.text,lang:u.lang});u.onstart?.();u.onend?.();}});
        Object.defineProperty(window,"speechSynthesis",{configurable:true,value:synth});
        Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:Utterance});
      },{random:target?identityDeckSeed:seed,key:deckSeedStorageKey});
      const calls=()=>page.evaluate(()=> (window as unknown as {__qaEndingSpoken:Spoken[]}).__qaEndingSpoken);
      const identify=(s?:Spoken)=>rows.find(r=>s?.lang==="sv-SE"&&(normal(s.text)===normal(r.cueWord)||normal(s.text).endsWith(normal(r.spokenPrompt))));
      const sound=page.locator("[data-sound-play]");
      const open=async()=>{
      await page.goto(route);
      if(route.startsWith("/?")) await page.locator('[data-start-game="sound"]').click();
      await expect(sound).toBeVisible();
      const settings=page.getByRole("button",{name:"Spelinställningar"});
      if(await settings.getAttribute("aria-expanded")!=="true") await settings.click();
      await page.locator("[data-game-settings-overlay]").getByRole("button",{name:"Välj träning",exact:true}).click();
      await page.getByRole("dialog").locator('[data-practice-mode="ending"]').click();
      await expect(sound).toHaveAttribute("lang","sv");
      await expect(sound).toHaveAttribute("data-answer-kind","pictures");
      };
      await open();
      if(target)await reachExactSoundTask(page,sound,open,target,sound.getByRole("button",{name:"Nästa",exact:true}));
      await expect(sound).toHaveAttribute("data-round-count","126");
      const liveIds=(await sound.getAttribute("data-oral-task-ids")??"").split(/\s+/u).filter(Boolean);
      expect(liveIds.sort()).toEqual([...selected].sort());
      await expect(sound.getByRole("heading",{name:"Vilket slutar med samma ljud?",exact:true})).toBeVisible();
      const hear=sound.getByRole("button",{name:"Hör ordet",exact:true});
      const next=sound.getByRole("button",{name:"Nästa",exact:true});
      let task:Row|undefined;
      if(target){
        task=rows.find(row=>row.id===target);
        expect(task).toBeTruthy();
        await expect(sound).toHaveAttribute("data-current-oral-task-id",target);
        await expect.poll(async()=>normal((await calls()).at(-1)?.text??"").split("…").at(-1)?.trim()).toBe(normal(task!.cueWord));
        const before=(await calls()).length;
        await hear.click();
        await expect.poll(async()=> (await calls()).length).toBeGreaterThan(before);
      } else for(let i=0;i<20;i++){
        const before=(await calls()).length;
        await hear.click();
        await expect.poll(async()=> (await calls()).length).toBeGreaterThan(before);
        task=identify((await calls()).at(-1));
        if(task)break;
        await next.click();
      }
      expect(task,"a real selected source cue in the actual game queue").toBeTruthy();
      const row=task!;
      await expect.poll(async()=>normal((await calls()).at(-1)?.text??"")).toBe(normal(row.cueWord));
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
      await expect(sound.getByRole("status").filter({hasText:"slutar med samma ljud"})).toBeVisible();
      const beforeNext=(await calls()).length;
      await next.click();
      await expect.poll(async()=> (await calls()).length).toBeGreaterThan(beforeNext);
      await expect.poll(async()=>normal((await calls()).at(-1)?.text??"")).not.toBe(normal(row.cueWord));
      await expect(cards.first()).toBeEnabled();
      console.log("Ending task "+row.id+" on "+route+" passed captured speech and real answer flow");
    });
  }
}
