import {test, expect} from "@playwright/test";
const answers: Record<string,string> = {phone:"Telefon",piano:"Piano",drum:"Trumma",clock:"Väckarklocka",flute:"Flöjt",siren:"Ambulans",engine:"Motorcykel",guitar:"Gitarr",dog:"Hund","cat": "Katt", "cow": "Ko", "sheep": "Får", "horse": "Häst", "duck": "Anka", "bird": "Fågel", "waves": "Hav", "keys": "Nycklar", "clap": "Handklappning", "bee": "Bi"};
const alarms = new Set(["Telefon","Väckarklocka","Ambulans"]);
for (const route of ["/?lang=sv","/dela/spraklekar?lang=sv"]) {
  test("Object sounds: stable choices, complete shuffled deck and real answer flow on "+route, async ({page})=>{
    test.setTimeout(90000);
    await page.addInitScript(()=>{
      localStorage.setItem("blomkampen.audioIntroSeen","1");
      localStorage.setItem("blomkampen.audioMuted","0");
      localStorage.setItem("blomkampen.hideSizeText","1");
      let seed=947;
      Math.random=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
      const clips:string[]=[];
      Object.defineProperty(window,"__qaObjectClips",{value:clips});
      class FakeAudio {
        src:string;
        constructor(src:string) {this.src=src;}
        play(){clips.push(this.src);return Promise.resolve();}
        pause(){}
      }
      Object.defineProperty(window,"Audio",{configurable:true,value:FakeAudio});
      const voice={lang:"sv-SE",name:"QA Swedish voice",localService:true,default:true,voiceURI:"qa-sv"};
      class Utterance {text:string;lang="";onstart?:()=>void;onend?:()=>void;constructor(text:string){this.text=text;}}
      const synth=new EventTarget();
      Object.assign(synth,{getVoices:()=>[voice],cancel:()=>{},speak:(u:Utterance)=>{u.onstart?.();u.onend?.();}});
      Object.defineProperty(window,"speechSynthesis",{configurable:true,value:synth});
      Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:Utterance});
    });
    const clips=()=>page.evaluate(()=> (window as unknown as {__qaObjectClips:string[]}).__qaObjectClips);
    await page.goto(route);
    if(route.startsWith("/?")) await page.locator('[data-start-game="sound"]').click();
    const sound=page.locator("[data-sound-play]");
    await expect(sound).toBeVisible();
    const settings=page.getByRole("button",{name:"Spelinställningar"});
    if(await settings.getAttribute("aria-expanded")!=="true") await settings.click();
    await page.locator("[data-game-settings-overlay]").getByRole("button",{name:"Välj träning",exact:true}).click();
    await page.getByRole("dialog").locator('[data-practice-mode="listen"]').click();
    await expect(sound).toHaveAttribute("data-round-count","19");
    const cards=sound.locator(".sound-play-picture-card");
    const labels=()=>cards.evaluateAll(nodes=>nodes.map(n=>n.getAttribute("aria-label")??""));
    const hear=sound.getByRole("button",{name:"Hör ljudet",exact:true});
    const next=sound.getByRole("button",{name:"Nästa",exact:true});
    // The neutral card edge must use the exact same theme token as its Play button.
    await page.mouse.move(0,0);
    await expect.poll(()=>sound.locator(".sound-play-picture-option").evaluateAll(options=>
      options.length===3&&options.every(option=>{
        const card=option.querySelector(".sound-play-picture-card")!;
        const replay=option.querySelector(".sound-play-picture-replay")!;
        return getComputedStyle(card).borderTopColor===getComputedStyle(replay).borderTopColor;
      })
    )).toBe(true);
    await page.keyboard.press("Tab");
    await cards.first().focus();
    await expect(cards.first()).toHaveCSS("outline-style","solid");
    const seen=new Set<string>();
    let last="";
    for(let i=0;i<20;i++){
      await expect(sound).toHaveAttribute("data-round-index",String(i%19));
      const before=(await clips()).length;
      await hear.click();
      await expect.poll(async()=> (await clips()).length).toBeGreaterThan(before);
      const file=(await clips()).at(-1)??"";
      const clip=Object.keys(answers).find(key=>new RegExp("/"+key+"(?:[-.])").test(file));
      expect(clip,"recorded sound request").toBeTruthy();
      const answer=answers[clip!];
      expect(answer).not.toBe(last);
      if(i<19){expect(seen.has(answer)).toBe(false);seen.add(answer);}
      const options=await labels();
      expect(new Set(options).size).toBe(3);
      expect(options).toContain(answer);
      for(const option of options){
        const id=Object.keys(answers).find(key=>answers[key]===option);
        const image=sound.getByRole("button",{name:option,exact:true}).locator(".sound-play-picture-art img");
        await expect(image).toHaveAttribute("src", new RegExp("/spraklekar-"+id+"(?:-[^./]+)?\\.webp$"));
      }
      expect(options.filter(word=>alarms.has(word)).length).toBeLessThanOrEqual(1);
      const wrong=options.find(word=>word!==answer)!;
      await sound.getByRole("button",{name:wrong,exact:true}).click();
      await expect(sound.getByText("Försök igen!",{exact:true})).toBeVisible();
      expect(await labels()).toEqual(options);
      await hear.click();
      expect(await labels()).toEqual(options);
      await sound.getByRole("button",{name:answer,exact:true}).click();
      await expect(sound.getByText("Rätt!",{exact:true})).toBeVisible();
      await expect(cards.nth(options.indexOf(answer))).toHaveCSS("border-top-color","rgb(104, 184, 118)");
      last=answer;
      if(i<19) await next.click();
    }
    expect(seen.size).toBe(19);
  });
}
