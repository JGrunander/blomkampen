import {test, expect, type Page} from "@playwright/test";
import {execFileSync} from "node:child_process";
import {mkdirSync, readFileSync, readdirSync, writeFileSync} from "node:fs";
import {join} from "node:path";
import {objectSound, objectSoundRounds} from "../src/content/objectSoundPlay";
import {languageOptions} from "../src/content/languages";

type AudioManifest = {
  schemaVersion:number; id:string; kind:"speech"|"effects"; scope:string; target:string;
  sha256:string; exerciseId:string; text?:string;
};
type Playback = {assetId:string; exerciseId:string; sha256:string; src:string; played?:boolean; servedSha256?:string};
const root = "src/assets/bornholmslek/ljud";
const publishedCatalog=JSON.parse(readFileSync("src/content/published.json","utf8"));
const publishedWords=(language:string)=>publishedCatalog.entries
  .filter((entry:{language:string;reviewStatus:string})=>
    entry.language===language&&entry.reviewStatus==="published")
  .map((entry:{entryId:string;acceptedAnswers:string[]})=>({
    entryId:entry.entryId,word:entry.acceptedAnswers[0].normalize("NFC").toUpperCase(),
  }));
const report: {route:string; probes:Playback[]}[] = [];
const expectedIds=process.env.AUDIO_QA_EXPECTED_IDS
  ? new Set<string>(JSON.parse(process.env.AUDIO_QA_EXPECTED_IDS))
  : new Set<string>(execFileSync("git",["diff","--name-only","HEAD^1","HEAD^2"],{encoding:"utf8"})
      .split("\n").filter(path=>path.endsWith(".mp3.manifest.json"))
      .map(path=>JSON.parse(readFileSync(path,"utf8")).id));

function files(directory:string):string[] {
  return readdirSync(directory,{withFileTypes:true}).flatMap(entry=>{
    const path=join(directory,entry.name);
    return entry.isDirectory()?files(path):[path];
  });
}
const manifests=files(root).filter(path=>path.endsWith(".mp3.manifest.json")).map(path=>({
  path, manifest:JSON.parse(readFileSync(path,"utf8")) as AudioManifest,
})).filter(row=>row.manifest.schemaVersion===1 &&
  ["speech","effects"].includes(row.manifest.kind) &&
  /^[a-f0-9]{64}$/.test(row.manifest.sha256) &&
  /^[a-f0-9]{64}$/.test((row.manifest as AudioManifest & {sourceManifestSha256:string}).sourceManifestSha256) &&
  (!expectedIds || expectedIds.has(row.manifest.id)));

async function watchAudio(page:Page,startChoice?:"word") {
  await page.addInitScript(choice=>{
    localStorage.setItem("blomkampen.audioIntroSeen","1");
    localStorage.setItem("blomkampen.audioMuted","0");
    localStorage.setItem("blomkampen.hideSizeText","1");
    sessionStorage.removeItem("blomkampen.startChoice.v1");
    localStorage.removeItem("blomkampen.startChoice.v1");
    if(choice) sessionStorage.setItem("blomkampen.startChoice.v1",choice);
    const target=window as Window & {__qaApprovedAudioPlayed?:Playback[];__qaAudioWatcherInstalled?:boolean};
    target.__qaApprovedAudioPlayed??=[];
    if(!target.__qaAudioWatcherInstalled) {
      target.__qaAudioWatcherInstalled=true;
      window.addEventListener("blomkampen:approved-audio-played",event=>{
        target.__qaApprovedAudioPlayed!.push((event as CustomEvent<Playback>).detail);
      },startChoice);
    }
  });
}

async function prepareGame(page:Page,route:string,language:string,mode:"listen"|"beginner") {
  await watchAudio(page,"word");
  await page.goto(route+"?lang="+language);
  if(route==="/") await page.locator('[data-start-game="sound"]').click();
  const settings=page.locator("[data-game-settings-trigger]");
  if(await settings.getAttribute("aria-expanded")!=="true") await settings.click();
  await page.locator("[data-game-settings-overlay] .bornholm-mode-trigger").click();
  await page.getByRole("dialog").locator(`[data-practice-mode="${mode}"]`).click();
  await expect(page.locator(mode==="beginner"?"[data-beginner-play]":"[data-sound-play]")).toBeVisible();
}

