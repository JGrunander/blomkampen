import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
const manifest = JSON.parse(readFileSync(new URL("../src/content/beginnerSwedishReviewed.json", import.meta.url), "utf8")) as { rows: {id:string; level:string; word:string; incorrectKeys:string[]}[] };
for(const route of ["/","/dela/spraklekar"]){
 test("Swedish beginner three levels and exact IDs "+route,async({page})=>{
  await page.goto(route+"?lang=sv");
  if(route==="/") await page.locator('[data-start-game="sound"]').click();
  await page.getByRole("button",{name:"Spelinställningar"}).click();
  await page.locator("[data-game-settings-overlay]").getByRole("button",{name:"Välj träning",exact:true}).click();
  await page.getByRole("dialog").locator('[data-practice-mode="beginner"]').click();
  const game=page.locator("[data-beginner-play]");
  await expect(game).toBeVisible();
  expect((await game.getAttribute("data-beginner-task-ids"))?.split(" ").sort()).toEqual(manifest.rows.map(r=>r.id).sort());
  for(const [level,label] of [["easy","Lätt"],["medium","Medel"],["hard","Svår"]] as const){
   await game.getByRole("button",{name:label,exact:true}).click();
   await expect(game).toHaveAttribute("data-beginner-level",level);
   expect((await game.getAttribute("data-beginner-level-ids"))?.split(" ").sort()).toEqual(manifest.rows.filter(r=>r.level===level).map(r=>r.id).sort());
   const id=await game.getAttribute("data-beginner-current-id");
   const row=manifest.rows.find(r=>r.id===id)!;
   expect(row.level).toBe(level);
   await game.getByRole("button",{name:"Hör ledtråden"}).click();
   for(const key of row.incorrectKeys){
    const button=game.getByRole("button",{name:key,exact:true});
    await button.click();
    await expect(button).toBeDisabled();
   }
   await expect(game.locator('[aria-label*="fel av två möjliga"]')).toHaveCount(0);
   for(const letter of row.word.slice(level==="easy"?1:0)) await game.getByRole("button",{name:letter,exact:true}).click();
   const result=page.getByRole("dialog",{name:/BRA JOBBAT!/});
   await expect(result.getByText(row.word,{exact:true})).toBeVisible();
   await result.getByRole("button",{name:"Nästa"}).click();
   await expect(game).not.toHaveAttribute("data-beginner-current-id",id!);
   await expect(game.locator('[aria-label*="fel av två möjliga"]')).toHaveCount(0);
  }
 });
}

const englishManifest = JSON.parse(readFileSync(new URL("../src/content/beginnerEnglishReviewed.json", import.meta.url), "utf8")) as {rows: {id:string; word:string; incorrectKeys:string[]}[]};
const englishMediumManifest = JSON.parse(readFileSync(new URL("../src/content/beginnerEnglishMediumReviewed.json", import.meta.url), "utf8")) as typeof englishManifest;
const allEnglishIds = [...englishManifest.rows,...englishMediumManifest.rows].map(row=>row.id).sort();
for(const route of ["/","/dela/spraklekar"]){
 test("English beginner Easy exact IDs and shared game flow "+route,async({page})=>{
  await page.goto(route+"?lang=en");
  if(route==="/") await page.locator('[data-start-game="sound"]').click();
  await page.getByRole("button",{name:"Game settings",exact:true}).click();
  await page.locator("[data-game-settings-overlay]").getByRole("button",{name:"Choose your practice",exact:true}).click();
  const dialog=page.getByRole("dialog");
  const beginner=dialog.locator('[data-practice-mode="beginner"]');
  await expect(beginner).toContainText("Blomkampen beginner");
  expect(await dialog.locator('[data-practice-mode]').last().getAttribute("data-practice-mode")).toBe("beginner");
  await beginner.click();
  const game=page.locator("[data-beginner-play]");
  await expect(game).toBeVisible();
  await expect(game).toHaveAttribute("lang","en");
  await expect(game).toHaveAttribute("data-beginner-level","easy");
  const ids=englishManifest.rows.map(r=>r.id).sort();
  expect((await game.getAttribute("data-beginner-task-ids"))?.split(" ").sort()).toEqual(allEnglishIds);
  expect((await game.getAttribute("data-beginner-level-ids"))?.split(" ").sort()).toEqual(ids);
  await expect(game.getByRole("button",{name:"Medium",exact:true})).toBeVisible();
  await expect(game.getByRole("button",{name:"Hard",exact:true})).toHaveCount(0);
  const id=await game.getAttribute("data-beginner-current-id");
  const row=englishManifest.rows.find(r=>r.id===id)!;
  expect(row).toBeDefined();
  await game.getByRole("button",{name:"Hear the clue"}).click();
  for(const key of row.incorrectKeys){
   const button=game.getByRole("button",{name:key,exact:true});
   await button.click();
   await expect(button).toBeDisabled();
  }
  await expect(game.locator('[aria-label*="wrong out of 2"]')).toHaveCount(0);
  for(const letter of row.word.slice(1)) await game.getByRole("button",{name:letter,exact:true}).click();
  const result=page.getByRole("dialog",{name:/GREAT JOB!/});
  await expect(result.getByText(row.word,{exact:true})).toBeVisible();
  await result.getByRole("button",{name:"Listen",exact:true}).click();
  await result.getByRole("button",{name:"New word",exact:true}).click();
  await expect(game).not.toHaveAttribute("data-beginner-current-id",id!);
  await expect(game.locator('[aria-label*="wrong out of 2"]')).toHaveCount(0);
 });
}

