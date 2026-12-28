import {test,expect} from '@playwright/test';
test('production service worker caches the game, local flags and geography',async({page,context})=>{
 test.skip(process.env.E2E_PRODUCTION!=='1','Requires the production build and its generated service worker.');
 await page.addInitScript(()=>{localStorage.setItem('blomkampen.audioIntroSeen','1');sessionStorage.setItem('blomkampen.startChoice.v1','word');});
 await page.goto('/?lang=en');
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true);await page.reload();await expect(page.locator('body')).toContainText('BLOOMBATTLE');
 await page.getByRole('button',{name:'Word in: English (UK)',exact:true}).click();
 await expect(page.getByRole('dialog').getByRole('button',{name:'한국어',exact:true})).toBeVisible();
 await page.keyboard.press('Escape');
 await page.goto('/lander');await expect(page.getByRole('heading',{name:'Länder – Flaggor & Kartor',exact:false})).toBeVisible();
 await expect(page.locator('svg[aria-label="Landets område markerat i gult"]')).toHaveCount(30);
 expect(await page.locator('img[src="/flags/gb-eng.svg"]').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
});
