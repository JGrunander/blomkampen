import {test,expect} from '@playwright/test';
test('hand alphabet can be opened from the pupil category menu',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
 await page.goto('/?lang=sv');
 await page.getByRole('button',{name:/Ordklass eller kategori/}).click();
 await page.getByRole('button',{name:'🤟 Teckenspråk',exact:true}).click();
 await expect(page.getByRole('button',{name:/Vanliga tecken/})).toBeDisabled();
 await page.getByRole('button',{name:'🔤 Alfabet',exact:true}).click();
 await expect(page.getByTestId('hand-alphabet-letter')).toBeVisible();
 await page.getByRole('button',{name:'⌨️ Tangentbord',exact:true}).click();
 const letter=await page.getByTestId('hand-alphabet-letter').getAttribute('data-letter');
 await page.getByRole('button',{name:letter!,exact:true}).click();
 await expect(page.getByRole('button',{name:/Spela igen/})).toBeVisible();
});
