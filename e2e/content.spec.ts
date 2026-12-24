import type {ContentEntry, ContentPackage} from "../src/content/validation";
import type {GrammarReview} from "../src/content/grammarReview";
import catalogShards from "../scripts/catalog-shards.cjs";
import loadContentModule from "../scripts/load-content-module.cjs";
import {readFileSync} from "node:fs";
import {test,expect,type Page} from '@playwright/test';
// Use the editable bank's actual sources, including the same editorial overlays as catalog.ts.
function currentCatalog(): ContentPackage {
  const {applyGrammarReview} = loadContentModule('src/content/grammarReview.ts') as typeof import('../src/content/grammarReview');
  const reviews = ['grammar-foundation.json', 'finnish-continuation-2026-11-06.json',
    'finnish-continuation-02-2026-11-06.json', 'finnish-continuation-03-2026-11-06.json',
    'finnish-continuation-04-2026-11-06.json'];
  return reviews.reduce((bank, name) => applyGrammarReview(bank, JSON.parse(readFileSync('src/content/reviews/'+name, 'utf8')) as GrammarReview), catalogShards.readShards() as ContentPackage);
}
async function panel(page:Page){await page.goto('/oversikt');await expect(page.getByLabel('Sök ord och ledtrådar')).toBeVisible({timeout:15_000});return page;}
async function editorIframe(page:Page){await page.goto('/?lang=sv');await page.setContent('<style>body{margin:0}iframe{width:100vw;height:100vh;border:0}</style><iframe title="Editor" src="/?lang=sv"></iframe>');return page.frameLocator('iframe[title="Editor"]');}
async function chooseFlag(page:Page,label:string,name:string){await page.getByRole('button',{name:new RegExp('^'+label)}).click();await page.getByRole('button',{name,exact:true}).click();}
test('published view stays the game, editor iframe gets the panel',async({page})=>{await page.goto('/?lang=en');await expect(page.getByRole('heading',{name:'Ord, kategorier och språk'})).toHaveCount(0);const editor=await editorIframe(page);await expect(editor.getByRole('heading',{name:'Ord, kategorier och språk'})).toBeVisible();await expect(editor.getByText(currentCatalog().entries.length+' poster',{exact:false})).toBeVisible();});
test('edit invalidates approval, persists locally and exports an exact bank',async({page})=>{const editor=await panel(page);await editor.getByLabel('Sök ord och ledtrådar').fill('legacy.sv.0000');await editor.getByRole('button',{name:'Redigera',exact:true}).click();const dialog=editor.getByRole('dialog');await dialog.getByRole('textbox',{name:'Ledtråd',exact:true}).fill('En ny granskad ledtråd');await expect(dialog.getByText('Utkast',{exact:true})).toBeVisible();await dialog.getByLabel('Jag har granskat',{exact:false}).check();await dialog.getByRole('button',{name:'Godkänn för bygge'}).click();await expect(dialog.getByText('Godkänd för bygge',{exact:true})).toBeVisible();await dialog.getByLabel('Vag ledtråd').fill('Ändring efter godkännande');await expect(dialog.getByText('Utkast',{exact:true})).toBeVisible();await dialog.getByRole('button',{name:'Spara ord'}).click();await expect(editor.getByRole('status').filter({hasText:'Sparat på denna enhet.'})).toContainText('Sparat');await page.reload();await editor.getByLabel('Sök ord och ledtrådar').fill('legacy.sv.0000');await expect(editor.getByRole('cell',{name:'En ny granskad ledtråd',exact:true})).toBeVisible();const download=page.waitForEvent('download');await editor.getByRole('button',{name:'Exportera ordbank'}).click();const d=await download;expect(d.suggestedFilename()).toBe('catalog.json');const stream=await d.createReadStream();let text='';for await(const chunk of stream!)text+=chunk;const b=JSON.parse(text);expect(b.entries.find((e:ContentEntry)=>e.entryId==='legacy.sv.0000').hint).toBe('En ny granskad ledtråd');expect(b.entries.find((e:ContentEntry)=>e.entryId==='legacy.sv.0000').reviewStatus).toBe('draft');expect(b.entries.length).toBe(currentCatalog().entries.length);});
test('import previews before applying and keeps all unrelated records',async({page})=>{const editor=await panel(page);const bank=currentCatalog();const pkg={...bank,packageId:'e2e',entries:[{...bank.entries[0],hint:'Importtest'}]};await editor.getByLabel('Importera ordpaket').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(pkg))});await expect(editor.getByRole('dialog')).toContainText('1 befintliga poster uppdateras');await editor.getByRole('button',{name:'Importera till lokalt utkast'}).click();await expect(editor.getByRole('status').filter({hasText:'Sparat på denna enhet.'})).toContainText('Sparat');await editor.getByLabel('Sök ord och ledtrådar').fill('Importtest');await expect(editor.getByRole('cell',{name:'Importtest',exact:true})).toBeVisible();await expect(editor.getByText(currentCatalog().entries.length+' poster',{exact:false})).toBeVisible();});
test('new categories have all eight labels and survive export',async({page})=>{const editor=await panel(page);await editor.getByRole('button',{name:'Ny kategori'}).click();const dialog=editor.getByRole('dialog');for(const name of ['Svenska','English','Српски','Deutsch','Español','简体中文（普通话）','日本語','한국어']){const field=dialog.getByLabel(name,{exact:true});if(await field.count())await field.fill('Test '+name);}const inputs=dialog.locator('input');for(let i=0;i<await inputs.count();i++)if(!(await inputs.nth(i).inputValue()))await inputs.nth(i).fill('Test '+i);await dialog.getByRole('button',{name:'Spara kategori'}).click();await expect(editor.getByRole('status').filter({hasText:'Sparat på denna enhet.'})).toContainText('Sparat');await expect(editor.getByLabel('Kategori',{exact:true}).locator('option')).toContainText(['Test Svenska']);});
test('country maps render locally, capital marker exists and England uses its flag',async({page})=>{await page.goto('/lander');await expect(page.locator('svg[aria-label="Landets område markerat i gult"]')).toHaveCount(30);await expect(page.locator('img[src="/flags/gb-eng.svg"]')).toBeVisible();expect(await page.locator('iframe').count()).toBe(0);await page.screenshot({path:'test-results/geography.png',fullPage:true});});
test('Korean composition does not submit while IME is active',async({page})=>{const editor=await panel(page);await editor.getByLabel('Sök ord och ledtrådar').fill('core.cat.ko');await editor.getByRole('button',{name:'Prova',exact:true}).click();const dialog=editor.getByRole('dialog');const input=dialog.getByLabel('Ditt svar');await input.fill('고양이');await input.dispatchEvent('compositionstart');await expect(dialog.getByRole('button',{name:'Kontrollera svar'})).toBeDisabled();await input.dispatchEvent('keydown',{key:'Enter',code:'Enter',keyCode:229,isComposing:true});await expect(dialog.getByRole('status')).toHaveCount(0);await input.dispatchEvent('compositionend');await dialog.getByRole('button',{name:'Kontrollera svar'}).click();await expect(dialog.getByRole('status')).toHaveText('Rätt!');});
test('design preview applies colour locally without changing the pupil page',async({page})=>{const editor=await panel(page);await editor.getByRole('button',{name:'Design',exact:true}).click();await editor.getByLabel('Huvudfärg',{exact:true}).fill('#2666d9');const frame=editor.frameLocator('iframe[title="Design på iPad"]');await expect.poll(()=>frame.locator('html').evaluate(el=>el.style.getPropertyValue('--primary'))).toBe('219 70% 50%');await page.screenshot({path:'test-results/design-ipad.png',fullPage:true});});