/* The separately confirmed category choice was added in #623. Preserve the
 * existing SoundPlayModePicker tests above and cover this second entry path. */
for (const route of ["/", "/dela/spraklekar"]) {
 test("English beginner via confirmed category choice "+route, async ({page}) => {
  await page.goto(route+"?lang=en");
  if (route === "/") await page.locator('[data-start-game="sound"]').click();
  await page.getByRole("button",{name:"Game settings",exact:true}).click();
  await page.locator("[data-game-settings-overlay] button.category-picker-trigger").click();
  const dialog = page.getByRole("dialog");
  const beginner = dialog.getByRole("radio",{name:"Blomkampen for beginners"});
  await expect(beginner).toBeVisible();
  await beginner.click();
  await expect(beginner).toBeChecked();
  const game = page.locator("[data-beginner-play]");
  await expect(game).toHaveCount(0);
  await dialog.locator(".category-picker-apply").click();
  await expect(game).toBeVisible();
  await expect(game).toHaveAttribute("lang","en");
  await expect(game).toHaveAttribute("data-beginner-level","easy");
  const ids = englishManifest.rows.map(r => r.id).sort();
  expect((await game.getAttribute("data-beginner-task-ids"))?.split(" ").sort()).toEqual(allEnglishIds);
  expect((await game.getAttribute("data-beginner-level-ids"))?.split(" ").sort()).toEqual(ids);
  const id = await game.getAttribute("data-beginner-current-id");
  const row = englishManifest.rows.find(r => r.id === id)!;
  expect(row).toBeDefined();
  await game.getByRole("button",{name:"Hear the clue"}).click();
  for(const key of row.incorrectKeys){
   const button=game.getByRole("button",{name:key,exact:true});
   await button.click();
   await expect(button).toBeDisabled();
  }
  await expect(game.locator('[aria-label*="wrong out of 2"]')).toHaveCount(0);
  for (const letter of row.word.slice(1)) await game.getByRole("button",{name:letter,exact:true}).click();
  const result = page.getByRole("dialog",{name:/GREAT JOB!/});
  await expect(result.getByText(row.word,{exact:true})).toBeVisible();
  await result.getByRole("button",{name:"New word",exact:true}).click();
  await expect(game).not.toHaveAttribute("data-beginner-current-id",id!);
  await expect(game.locator('[aria-label*="wrong out of 2"]')).toHaveCount(0);
 });
}

