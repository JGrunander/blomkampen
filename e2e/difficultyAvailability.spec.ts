import {test,expect} from '@playwright/test';
import {chooseCategory,openDifficulty,startChosenTraining} from './helpers/game';
test('easy-only categories make hard words unavailable until another category is chosen',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
 await page.goto('/?lang=sv&entry=legacy.sv.0000');
 const hard=()=>page.getByRole('dialog').getByRole('button',{name:/Svår$|Svåra/}).first();
 await openDifficulty(page);await expect(hard()).toBeEnabled();await hard().click();await page.keyboard.press('Escape');
 const choose=async(group:string,choice:string)=>{
  await chooseCategory(page,'Välj en eller flera kategorier',group,choice);
  await startChosenTraining(page);
 };
 await choose('Barn 0–3 år','Babblarna');
 await openDifficulty(page);await expect(hard()).toBeDisabled();
 await page.setViewportSize({width:390,height:844});
 await page.screenshot({path:'test-results/easy-only-mobile.png',fullPage:true});
 await page.keyboard.press('Escape');
 await page.setViewportSize({width:1180,height:820});
 // Adding a category with every level makes the hard words selectable again.
 await choose('Teman','Djur');
 await openDifficulty(page);await expect(hard()).toBeEnabled();
});