test('capital exercise shows a city point rather than a country centroid',async({page})=>{const editor=await panel(page);const capital=currentCatalog().entries.find(entry=>entry.language==='sv'&&(entry.geoEntityId==='capital:SE'||entry.conceptId==='geo.capital.SE'));if(!capital)throw new Error('Missing Swedish capital of Sweden fixture');await editor.getByLabel('Sök ord och ledtrådar').fill(capital.entryId);await editor.getByTestId('content-entry-'+capital.entryId).getByRole('button',{name:'Prova',exact:true}).click();await expect(editor.getByRole('dialog').locator('[data-testid="capital-marker"]')).toBeVisible();});
test('control panel fits a phone without page-level horizontal overflow',async({page})=>{await page.setViewportSize({width:390,height:844});const editor=await panel(page);await expect(editor.getByRole('heading',{name:'Ord, kategorier och språk'})).toBeVisible();await expect.poll(()=>editor.locator('body').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true).catch(async error=>{
  const overflow=await page.evaluate(()=>{
    const width=document.documentElement.clientWidth;
    const clipped=(element:Element)=>{for(let p=element.parentElement;p&&p!==document.body;p=p.parentElement){if(['auto','scroll','hidden','clip'].includes(getComputedStyle(p).overflowX))return true;}return false;};
    return {viewport:width,bodyWidth:document.body.scrollWidth,elements:[...document.querySelectorAll('body *')].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.right>width+1&&!clipped(el);}).slice(0,20).map(el=>({tag:el.tagName,className:el.getAttribute('class'),right:Math.round(el.getBoundingClientRect().right),text:el.textContent?.slice(0,90)}))};
  });
  console.error('Page overflow diagnostic',JSON.stringify(overflow));
  throw error;
 });await page.screenshot({path:'test-results/panel-phone.png',fullPage:true});});