for(const route of ["/","/dela/spraklekar"]){
 test("English beginner Medium exact bank, wells, keys and level switch "+route,async({page})=>{
  await page.goto(route+"?lang=en");
  if(route==="/") await page.locator('[data-start-game="sound"]').click();
  await page.getByRole("button",{name:"Game settings",exact:true}).click();
  await page.locator("[data-game-settings-overlay]").getByRole("button",{name:"Choose your practice",exact:true}).click();
  await page.getByRole("dialog").locator('[data-practice-mode="beginner"]').click();
  const game=page.locator("[data-beginner-play]");
  await expect(game).toBeVisible();
  expect((await game.getAttribute("data-beginner-task-ids"))?.split(" ").sort()).toEqual(allEnglishIds);
  await expect(game.locator(".word-letter-well--filled")).toHaveCount(1);
  const easyId=await game.getAttribute("data-beginner-current-id");
  await game.getByRole("button",{name:"Medium",exact:true}).click();
  await expect(game).toHaveAttribute("data-beginner-level","medium");
  expect((await game.getAttribute("data-beginner-level-ids"))?.split(" ").sort()).toEqual(englishMediumManifest.rows.map(r=>r.id).sort());
  await expect(game.locator(".word-letter-well--empty")).toHaveCount(3);
  await expect(game.getByRole("button",{name:"Hard",exact:true})).toHaveCount(0);
  const id=await game.getAttribute("data-beginner-current-id");
  const row=englishMediumManifest.rows.find(r=>r.id===id)!;
  expect(row).toBeDefined();
  const keys=game.locator("[data-game-keyboard] button[aria-label]");
  const visible=(await keys.evaluateAll(elements=>elements.map(e=>e.getAttribute("aria-label")||""))).filter(key=>/^[A-Z]$/.test(key)).sort();
  expect(visible).toEqual([...row.word,...row.incorrectKeys].sort());
  await game.getByRole("button",{name:"Hear the clue"}).click();
  const wrongButton = game.getByRole("button",{name:row.incorrectKeys[0],exact:true});
  await wrongButton.click();
  await expect(wrongButton).toBeDisabled();
  await expect(game.locator('[aria-label*="wrong out of 2"]')).toHaveCount(0);
  for(const letter of row.word)await game.getByRole("button",{name:letter,exact:true}).click();
  const result=page.getByRole("dialog",{name:/GREAT JOB!/});
  await expect(result.getByText(row.word,{exact:true})).toBeVisible();
  await result.getByRole("button",{name:"Listen",exact:true}).click();
  await result.getByRole("button",{name:"New word",exact:true}).click();
  await expect(game).not.toHaveAttribute("data-beginner-current-id",id!);
  await expect(game.locator(".word-letter-well--empty")).toHaveCount(3);
  await game.getByRole("button",{name:"Easy",exact:true}).click();
  await expect(game).toHaveAttribute("data-beginner-level","easy");
  await expect(game).not.toHaveAttribute("data-beginner-current-id",easyId!);
  await expect(game.locator(".word-letter-well--filled")).toHaveCount(1);
 });
}

/* Missing-voice regression: the real speech helper must keep the local
 * feedback without a global toast blocking ordinary keyboard interaction. */
for (const route of ["/", "/dela/spraklekar"]) {
 test("English beginner stays playable without an installed voice "+route, async ({page}) => {
  await page.addInitScript(() => {
    const synth = window.speechSynthesis;
    if (!synth) throw new Error("SpeechSynthesis unavailable in regression browser");
    Object.defineProperty(synth, "getVoices", { configurable: true, value: () => [] });
  });
  await page.goto(route+"?lang=en");
  if (route === "/") await page.locator('[data-start-game="sound"]').click();
  await page.getByRole("button",{name:"Game settings",exact:true}).click();
  await page.locator("[data-game-settings-overlay] button.category-picker-trigger").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio",{name:"Blomkampen for beginners"}).click();
  await dialog.locator(".category-picker-apply").click();
  const game = page.locator("[data-beginner-play]");
  await expect(game).toBeVisible();
  const id = await game.getAttribute("data-beginner-current-id");
  const row = englishManifest.rows.find(r => r.id === id)!;
  expect(row).toBeDefined();
  await game.getByRole("button",{name:"Hear the clue"}).click();
  await expect(game.getByRole("alert")).toHaveText("The clue could not be read aloud. Read the text and try again.");
  await expect(page.getByText("No voice for this language is available. Try another browser or install a text-to-speech voice for the language.",{exact:true})).toHaveCount(0);
  for (const key of row.incorrectKeys) {
    const button = game.getByRole("button",{name:key,exact:true});
    await button.click();
    await expect(button).toBeDisabled();
  }
  await expect(game.locator('[aria-label*="wrong out of 2"]')).toHaveCount(0);
  for (const letter of row.word.slice(1)) await game.getByRole("button",{name:letter,exact:true}).click();
  const result = page.getByRole("dialog",{name:/GREAT JOB!/});
  await expect(result.getByText(row.word,{exact:true})).toBeVisible();
  await result.getByRole("button",{name:"New word",exact:true}).click();
  await expect(game).not.toHaveAttribute("data-beginner-current-id",id!);
 });
}
