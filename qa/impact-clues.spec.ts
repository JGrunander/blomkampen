import {test,expect} from '@playwright/test';
import {formatHintText} from '../src/content/hintOrthography';
import type {ContentLanguage} from '../src/content/validation';
type Entry = {id:string;language:ContentLanguage;answer:string;before:{hint:string;vagueHint:string};after:{hint:string;vagueHint:string}};
const plan=JSON.parse(process.env.QA_IMPACT_PLAN||'null');
const side=process.env.QA_IMPACT_SIDE as 'before'|'after';
if(plan?.scope!=='native-clues'||!Array.isArray(plan.entries)||!plan.entries.length||!['before','after'].includes(side))
  throw new Error('Missing exact impact manifest or comparison side');
for(const item of plan.entries as Entry[]) {
  test('native direct and vague clues and solvable answer: '+item.id, async({page})=>{
    const sv=item.language==='sv', expected=item[side];
    // The menus follow the visitor's country, and the runner is abroad.
    await page.addInitScript(language=>{localStorage.setItem('blomkampen.audioIntroSeen','1');localStorage.setItem('blomkampen.menuLanguage',language);},item.language);
    await page.goto('/?lang='+item.language+'&entry='+encodeURIComponent(item.id));
    const direct=formatHintText(expected.hint,item.language);
    const vague=formatHintText(expected.vagueHint,item.language);
    const escape=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const leaks=new RegExp('(?:^|[^\\p{L}\\p{N}])'+escape(item.answer)+'(?=$|[^\\p{L}\\p{N}])','iu');
    expect(direct).not.toMatch(leaks);
    expect(vague).not.toMatch(leaks);
    const clue=page.locator('.hint-clue-text');
    await expect(clue).toHaveText(direct);
    const settings=page.getByRole('button',{name:sv?'Spelinställningar':'Game settings',exact:true});
    await settings.click();
    await page.getByRole('button',{name:sv?/Ändra svårighetsgrad/:/Change difficulty/}).click();
    await page.getByRole('dialog').getByRole('button',{name:sv?'Vaga':'Vague',exact:true}).click();
    await page.keyboard.press('Escape');
    await expect(clue).toHaveText(vague);
    if(await settings.getAttribute('aria-expanded')==='true')await settings.click();
    for(const letter of new Set(item.answer))await page.getByRole('button',{name:letter,exact:true}).click();
    const result=page.getByRole('dialog');
    await expect(result.getByRole('heading',{name:sv?/BRA JOBBAT!/:/GREAT JOB!/})).toBeVisible();
    await expect(result.getByText(item.answer,{exact:true})).toBeVisible();
    await expect(result.getByRole('button',{name:sv?'Nästa':'New word',exact:true})).toBeEnabled();
  });
}
