import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";

// The published game uses recordings, not the voice of the device. Every exercise
// has to open, have tasks, and play something that can really be fetched.
const read=(file:string)=>JSON.parse(readFileSync(file,"utf8"));
const added=read("src/content/swedishSoundPlayAdditions.json") as Record<string,unknown[]>;
const atLeast:Record<string,number>={listen:40,rhyme:86+added.rhyme.length,sentence:600,syllables:600,removePart:181+added.removePart.length,
  onset:56+added.onset.length,oddOnset:113+added.oddOnset.length,ending:146+added.ending.length};

test.describe("published recordings in Språklekar",()=>{
  // The ordinary QA serves its own build on 127.0.0.1, without the private recordings.
  test.skip(!process.env.E2E_DEPLOYED_URL?.startsWith("https://"),"Recordings exist only in the published build");
  for(const [mode,minimum] of Object.entries(atLeast))test(mode+" opens and is heard",async({page,request})=>{
    test.setTimeout(60000);
    await page.addInitScript(()=>{
      // The menus follow the visitor's country, and the published game is tested from a computer outside Sweden.
      localStorage.setItem("blomkampen.menuLanguage","sv");
      localStorage.setItem("blomkampen.audioIntroSeen","1");
      localStorage.setItem("blomkampen.audioMuted","0");
      const heard:string[]=[];
      Object.defineProperty(window,"__heard",{value:heard});
      // Only note what is played; the file itself is fetched below.
      HTMLMediaElement.prototype.play=function(){heard.push(this.currentSrc||this.src);setTimeout(()=>this.dispatchEvent(new Event("ended")),20);return Promise.resolve();};
      const synth=new EventTarget();
      const voice={lang:"sv-SE",name:"QA Swedish voice",localService:true,default:true,voiceURI:"qa-sv"};
      class Utterance {text:string;lang="";onstart?:()=>void;onend?:()=>void;constructor(text:string){this.text=text;}}
      Object.assign(synth,{getVoices:()=>[voice],cancel:()=>{},speak:(u:Utterance)=>{heard.push("voice:"+u.text);u.onstart?.();u.onend?.();}});
      Object.defineProperty(window,"speechSynthesis",{configurable:true,value:synth});
      Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:Utterance});
    });
    const heard=()=>page.evaluate(()=>(window as unknown as {__heard:string[]}).__heard);
    await page.goto("/dela/spraklekar?lang=sv");
    const sound=page.locator("[data-sound-play]");
    await expect(sound).toBeVisible();
    const settings=page.getByRole("button",{name:"Spelinställningar"});
    if(await settings.getAttribute("aria-expanded")!=="true")await settings.click();
    await page.locator("[data-game-settings-overlay]").getByRole("button",{name:"Välj träning",exact:true}).click();
    await page.getByRole("dialog").locator(`[data-practice-mode="${mode}"]`).click();
    await expect.poll(async()=>Number(await sound.getAttribute("data-round-count"))).toBeGreaterThanOrEqual(minimum);
    const before=(await heard()).length;
    await sound.locator(".sound-play-hear-group > button").first().click();
    await expect.poll(async()=>(await heard()).length).toBeGreaterThan(before);
    // New tasks use the device voice until their recordings are made; effects never do.
    const files=(await heard()).slice(before).filter(source=>!source.startsWith("voice:"));
    if(mode==="listen")expect(files.length).toBeGreaterThan(0);
    for(const file of new Set(files)){
      const answer=await request.get(file);
      expect(answer.status(),file).toBe(200);
      expect(answer.headers()["content-type"]??"",file).toContain("audio");
    }
  });
});
