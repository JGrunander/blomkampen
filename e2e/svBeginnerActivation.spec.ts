import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
// Retain actionability and hit-target diagnostics, without changing application behavior.
test.use({trace:"retain-on-failure"});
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
   const shown = game.locator(".beginner-answer .word-letter-well--filled");
   await expect(shown).toHaveText(level === "easy" ? [row.word[0]] : level === "medium" ? [row.word[2]] : []);
   const keys = game.locator("[data-game-keyboard] button[aria-label]").filter({ hasText: /^[A-ZÅÄÖ]$/u });
   const letters = await keys.allTextContents();
   expect(letters).toHaveLength(5);
   const layout = game.locator("[data-keyboard-layout]");
   await layout.click();
   await expect(layout).toHaveAttribute("data-keyboard-layout", "qwerty");
   expect((await keys.allTextContents()).sort()).toEqual([...letters].sort());
   await layout.click();
   await expect(layout).toHaveAttribute("data-keyboard-layout", "alphabetical");
   const distractors = letters.filter(key => !row.word.includes(key));
   expect(new Set(distractors).size).toBe(2);
   for(const key of distractors){
    const button=game.getByRole("button",{name:key,exact:true});
    await button.click();
    await expect(button).toBeDisabled();
   }
   await expect(game.locator('[aria-label*="fel av två möjliga"]')).toHaveCount(0);
   const given = level === "easy" ? 0 : level === "medium" ? 2 : undefined;
   for(const [index, letter] of [...row.word].entries()) {
    if(index !== given) await game.getByRole("button",{name:letter,exact:true}).click();
   }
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
const allEnglishIds = [...englishManifest.rows, ...englishMediumManifest.rows].map(r=>r.id).sort();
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
  const letters = await game.locator("[data-game-keyboard] button[aria-label]").filter({hasText:/^[A-Z]$/u}).allTextContents();
  expect(letters).toHaveLength(5);
  expect([...row.word].every(letter=>letters.includes(letter))).toBe(true);
  const wrong = letters.filter(letter=>!row.word.includes(letter));
  expect(new Set(wrong).size).toBe(2);
  for(const key of wrong){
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
  test.setTimeout(60000);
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
  // Reproduce ICE on both routes. Each 50-entry active bag consumes 49 draws.
  // For the two random distractor draws after the shuffles, select Q then Z.
  // Strict exact-word/key assertions below detect any change in draw order.
  await page.evaluate(() => {
   let draw = 0;
   Math.random = () => {
    const index = draw++ % 100;
    return index === 98 ? 13.5 / 23 : index === 99 ? 0.999 : 0.157;
   };
  });
  await dialog.locator(".category-picker-apply").click({timeout:10000});
  await expect(game).toBeVisible();
  await expect(game).toHaveAttribute("lang","en");
  await expect(game).toHaveAttribute("data-beginner-level","easy");
  const ids = englishManifest.rows.map(r => r.id).sort();
  expect((await game.getAttribute("data-beginner-task-ids"))?.split(" ").sort()).toEqual(allEnglishIds);
  expect((await game.getAttribute("data-beginner-level-ids"))?.split(" ").sort()).toEqual(ids);
  await expect(game).toHaveAttribute("data-beginner-current-id","beginner.en.easy.ice");
  const id = await game.getAttribute("data-beginner-current-id");
  const row = englishManifest.rows.find(r => r.id === id)!;
  expect(row).toBeDefined();
  await game.getByRole("button",{name:"Hear the clue"}).click();
  const letters = await game.locator("[data-game-keyboard] button[aria-label]").filter({hasText:/^[A-Z]$/u}).allTextContents();
  expect(letters).toHaveLength(5);
  expect([...row.word].every(letter=>letters.includes(letter))).toBe(true);
  const wrong = letters.filter(letter=>!row.word.includes(letter));
  expect(new Set(wrong).size).toBe(2);
  expect([...wrong].sort()).toEqual(["Q","Z"]);
  for(const key of wrong){
   const button=game.getByRole("button",{name:key,exact:true});
   await test.step(`ICE: click wrong key ${key} and verify it becomes disabled`, async () => {
    await button.click({timeout:10000});
    await expect(button).toBeDisabled();
   });
  }
  await expect(game.locator('[aria-label*="wrong out of 2"]')).toHaveCount(0);
  for (const letter of row.word.slice(1)) await test.step(`ICE: click correct key ${letter}`, async () => {
   await game.getByRole("button",{name:letter,exact:true}).click({timeout:10000});
  });
  const result = page.getByRole("dialog",{name:/GREAT JOB!/});
  await expect(result.getByText(row.word,{exact:true})).toBeVisible();
  await result.getByRole("button",{name:"New word",exact:true}).click();
  await expect(game).not.toHaveAttribute("data-beginner-current-id",id!);
  await expect(game.locator('[aria-label*="wrong out of 2"]')).toHaveCount(0);
 });
}

