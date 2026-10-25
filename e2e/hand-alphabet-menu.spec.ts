import {test,expect} from '@playwright/test';
test('hand alphabet can be opened from the pupil category menu',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
 await page.goto('/?lang=sv');
 await page.getByRole('button',{name:/Ordklass eller kategori/}).click();
 await page.getByRole('button',{name:'🤟 Teckenspråk',exact:true}).click();
 await expect(page.getByRole('button',{name:/Vanliga tecken/})).toBeEnabled();
 await page.getByRole('button',{name:'🔤 Alfabet',exact:true}).click();
 await expect(page.getByTestId('hand-alphabet-letter')).toBeVisible();
 await page.getByRole('button',{name:'⌨️ Tangentbord',exact:true}).click();
 const letter=await page.getByTestId('hand-alphabet-letter').getAttribute('data-letter');
 await page.getByRole('button',{name:letter!,exact:true}).click();
 await expect(page.getByRole('button',{name:/Spela igen/})).toBeVisible();
});
for(const [i,word] of ['HEJ','HEJDÅ','TACK','SNÄLL','FÖRLÅT','JA'].entries())test('restored word sign '+word,async({page})=>{
 await page.goto('/?lang=sv&entry=legacy.sv.'+String(616+i).padStart(4,'0'));
 const picture=page.getByTestId('word-sign-image');await expect(picture).toBeVisible();
 expect(await picture.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true);
 await page.getByRole('button',{name:'Förstora teckenbild'}).click();await expect(page.getByRole('dialog').getByRole('img',{name:'Svenskt ordtecken i förstoring'})).toBeVisible();
});
