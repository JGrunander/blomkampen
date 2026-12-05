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