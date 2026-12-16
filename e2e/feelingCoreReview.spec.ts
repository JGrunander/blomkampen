import {test,expect,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
const bank=JSON.parse(readFileSync('src/content/published.json','utf8'));
const pairs=[['sv','tired'],['en','happy'],['sr','angry'],['de','happy'],['es','hungry'],['fr','thirsty'],['zh-Hans','brave'],['ja','angry'],['ko','thirsty']];
async function guess(page:Page,c:string){
 const keyboard=page.getByTestId('character-input'),nav=keyboard.getByTestId('character-pages');
 if(await nav.count()){
  const previous=nav.getByRole('button').first(),next=nav.getByRole('button').last();
  while(await previous.isEnabled())await previous.click();
  while(!await keyboard.getByRole('button',{name:c,exact:true}).count()&&await next.isEnabled())await next.click();
 }
 await page.getByRole('button',{name:c,exact:true}).click();
}
for(const [language,key] of pairs)test('reviewed feeling is solvable with a Swedish support clue: '+language,async({page})=>{
 const entry=bank.entries.find((e:any)=>e.language===language&&e.conceptId==='shared.feeling.'+key);
 const support=bank.entries.find((e:any)=>e.language==='sv'&&e.conceptId===entry.conceptId);
 await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
 await page.goto('/?lang='+language+'&entry='+encodeURIComponent(entry.entryId)+'&support=sv');
 await expect(page.locator('html')).toHaveAttribute('lang',language);
 await expect(page.getByText(support.hint,{exact:true})).toBeVisible();
 await page.locator('button:visible:has(svg.lucide-sparkles)').first().click();
 await page.locator('[role=dialog] button:has(svg.lucide-brain)').click();
 await page.keyboard.press('Escape');
 await expect(page.getByText(support.vagueHint,{exact:true})).toBeVisible();
 const answer=entry.acceptedAnswers[0];
 for(const c of new Set<string>(answer))if(/\p{L}/u.test(c))await guess(page,c);
 await expect(page.getByRole('heading',{level:2})).toBeVisible();
 await expect(page.getByRole('paragraph').filter({hasText:new RegExp('^'+answer+'$')})).toBeVisible();
});
