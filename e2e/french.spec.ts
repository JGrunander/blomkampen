import {test,expect} from '@playwright/test';
test.beforeEach(async({page})=>{await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));});
for(const viewport of [{width:390,height:844},{width:768,height:1024},{width:1180,height:820}])test('French accents and long words fit '+viewport.width,async({page})=>{
 await page.setViewportSize(viewport);
 await page.goto('/?lang=fr&entry=core.elephant.fr');
 await expect(page.getByRole('heading',{name:'DUEL FLORAL',exact:true})).toBeVisible();
 await expect(page.locator('html')).toHaveAttribute('lang','fr');
 for(const c of ['É','L','P','H','A','N','T'])await page.getByRole('button',{name:c,exact:true}).click();
 const result=page.getByRole('dialog',{name:/BRAVO/});
 await expect(result.getByText('ÉLÉPHANT',{exact:true})).toBeVisible();
 await expect(result.getByRole('button',{name:'Nouveau mot',exact:true})).toBeVisible();
 await page.goto('/?lang=fr&entry=extension.fr.sv.0311&support=sv');
 await expect(page.locator('.game-hint-card p')).toContainText('Mormors mamma.');
 expect(await page.locator('body').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await page.waitForTimeout(4000);
 await page.screenshot({path:'test-results/french-'+viewport.width+'.png',fullPage:true});
});
test('French apostrophe and ligature can be solved and Swedish clues preserve the round',async({page})=>{
 await page.goto('/?lang=fr&entry=extension.fr.sv.0331');
 for(const c of new Set("FEU D'ARTIFICE"))if(c!=="'"&&c!==' ')await page.getByRole('button',{name:c,exact:true}).click();
 const result=page.getByRole('dialog',{name:/BRAVO/});
 await expect(result.getByText('FEU D\'ARTIFICE',{exact:true})).toBeVisible();
 await expect(result.getByRole('button',{name:'Nouveau mot',exact:true})).toBeVisible();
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
 await page.getByRole('dialog').getByRole('button',{name:'English',exact:true}).click();
 await expect(page.getByText('En fryst, söt efterrätt som ofta serveras i strut eller bägare.')).toBeVisible();
 await page.getByRole('textbox').fill('ICE CREAM');
 await page.getByRole('button',{name:'Kontrollera svar',exact:true}).click();
 await expect(page.getByRole('status').filter({hasText:'Rätt!'})).toBeVisible();
});
