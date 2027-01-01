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
      // Only note what is played; the file itself is fetched below. Right after a change, currentSrc is still the
      // silence before the recording, so a question recorded in one piece looked as if it was never heard.
      HTMLMediaElement.prototype.play=function(){heard.push(this.src||this.currentSrc);setTimeout(()=>this.dispatchEvent(new Event("ended")),20);return Promise.resolve();};
      const synth=new EventTarget();
      const voice={lang:"sv-SE",name:"QA Swedish voice",localService:true,default:true,voiceURI:"qa-sv"};
      class Utterance {text:string;lang="";onstart?:()=>void;onend?:()=>void;constructor(text:string){this.text=text;}}
      Object.assign(synth,{getVoices:()=>[voice],cancel:()=>{},speak:(u:Utterance)=>{heard.push("voice:"+u.text);u.onstart?.();u.onend?.();}});
      Object.defineProperty(window,"speechSynthesis",{configurable:true,value:synth});
      Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:Utterance});
    });
    // Several recordings share a file, and the game cuts out the right part itself: what is played is then a blob.
    // So the file is checked when the page fetches it.
    const fetched:{url:string;status:number;type:string}[]=[];
    page.on("response",answer=>{if(new URL(answer.url()).pathname.startsWith("/ljud/"))fetched.push({url:answer.url(),status:answer.status(),type:answer.headers()["content-type"]??""});});
    const heard=()=>page.evaluate(()=>(window as unknown as {__heard:string[]}).__heard);
    await page.goto("/dela/spraklekar?lang=sv");
    const sound=page.locator("[data-sound-play]");
    // The first visit after a release fetches everything anew, from another continent.
    await expect(sound).toBeVisible({timeout:20000});
    const settings=page.getByRole("button",{name:"Spelinställningar"});
    if(await settings.getAttribute("aria-expanded")!=="true")await settings.click();
    await page.locator("[data-game-settings-overlay]").getByRole("button",{name:"Välj träning",exact:true}).click();
    await page.getByRole("dialog").locator(`[data-practice-mode="${mode}"]`).click();
    await expect.poll(async()=>Number(await sound.getAttribute("data-round-count"))).toBeGreaterThanOrEqual(minimum);
    const before=(await heard()).length;
    await sound.locator(".sound-play-hear-group > button").first().click();
    // A short silence (data:) starts the player before the recording has come, and is not a recording.
    const sources=async()=>(await heard()).slice(before).filter(source=>!source.startsWith("data:"));
    // New tasks use the device voice until their recordings are made; effects never do.
    const files=async()=>(await sources()).filter(source=>/^https?:/.test(source));
    await expect.poll(async()=>(await sources()).length,{timeout:15000}).toBeGreaterThan(0);
    if(mode==="listen")await expect.poll(async()=>(await files()).length,{timeout:15000}).toBeGreaterThan(0);
    if((await sources()).some(source=>source.startsWith("blob:")))expect(fetched.length).toBeGreaterThan(0);
    for(const file of fetched){
      // 206 is a part of a file, which a player asks for.
      expect([200,206],file.url+" "+file.status).toContain(file.status);
      expect(file.type,file.url).toContain("audio");
    }
    for(const file of new Set(await files())){
      const answer=await request.get(file);
      expect(answer.status(),file).toBe(200);
      expect(answer.headers()["content-type"]??"",file).toContain("audio");
    }
  });
});
