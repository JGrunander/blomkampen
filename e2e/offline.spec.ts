import {test,expect} from '@playwright/test';
test('production service worker caches the game, local flags and geography',async({page,context})=>{
 test.skip(process.env.E2E_PRODUCTION!=='1','Requires the production build and its generated service worker.');
 await page.goto('/?lang=en');
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true);await page.reload();await expect(page.locator('body')).toContainText('BLOOMBATTLE');
 await page.getByRole('button',{name:'Word in: English',exact:true}).click();
 const korean=page.locator('img[src="/flags/kr.svg"]');await expect(korean).toBeVisible();
 expect(await korean.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
 await page.keyboard.press('Escape');
 await page.goto('/lander');await expect(page.getByRole('heading',{name:'Länder – Flaggor & Kartor',exact:false})).toBeVisible();
 await expect(page.locator('svg[aria-label="Landets område markerat i gult"]')).toHaveCount(29);
 expect(await page.locator('img[src="/flags/gb-eng.svg"]').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
});