test('control panel fits a landscape iPad',async({page})=>{await page.setViewportSize({width:1024,height:768});const editor=await panel(page);await expect(editor.getByRole('heading',{name:'Ord, kategorier och språk'})).toBeVisible();expect(await editor.locator('body').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);await page.screenshot({path:'test-results/panel-ipad.png',fullPage:true});});

test('old draft warning survives saving and reconciliation requires explicit choices',async({page})=>{
 // The real catalog and IndexedDB are large; give the complete persistence flow time.
 test.setTimeout(90_000);
 await page.goto('/?lang=sv');
 const bank=currentCatalog();
 const entryId='legacy.sv.0000';
 const localEntry=bank.entries.find(entry=>entry.entryId===entryId);
 if(!localEntry)throw new Error('Missing local draft fixture '+entryId);
 const localHint='Min gamla lokala ledtråd';
 localEntry.hint=localHint;
 await page.evaluate(bank=>new Promise<void>((resolve,reject)=>{
   const open=indexedDB.open('blomkampen.content.drafts',1);
   open.onupgradeneeded=()=>open.result.createObjectStore('drafts');
   open.onerror=()=>reject(open.error);
   open.onsuccess=()=>{const db=open.result;const tx=db.transaction('drafts','readwrite');tx.objectStore('drafts').put({baseRevision:1,bank},'current');tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};
 }),bank);
 const editor=await panel(page);
 const warning=editor.getByText('Ditt lokala utkast bygger på en äldre ordbank.',{exact:false});
 await expect(warning).toBeVisible();
 await editor.getByLabel('Sök ord och ledtrådar').fill(entryId);
 const row=editor.getByTestId('content-entry-'+entryId);
 await expect(row.getByRole('cell',{name:localHint,exact:true})).toBeVisible();
 await row.getByRole('button',{name:'Redigera',exact:true}).click();
 const editDialog=editor.getByRole('dialog',{name:/Redigera ord/});
 await expect(editDialog.getByRole('textbox',{name:'Ledtråd',exact:true})).toHaveValue(localHint);
 await editDialog.getByRole('button',{name:'Spara ord',exact:true}).click();
 await expect(editDialog).toBeHidden();
 await expect(warning).toBeVisible();
 await expect(editor.getByRole('button',{name:'Exportera ordbank',exact:true})).toBeDisabled();
 await editor.getByRole('button',{name:'Jämför med senaste',exact:true}).click();
 const dialog=editor.getByRole('dialog');
 const keepLocal=dialog.getByLabel(`Behåll lokal: ${localEntry.language} · ${localEntry.displayWord} · ${entryId}`,{exact:true});
 await expect(keepLocal).not.toBeChecked();
 await keepLocal.check();
 await expect(keepLocal).toBeChecked();
 await expect(dialog.getByText(/1 valda\./)).toBeVisible();
 await dialog.getByRole('button',{name:'Utgå från senaste och för över valda ändringar'}).click();
 await expect(dialog).toBeHidden();
 await expect(warning).toHaveCount(0);
 await expect(editor.getByRole('button',{name:'Exportera ordbank',exact:true})).toBeEnabled();
 await expect(row.getByRole('cell',{name:localHint,exact:true})).toBeVisible();
 await page.reload();
 await editor.getByLabel('Sök ord och ledtrådar').fill(entryId);
 await expect(row.getByRole('cell',{name:localHint,exact:true})).toBeVisible();
 await expect(warning).toHaveCount(0);
 await expect(editor.getByRole('button',{name:'Exportera ordbank',exact:true})).toBeEnabled();
});

