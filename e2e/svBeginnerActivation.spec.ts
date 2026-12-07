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
   await game.getByRole("button",{name:row.incorrectKeys[0],exact:true}).click();
   await expect(game.locator('[aria-label="1 fel av två möjliga"]')).toBeVisible();
   for(const letter of row.word.slice(level==="easy"?1:0)) await game.getByRole("button",{name:letter,exact:true}).click();
   const result=page.getByRole("dialog",{name:/BRA JOBBAT!/});
   await expect(result.getByText(row.word,{exact:true})).toBeVisible();
   await result.getByRole("button",{name:"Nästa"}).click();
   await expect(game).not.toHaveAttribute("data-beginner-current-id",id!);
   await expect(game.locator('[aria-label="0 fel av två möjliga"]')).toBeVisible();
  }
 });
}
test('settings show the active game and the exercise opened by the beginner shortcut', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/?lang=sv');
  await page.locator('[data-start-game="word"]').click();
  const settings = page.getByRole('button', {name: 'Spelinställningar'});
  const overlay = page.locator('[data-game-settings-overlay]');

  await settings.click();
  await expect(overlay.getByRole('heading', {name: 'Blomkampen', exact: true})).toBeVisible();
  await overlay.getByRole('button', {name: 'Alla ord', exact: true}).click();
  const categories = page.getByRole('dialog');
  await categories.getByRole('radio', {name: 'Blomkampen för nybörjare'}).click();
  await categories.locator('.category-picker-apply').click();

  await expect(page.locator('[data-beginner-play]')).toBeVisible();
  await settings.click();
  await expect(overlay.getByRole('button', {name: 'Språklekar', exact: true})).toBeVisible();
  await expect(overlay.getByText('Blomkampen nybörjare', {exact: true})).toBeVisible();
  await expect(overlay.getByText('Blomkampen för nybörjare', {exact: true})).toHaveCount(0);
});
