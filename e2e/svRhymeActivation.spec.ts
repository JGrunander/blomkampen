import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
import {deckSeedStorageKey,identityDeckSeed,reachExactSoundTask} from "./soundDeckTarget";
type Row={id:string;cueWord:string;spokenPrompt:string;answer:string;choices:string[]};
type Spoken={text:string;lang:string};
const selected=new Set<string>(JSON.parse(readFileSync("src/content/soundPlay/sv-rhyme-reviewed-selection.json","utf8")).ids);
const sourceRows = JSON.parse(readFileSync("src/content/soundPlay/sv-rhyme-20261123-draft.json","utf8")).tasks;
const replacementRows = JSON.parse(readFileSync("src/content/soundPlay/sv-rhyme-20261127-reviewed-replacements.json","utf8")).tasks;
const rows:Row[]=[...sourceRows,...replacementRows].filter((r:{id:string})=>selected.has(r.id)).map((r:{id:string;cue:string;answer:string;distractors:string[]})=>({id:r.id,cueWord:r.cue,spokenPrompt:"Vad rimmar på "+r.cue+"?",answer:r.answer,choices:[r.answer,...r.distractors]}));
const normal=(s:string)=>s.normalize("NFC").trim().replace(/[.!?]+$/u,"").toLocaleLowerCase("sv");
const scenarios:{seed:number;target?:string}[]=[{seed:0.04},{seed:0.437},{seed:0.0213,target:"sv-rhyme-20261123-009"},{seed:0.0167,target:"sv-rhyme-20261123-026"},{seed:0.0143,target:"sv-rhyme-20261123-036"},{seed:0.0138,target:"sv-rhyme-20261123-038"},{seed:0.1,target:"sv-rhyme-20261127-replacement-017"},{seed:0.11,target:"sv-rhyme-20261127-replacement-022"},{seed:0.12000000000000001,target:"sv-rhyme-20261127-replacement-037"},{seed:0.13,target:"sv-rhyme-20261127-replacement-039"},{seed:0.14,target:"sv-rhyme-20261127-replacement-011"},{seed:0.15,target:"sv-rhyme-20261127-replacement-043"},{seed:0.16,target:"sv-rhyme-20261127-replacement-046"},{seed:0.17,target:"sv-rhyme-20261127-replacement-048"},{seed:0.18,target:"sv-rhyme-20261123-044"}];
for(const route of ["/?lang=sv","/dela/spraklekar?lang=sv"]){
  for(const {seed,target} of scenarios){
    test("Reviewed Swedish rhyme: " +route+" seed "+seed+(target?" "+target:""),async({page})=>{
      test.setTimeout(target ? 180000 : 65000);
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
      await expect(sound).toHaveAttribute("data-round-count","86");
      const liveIds=(await sound.getAttribute("data-oral-task-ids")??"").split(/\s+/u).filter(Boolean);
      expect(liveIds.sort()).toEqual([...selected].sort());
      console.log("Actual rhyme deck on "+route+": 86 unique rounds, "+selected.size+" reviewed IDs");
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
        for(let i=0;i<20;i++){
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

// Assignment roundtrip is part of the existing targeted sound-play QA job.

const shareHref=(route:string, selections:[string,string|null][], locale='sv', extra:Record<string,string>={})=>{
 const params=new URLSearchParams({lang:locale,support:locale,...extra});
 selections.forEach(selection=>params.append('sound',JSON.stringify(selection)));
 return route+'?'+params.toString();
};
for(const route of ['/','/dela','/dela/svenska/engelska','/dela/spraklekar']){
 test('shared sound exercise restores the chosen mode and hides teacher mode: '+route,async({page})=>{
  await page.addInitScript(()=>{localStorage.setItem('blomkampen.audioIntroSeen','1');localStorage.setItem('blomkampen.hideSizeText','1');});
  await page.goto(shareHref(route,[['rhyme',null]]));
  const game=page.locator('[data-game-mode="sound"]');
  await expect(game).toHaveAttribute('data-pupil-assignment','true');
  await expect(game).toHaveAttribute('data-sound-mode','rhyme');
  await expect(page.locator('[data-sound-play]')).toBeVisible();
  await page.getByRole('button',{name:'Spelinställningar'}).click();
  await expect(page.getByText('Lärarläge',{exact:true})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Välj träning'})).toHaveCount(0);
 });
}
test('multiple choices remain selected and beginner link locks level',async({page})=>{
 await page.goto(shareHref('/dela',[['rhyme',null],['onset',null]]));
 await expect(page.locator('[data-game-mode="sound"]')).toHaveAttribute('data-sound-selections',JSON.stringify([{mode:'rhyme'},{mode:'onset'}]));
 await page.goto(shareHref('/dela/svenska/engelska',[['beginner',null]],'sv',{beginnerLevel:'easy'}));
 await expect(page.locator('[data-beginner-play]')).toHaveAttribute('data-beginner-level','easy');
 await expect(page.getByRole('group',{name:'Välj nivå'})).toHaveCount(0);
});
test('unknown sound assignment is rejected rather than opening all words',async({page})=>{
 await page.goto(shareHref('/',[['rhyme','removed-bank']]));
 await expect(page.getByRole('alert')).toContainText('Den delade kategorin finns inte längre');
 await expect(page.locator('[data-sound-play]')).toHaveCount(0);
});

test('language lock is default and unlocked word/hint choices do not rewrite the shared link',async({page})=>{
 const locked='/dela/svenska/engelska?lang=sv&support=en&category=all';
 await page.goto(locked);
 const word=page.getByRole('button',{name:/Ord på.*Svenska/i});
 const hint=page.getByRole('button',{name:/Ledtråd på.*English/i});
 await expect(word).toBeDisabled();
 await expect(hint).toBeDisabled();
 await page.goto(locked+'&changeLanguage=1');
 await expect(word).toBeEnabled();
 await expect(hint).toBeEnabled();
 await word.click();
 await page.getByRole('button',{name:'English',exact:true}).click();
 await expect(page.getByRole('button',{name:/Word in.*English/i})).toBeVisible();
 expect(new URL(page.url()).searchParams.get('lang')).toBe('sv');
 await expect(page.locator('[data-pupil-assignment]')).toBeVisible();
 await page.reload();
 await expect(word).toBeEnabled();
 await expect(hint).toBeEnabled();
});

test('unlocked sound language preserves the shared exercise and original URL',async({page})=>{
 await page.goto(shareHref('/dela/svenska/engelska',[['rhyme',null]]));
 await expect(page.getByRole('button',{name:/Ord på.*Svenska/i})).toBeDisabled();
 await page.goto(shareHref('/dela/svenska/engelska',[['rhyme',null]],'sv',{changeLanguage:'1'}));
 await page.getByRole('button',{name:/Ord på.*Svenska/i}).click();
 await page.getByRole('button',{name:'English',exact:true}).click();
 await expect(page.getByRole('button',{name:/Word in.*English/i})).toBeVisible();
 await expect(page.locator('[data-game-mode="sound"]')).toHaveAttribute('data-sound-mode','rhyme');
 expect(new URL(page.url()).searchParams.get('lang')).toBe('sv');
});

for(const level of ['medium','hard'] as const) {
 test('locked beginner '+level+' never downgrades on a language change',async({page})=>{
  const route='/dela/svenska/engelska';
  const easyEnglish=shareHref(route,[['beginner',null]],'en',{beginnerLevel:'easy'});
  await page.goto(easyEnglish);
  const activeIds=await page.locator('[data-beginner-play]').getAttribute('data-beginner-task-ids');
  const englishHasLevel=!!activeIds?.split(' ').some(id=>id.startsWith('beginner.en.'+level+'.'));
  const original=shareHref(route,[['beginner',null]],'sv',{beginnerLevel:level,changeLanguage:'1'});
  await page.goto(original);
  await expect(page.locator('[data-beginner-play]')).toHaveAttribute('data-beginner-level',level);
  await expect(page.getByRole('group',{name:'Välj nivå'})).toHaveCount(0);
  await page.getByRole('button',{name:/Ord på.*Svenska/i}).click();
  const english=page.getByRole('button',{name:'English',exact:true});
  if(englishHasLevel) {
   await expect(english).toBeEnabled();
   await english.click();
   await expect(page.locator('[data-beginner-play]')).toHaveAttribute('lang','en');
   await expect(page.locator('[data-beginner-play]')).toHaveAttribute('data-beginner-level',level);
   expect(new URL(page.url()).searchParams.get('lang')).toBe('sv');
  } else {
   await expect(english).toBeDisabled();
   await page.goto(shareHref(route,[['beginner',null]],'en',{beginnerLevel:level}));
   await expect(page.getByRole('alert')).toContainText('This shared category is unavailable');
   await expect(page.locator('[data-beginner-play]')).toHaveCount(0);
  }
 });
}