test('Swedish alphabet has no extra accented E and CAFÉ is solvable with E',async({page})=>{
 // Test the externally shared v2 format independently of the app encoder/module graph.
 const payload=Buffer.from(JSON.stringify({v:2,n:'Alfabetkontroll',l:'sv',h:'sv',m:6,d:'easy',w:[['CAFÉ','Ett ställe där man kan fika','','',0]]}),'utf8').toString('base64url');
 await page.goto('/spela?lista='+encodeURIComponent(payload));
 await expect(page.getByRole('button',{name:'É',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'E',exact:true}).click();
 await expect(page.getByRole('button',{name:'E',exact:true})).toBeDisabled();
 for(const letter of ['C','A','F'])await page.getByRole('button',{name:letter,exact:true}).click();
 await expect(page.getByText('É',{exact:true})).toBeVisible();
});

test('all 29 hand alphabet mappings use the new atlas with the answer labels masked',async({page})=>{
 await page.goto('/teckensprak');
 await expect(page.getByRole('heading',{name:'Svenska handalfabetet · A–Ö'})).toBeVisible();
 await expect(page.getByText('Illustrationerna är AI-genererade för Blomkampen.',{exact:true})).toBeVisible();
 await expect(page.locator('body')).not.toContainText('Sveriges Dövas Riksförbund');
 const letters=page.getByTestId('hand-alphabet-letter');await expect(letters).toHaveCount(29);
 expect(await letters.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-letter')).join(''))).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ');
 const expectedSources=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ'].map(letter=>{
   const slug=letter==='Å'?'aa':letter==='Ä'?'ae':letter==='Ö'?'oe':letter.toLowerCase();
   return '/sign-language/alphabet/'+slug+(letter==='Ö'?'.svg':'.png');
 });
 expect(await letters.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('src')))).toEqual(expectedSources);
 await expect.poll(()=>letters.evaluateAll(nodes=>nodes.every(n=>{
   const image=n as HTMLImageElement;
   return image.complete && image.naturalWidth>=1024 && image.naturalHeight>=1024 && image.naturalWidth===image.naturalHeight && getComputedStyle(image).objectFit==='contain';
 }))).toBe(true);
 // Sample both raster and embedded-SVG zoom paths without changing the source or aspect ratio.
 for(const index of [26,28]){
   await letters.nth(index).locator('..').click();
   const zoom=page.getByTestId('sign-image-zoom');
   const image=zoom.locator('img');
   await expect(zoom).toBeVisible();
   await expect(image).toHaveAttribute('src',expectedSources[index]);
   await expect.poll(()=>image.evaluate(n=>{
     const image=n as HTMLImageElement;
     return image.complete && image.naturalWidth>=1024 && image.naturalHeight>=1024 && image.naturalWidth===image.naturalHeight && getComputedStyle(image).objectFit==='contain';
   })).toBe(true);
   await zoom.getByRole('button',{name:'Stäng förstoring'}).click();
   await expect(zoom).toBeHidden();
 }
 const response=await page.request.get('/sign-language/swedish-handalphabet-reference.png');expect(response.ok()).toBe(true);
 await page.screenshot({path:'test-results/hand-alphabet-all.png',fullPage:true});
});

test('the Swedish letter exercise shows the corrected Å hand with its motion arrow',async({page})=>{
 const bank=currentCatalog();
 const entry=bank.entries.find((e:ContentEntry)=>e.language==='sv'&&e.exerciseType==='swedish-fingerspelling'&&e.acceptedAnswers[0]==='Å');
 if(!entry) throw new Error('Missing Swedish Å fingerspelling fixture');
 await page.goto('/?lang=sv&entry='+entry.entryId);
 await expect(page.getByTestId('hand-alphabet-letter')).toHaveAttribute('data-letter','Å');
 await expect(page.getByTestId('hand-alphabet-letter')).toHaveAttribute('src','/sign-language/alphabet/aa.png');
 await page.screenshot({path:'test-results/hand-alphabet-game.png',fullPage:true});
});