for (const route of ["/", "/dela/spraklekar"]) {
 test("English beginner Medium exact IDs and last prefilled position "+route, async ({page}) => {
  await page.goto(route+"?lang=en");
  if(route==="/") await page.locator('[data-start-game="sound"]').click();
  await page.getByRole("button",{name:"Game settings",exact:true}).click();
  await page.locator("[data-game-settings-overlay]").getByRole("button",{name:"Choose your practice",exact:true}).click();
  await page.getByRole("dialog").locator('[data-practice-mode="beginner"]').click();
  const game=page.locator("[data-beginner-play]");
  await game.getByRole("button",{name:"Medium",exact:true}).click();
  await expect(game).toHaveAttribute("data-beginner-level","medium");
  expect((await game.getAttribute("data-beginner-task-ids"))?.split(" ").sort()).toEqual(allEnglishIds);
  expect((await game.getAttribute("data-beginner-level-ids"))?.split(" ").sort()).toEqual(englishMediumManifest.rows.map(r=>r.id).sort());
  await expect(game.getByRole("button",{name:"Hard",exact:true})).toHaveCount(0);
  const id=await game.getAttribute("data-beginner-current-id");
  const row=englishMediumManifest.rows.find(r=>r.id===id)!;
  await expect(game.locator(".beginner-answer .word-letter-well--filled")).toHaveText([row.word[2]]);
  const keys=game.locator("[data-game-keyboard] button[aria-label]").filter({hasText:/^[A-Z]$/u});
  const letters=await keys.allTextContents();
  expect(letters).toHaveLength(5);
  expect([...row.word].every(letter=>letters.includes(letter))).toBe(true);
  const wrong=letters.filter(letter=>!row.word.includes(letter));
  expect(new Set(wrong).size).toBe(2);
  const layout=game.locator("[data-keyboard-layout]");
  await layout.click();
  await expect(layout).toHaveAttribute("data-keyboard-layout","qwerty");
  expect((await keys.allTextContents()).sort()).toEqual([...letters].sort());
  await layout.click();
  await expect(layout).toHaveAttribute("data-keyboard-layout","alphabetical");
  for(const key of wrong){
   const button=game.getByRole("button",{name:key,exact:true});
   await button.click();
   await expect(button).toBeDisabled();
  }
  await expect(game.locator('[aria-label*="wrong out of 2"]')).toHaveCount(0);
  for(const letter of row.word.slice(0,2)) await game.getByRole("button",{name:letter,exact:true}).click();
  const result=page.getByRole("dialog",{name:/GREAT JOB!/});
  await expect(result.getByText(row.word,{exact:true})).toBeVisible();
  await result.getByRole("button",{name:"Listen",exact:true}).click();
  await result.getByRole("button",{name:"New word",exact:true}).click();
  await expect(game).not.toHaveAttribute("data-beginner-current-id",id!);
 });
}