async function clickUntilPlayed(page:Page,route:string,asset:AudioManifest):Promise<Playback> {
  const language=asset.kind==="effects"?"sv":asset.scope;
  const beginner=asset.exerciseId.startsWith("beginner:");
  const wordOrHint=/^(word|hint):([^:]+):(.+)$/.exec(asset.exerciseId);
  const practice=/^word-practice:(.+):clue:([^:]+)$/.exec(asset.exerciseId);
  if(!beginner&&!asset.exerciseId.startsWith("sound-play:")&&!wordOrHint&&!practice)
    throw Error("Audio exercise is not wired to an automatically playable game control: "+asset.exerciseId);
  if(practice) {
    const [,entryId,support]=practice;
    const entry=publishedCatalog.entries.find(row=>row.entryId===entryId&&row.reviewStatus==="published");
    if(!entry) throw Error("Audio exercise does not map to a published practice entry: "+asset.exerciseId);
    await watchAudio(page);
    await page.goto("/ovningar?"+new URLSearchParams({
      lang:entry.language,support,entry:entry.entryId,
    }).toString());
    const control=page.locator(`[data-audio-exercise-id="${asset.exerciseId}"]`);
    await expect(control).toBeVisible();
    return playAndVerify(page,control,asset,asset.exerciseId);
  }
  if(wordOrHint) {
    const [,kind,exerciseLanguage,exerciseWord]=wordOrHint;
    const candidates=languageOptions.flatMap(option=>publishedWords(option.code)
      .filter(row=>row.word.normalize("NFC").toLowerCase()===exerciseWord)
      .map(row=>({language:option.code,row})));
    const target=candidates.find(candidate=>candidate.language===exerciseLanguage);
    if(!target) throw Error("Audio exercise does not map to a published game word: "+asset.exerciseId);
    await watchAudio(page);
    const query=new URLSearchParams({lang:target.language,entry:target.row.entryId});
    if(kind==="hint") query.set("support",language);
    await page.goto(route+"?"+query.toString());
    if(kind==="word") {
      for(const letter of new Set(Array.from(target.row.word))) {
        if(!/[\p{L}\p{N}]/u.test(letter)) continue;
        await page.locator("[data-game-keyboard]").getByRole("button",{name:letter,exact:true}).click();
      }
    }
    const control=page.locator(`[data-audio-exercise-id="${asset.exerciseId}"]`);
    await expect(control).toBeVisible();
    return playAndVerify(page,control,asset,asset.exerciseId);
  }
  await prepareGame(page,route,language,beginner?"beginner":"listen");
  const expected=asset.exerciseId;
  const game=page.locator(beginner?"[data-beginner-play]":"[data-sound-play]");
  for(let turn=0;turn<120;turn++) {
    const control=game.locator(`[data-audio-exercise-id="${expected}"]`);
    if(await control.count()) {
      return playAndVerify(page,control.first(),asset,expected);
    }
    if(beginner) {
      const next=game.locator("[data-audio-exercise-next]");
      if(await next.count()) await next.click();
      else throw Error("Beginner exercise cannot advance to "+expected);
    } else {
      const next=game.locator(".sound-play-next-pair").getByRole("button").first();
      await next.click();
    }
  }
  throw Error("Game did not expose approved exercise "+expected);
}

async function playAndVerify(page:Page,control:ReturnType<Page["locator"]>,
  asset:AudioManifest,exerciseId:string):Promise<Playback> {
  const previous=await page.evaluate(()=>(
    window as Window & {__qaApprovedAudioPlayed:Playback[]}
  ).__qaApprovedAudioPlayed.length);
  await control.click();
  await expect.poll(()=>page.evaluate(()=>(
    window as Window & {__qaApprovedAudioPlayed:Playback[]}
  ).__qaApprovedAudioPlayed.length),{timeout:12000}).toBeGreaterThan(previous);
  const events=await page.evaluate(()=>(
    window as Window & {__qaApprovedAudioPlayed:Playback[]}
  ).__qaApprovedAudioPlayed);
  const playback=events.find(event=>event.assetId===asset.id &&
    event.exerciseId===exerciseId && event.sha256===asset.sha256);
  expect(playback,"the real game audio element must finish the exact approved clip").toBeTruthy();
  const delivered=await page.evaluate(async src=>{
    const response=await fetch(src,{cache:"no-store"});
    const bytes=await response.arrayBuffer();
    const hash=await crypto.subtle.digest("SHA-256",bytes);
    return {ok:response.ok,sha256:Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,"0")).join("")};
  },playback!.src);
  expect(delivered).toEqual({ok:true,sha256:asset.sha256});
  return {...playback!,played:true,servedSha256:delivered.sha256};
}

test.afterAll(()=>{
  mkdirSync("test-results",{recursive:true});
  writeFileSync("test-results/audio-game-playback.json",JSON.stringify({
    schemaVersion:1,commit:process.env.AUDIO_QA_EXPECTED_COMMIT??null,
    assets:manifests.map(row=>({id:row.manifest.id,kind:row.manifest.kind,
      scope:row.manifest.scope,target:row.manifest.target,
      exerciseId:row.manifest.exerciseId,sha256:row.manifest.sha256})),
    probes:report,
  },null,2)+"\n");
});

for(const route of ["/","/dela/spraklekar","/ovningar"]) {
  test("approved audio plays through a real game control on "+route,async({page})=>{
    test.skip(expectedIds.size===0,"No approved audio assets in this candidate");
    const routeManifests=manifests.filter(({manifest})=>route==="/"
      ? !manifest.exerciseId.startsWith("word-practice:")
      : route==="/ovningar"
        ? manifest.exerciseId.startsWith("word-practice:")
        : !manifest.exerciseId.startsWith("word:")&&!manifest.exerciseId.startsWith("hint:")&&
          !manifest.exerciseId.startsWith("word-practice:"));
    test.skip(routeManifests.length===0,"No approved audio exercise is available on this route");
    if(route==="/") expect(manifests.map(row=>row.manifest.id).sort()).toEqual([...expectedIds].sort());
    test.setTimeout(300000);
    if(process.env.E2E_DEPLOYED_URL) {
      const build=await page.request.get("/build-info.json",{cache:"no-store"});
      expect(build.ok()).toBe(true);
      expect((await build.json()).commit).toBe(process.env.AUDIO_QA_EXPECTED_COMMIT);
    }
    const probes:Playback[]=[];
    for(const {manifest} of routeManifests) {
      if(manifest.kind==="effects") {
        const playable=objectSoundRounds("sv").flatMap(round=>round[2])
          .some(word=>objectSound("sv",word)?.clip===manifest.id);
        expect(playable,`Effect ${manifest.id} must map to a sound-play object`).toBe(true);
      }
      probes.push(await clickUntilPlayed(page,route,manifest));
    }
    report.push({route,probes});
  });
}
