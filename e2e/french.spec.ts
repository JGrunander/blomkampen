import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {expectWon,shownClue} from './helpers/game';
const bank=JSON.parse(readFileSync('src/content/published.json','utf8'));
test.beforeEach(async({page})=>{await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));});
for(const viewport of [{width:390,height:844},{width:768,height:1024},{width:1180,height:820}])test('French accents and long words fit '+viewport.width,async({page})=>{
 await page.setViewportSize(viewport);
 await page.goto('/?lang=fr&entry=core.elephant.fr');
 await expect(page.getByRole('heading',{name:'DUEL FLORAL',exact:true})).toBeVisible();
 await expect(page.locator('html')).toHaveAttribute('lang','fr');
 for(const c of ['É','L','P','H','A','N','T'])await page.getByRole('button',{name:c,exact:true}).click();
 await expectWon(page,'ÉLÉPHANT');
 await page.goto('/?lang=fr&entry=extension.fr.sv.0311&support=sv');
 // The French word carries its own Swedish clue, which wins over the clue of the Swedish word (see meaningHint).
 const ownClue=bank.entries.find((e:any)=>e.entryId==='extension.fr.sv.0311').hintTranslations.sv.hint;
 await expect(page.getByText(shownClue(ownClue),{exact:true})).toBeVisible();
 expect(await page.locator('body').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await page.waitForTimeout(4000);
 await page.screenshot({path:'test-results/french-'+viewport.width+'.png',fullPage:true});
});
test('French apostrophe and ligature can be solved and Swedish clues preserve the round',async({page})=>{
 await page.goto('/?lang=fr&entry=extension.fr.sv.0331');
 for(const c of new Set("FEU D'ARTIFICE"))if(c!=="'"&&c!==' ')await page.getByRole('button',{name:c,exact:true}).click();
 await expectWon(page,"FEU D'ARTIFICE");
 await page.goto('/?lang=fr&entry=subject.body.heart.fr');
 await page.getByRole('button',{name:'Œ',exact:true}).click();
 await page.getByRole('button',{name:/^Indice en :/}).click();
 await page.getByRole('dialog').getByRole('button',{name:'Svenska',exact:true}).click();
 await expect(page.getByRole('button',{name:'Œ',exact:true})).toBeDisabled();
 await expect(page.locator('html')).toHaveAttribute('lang','fr');
});
test('whole-word French grammar rejects wrong agreement and accepts the correct form',async({page})=>{
 await page.goto('/ovningar?lang=fr&entry=practice.fr.agreement-orange&support=sv');
 await expect(page.getByText('Un ruban orange, deux robes ___.',{exact:false})).toBeVisible();
 await page.getByRole('textbox',{name:'Ta réponse'}).fill('oranges');
 await page.getByRole('button',{name:'Vérifier la réponse',exact:true}).click();
 await expect(page.getByRole('status')).toHaveText('Réessaie.');
 await page.getByRole('textbox',{name:'Ta réponse'}).fill('orange');
 await page.getByRole('button',{name:'Vérifier la réponse',exact:true}).click();
 await expect(page.getByRole('status')).toHaveText('Correct !');
});
test('whole-word French can switch a legacy concept to English without an unrelated replacement',async({page})=>{
 await page.goto('/ovningar?lang=fr&entry=extension.fr.sv.0089&support=sv');
 await page.getByRole('button',{name:/^Mot en :/}).click();
 await page.getByRole('dialog').getByRole('button',{name:'English (UK)',exact:true}).click();
 await page.getByRole('textbox').fill('ICE CREAM');
 await page.getByRole('button',{name:'Kontrollera svar',exact:true}).click();
 await expect(page.getByRole('status').filter({hasText:'Rätt!'})).toBeVisible();
});
