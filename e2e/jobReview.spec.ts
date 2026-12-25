import {test,expect,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {shownClue} from './helpers/game';
const bank=JSON.parse(readFileSync('src/content/published.json','utf8'));
const pairs=[['sv','bus-driver'],['en','firefighter'],['sr','farmer'],['de','firefighter'],['es','farmer'],['fr','bus-driver'],['zh-Hans','journalist'],['ja','journalist'],['ko','journalist']];
async function guess(page:Page,c:string){
 const keyboard=page.getByTestId('character-input'),nav=keyboard.getByTestId('character-pages');
 if(await nav.count()){
  const previous=nav.getByRole('button').first(),next=nav.getByRole('button').last();
  while(await previous.isEnabled())await previous.click();
  while(!await keyboard.getByRole('button',{name:c,exact:true}).count()&&await next.isEnabled())await next.click();
 }
 await page.getByRole('button',{name:c,exact:true}).click();
}
for(const [language,key] of pairs)test('reviewed job has Swedish support clues and a solvable native answer: '+language,async({page})=>{
 const entry=bank.entries.find((e:any)=>e.language===language&&e.conceptId==='subject.job.'+key);
 const support=bank.entries.find((e:any)=>e.language==='sv'&&e.conceptId===entry.conceptId);
 await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
 await page.goto('/?lang='+language+'&entry='+encodeURIComponent(entry.entryId)+'&support=sv');
 await expect(page.locator('html')).toHaveAttribute('lang',language);
 await expect(page.getByText(shownClue(support.hint),{exact:true})).toBeVisible();
 const answer=entry.acceptedAnswers[0];
 for(const c of new Set<string>(answer))if(/\p{L}/u.test(c))await guess(page,c);
 await expect(page.getByRole('heading',{level:2})).toBeVisible();
 await expect(page.getByRole('paragraph').filter({hasText:new RegExp('^'+answer+'$')})).toBeVisible();
});
