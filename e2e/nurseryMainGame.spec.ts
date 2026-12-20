import {test,expect} from '@playwright/test';
test.beforeEach(async ({page})=>{
 await page.addInitScript(()=>localStorage.setItem('blomkampen.audioIntroSeen','1'));
});
test('nursery words use the ordinary flower game and show a masked lyric sentence',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/?lang=sv&entry=nursery.lyric.sv-lamm.1.sv');
 await expect(page.getByTestId('nursery-lyric-context')).toBeVisible();
 await expect(page.getByTestId('nursery-missing-line')).toHaveText('har du någon ＿＿＿?');
 await expect(page.getByRole('button',{name:'U',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:/Dra & Släpp/})).toHaveCount(0);
 await expect(page.getByTestId('character-picture-question')).toHaveCount(0);
 await page.screenshot({path:'test-results/nursery-main-mobile.png',fullPage:true});
});
test('Music offers only one ordinary Barnvisor category without the removed birthday category',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('blomkampen.hideSizeText','1'));
 await page.goto('/?lang=sv');
 const wordStart=page.locator('[data-start-game="word"]');
 await expect(wordStart).toBeVisible();
 await wordStart.click();
 await expect(wordStart).toHaveCount(0);
 const settings=page.getByRole('button',{name:'Spelinställningar',exact:true});
 await expect(settings).toBeVisible();
 await settings.click();
 await page.getByRole('button',{name:'Alla ord',exact:true}).click();
 await page.getByRole('radio',{name:/Välj kategorier själv/}).click();
 const music=page.locator('.category-picker-group').filter({has:page.locator('summary',{hasText:'Musik'})});
 await expect(music).toBeVisible();
 await music.locator('summary').click();
 await expect(music.getByRole('button',{name:/Barnvisor/})).toHaveCount(1);
 await expect(music.locator('a[href*="/barnvisor"]')).toHaveCount(0);
 await expect(music.locator('a[href*="/fodelsedag"]')).toHaveCount(0);
 await music.getByRole('button',{name:/Barnvisor/}).click();
 await page.locator('.category-picker-apply').click();
 await expect(page.getByTestId('nursery-lyric-context')).toBeVisible();
 expect(new URL(page.url()).searchParams.get('lang')).toBe('sv');
});
test('obsolete nursery page routes back into main game',async({page})=>{
 await page.goto('/barnvisor?lang=sv');
 expect(new URL(page.url()).pathname).toBe('/');
 await expect(page.getByTestId('nursery-lyric-context')).toHaveCount(0);
});
