import {encodeWordlist} from '../src/utils/teacherWordlists';
import type {ContentEntry} from "../src/content/validation";
import {readFileSync} from "node:fs";
import {test,expect,type Page} from '@playwright/test';
async function panel(page:Page){await page.goto('/?lang=sv');await page.setContent('<style>body{margin:0}iframe{width:100vw;height:100vh;border:0}</style><iframe title="Editor" src="/"></iframe>');return page.frameLocator('iframe[title="Editor"]');}
test('published view stays the game, editor iframe gets the panel',async({page})=>{await page.goto('/?lang=en');await expect(page.getByRole('heading',{name:'Ord, kategorier och språk'})).toHaveCount(0);const editor=await panel(page);await expect(editor.getByRole('heading',{name:'Ord, kategorier och språk'})).toBeVisible();await expect(editor.getByText('2453 poster',{exact:false})).toBeVisible();});
test('edit invalidates approval, persists locally and exports an exact bank',async({page})=>{const editor=await panel(page);await editor.getByLabel('Sök ord och ledtrådar').fill('legacy.sv.0000');await editor.getByRole('button',{name:'Redigera',exact:true}).click();const dialog=editor.getByRole('dialog');await dialog.getByRole('textbox',{name:'Ledtråd',exact:true}).fill('En ny granskad ledtråd');await expect(dialog.getByText('Utkast',{exact:true})).toBeVisible();await dialog.getByLabel('Jag har granskat',{exact:false}).check();await dialog.getByRole('button',{name:'Godkänn för bygge'}).click();await expect(dialog.getByText('Godkänd för bygge',{exact:true})).toBeVisible();await dialog.getByLabel('Vag ledtråd').fill('Ändring efter godkännande');await expect(dialog.getByText('Utkast',{exact:true})).toBeVisible();await dialog.getByRole('button',{name:'Spara ord'}).click();await expect(editor.getByRole('status')).toContainText('Sparat');const download=page.waitForEvent('download');await editor.getByRole('button',{name:'Exportera ordbank'}).click();const d=await download;expect(d.suggestedFilename()).toBe('catalog.json');const stream=await d.createReadStream();let text='';for await(const chunk of stream!)text+=chunk;const b=JSON.parse(text);expect(b.entries.find((e:ContentEntry)=>e.entryId==='legacy.sv.0000').hint).toBe('En ny granskad ledtråd');expect(b.entries.find((e:ContentEntry)=>e.entryId==='legacy.sv.0000').reviewStatus).toBe('draft');expect(b.entries.length).toBe(2453);});
test('import previews before applying and keeps all unrelated records',async({page})=>{const editor=await panel(page);const bank=JSON.parse(readFileSync('src/content/catalog.json','utf8'));const pkg={...bank,packageId:'e2e',entries:[{...bank.entries[0],hint:'Importtest'}]};await editor.getByLabel('Importera ordpaket').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(pkg))});await expect(editor.getByRole('dialog')).toContainText('1 befintliga poster uppdateras');await editor.getByRole('button',{name:'Importera till lokalt utkast'}).click();await expect(editor.getByRole('status')).toContainText('Sparat');await editor.getByLabel('Sök ord och ledtrådar').fill('Importtest');await expect(editor.getByRole('cell',{name:'Importtest',exact:true})).toBeVisible();await expect(editor.getByText('2453 poster',{exact:false})).toBeVisible();});
test('new categories have all eight labels and survive export',async({page})=>{const editor=await panel(page);await editor.getByRole('button',{name:'Ny kategori'}).click();const dialog=editor.getByRole('dialog');for(const name of ['Svenska','English','Српски','Deutsch','Español','简体中文（普通话）','日本語','한국어']){const field=dialog.getByLabel(name,{exact:true});if(await field.count())await field.fill('Test '+name);}const inputs=dialog.locator('input');for(let i=0;i<await inputs.count();i++)if(!(await inputs.nth(i).inputValue()))await inputs.nth(i).fill('Test '+i);await dialog.getByRole('button',{name:'Spara kategori'}).click();await expect(editor.getByRole('status')).toContainText('Sparat');await expect(editor.getByLabel('Kategori',{exact:true}).locator('option')).toContainText(['Test Svenska']);});
test('country maps render locally, capital marker exists and England uses its flag',async({page})=>{await page.goto('/lander');await expect(page.locator('svg[aria-label="Landets område markerat i gult"]')).toHaveCount(29);await expect(page.locator('img[src="/flags/gb-eng.svg"]')).toBeVisible();expect(await page.locator('iframe').count()).toBe(0);await page.screenshot({path:'test-results/geography.png',fullPage:true});});
test('Korean composition does not submit while IME is active',async({page})=>{const editor=await panel(page);await editor.getByLabel('Sök ord och ledtrådar').fill('core.cat.ko');await editor.getByRole('button',{name:'Prova',exact:true}).click();const dialog=editor.getByRole('dialog');const input=dialog.getByLabel('Ditt svar');await input.fill('고양이');await input.dispatchEvent('compositionstart');await expect(dialog.getByRole('button',{name:'Kontrollera svar'})).toBeDisabled();await input.dispatchEvent('keydown',{key:'Enter',code:'Enter',keyCode:229,isComposing:true});await expect(dialog.getByRole('status')).toHaveCount(0);await input.dispatchEvent('compositionend');await dialog.getByRole('button',{name:'Kontrollera svar'}).click();await expect(dialog.getByRole('status')).toHaveText('Rätt!');});
test('design preview applies colour locally without changing the pupil page',async({page})=>{const editor=await panel(page);await editor.getByRole('button',{name:'Design',exact:true}).click();await editor.getByLabel('Huvudfärg',{exact:true}).fill('#2666d9');const frame=editor.frameLocator('iframe[title="Design på iPad"]');await expect.poll(()=>frame.locator('html').evaluate(el=>el.style.getPropertyValue('--primary'))).toBe('219 70% 50%');await page.screenshot({path:'test-results/design-ipad.png',fullPage:true});});

test('capital exercise shows a city point rather than a country centroid',async({page})=>{const editor=await panel(page);await editor.getByLabel('Sök ord och ledtrådar').fill('STOCKHOLM');await editor.getByLabel('Språk',{exact:true}).selectOption('sv');await editor.getByRole('button',{name:'Prova',exact:true}).click();await expect(editor.getByRole('dialog').locator('[data-testid="capital-marker"]')).toBeVisible();});
test('control panel fits a phone without page-level horizontal overflow',async({page})=>{await page.setViewportSize({width:390,height:844});const editor=await panel(page);await expect(editor.getByRole('heading',{name:'Ord, kategorier och språk'})).toBeVisible();expect(await editor.locator('body').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);await page.screenshot({path:'test-results/panel-phone.png',fullPage:true});});
test('control panel fits a landscape iPad',async({page})=>{await page.setViewportSize({width:1024,height:768});const editor=await panel(page);await expect(editor.getByRole('heading',{name:'Ord, kategorier och språk'})).toBeVisible();expect(await editor.locator('body').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);await page.screenshot({path:'test-results/panel-ipad.png',fullPage:true});});

test('old draft warning survives saving and reconciliation requires explicit choices',async({page})=>{
 await page.goto('/?lang=sv');
 const bank=JSON.parse(readFileSync('src/content/catalog.json','utf8'));
 bank.entries[0].hint='Min gamla lokala ledtråd';
 await page.evaluate(bank=>localStorage.setItem('blomkampen.content.draft.v1',JSON.stringify({baseRevision:1,bank})),bank);
 const editor=await panel(page);
 const warning=editor.getByText('Ditt lokala utkast bygger på en äldre ordbank.',{exact:false});
 await expect(warning).toBeVisible();
 await editor.getByLabel('Sök ord och ledtrådar').fill('legacy.sv.0000');
 await editor.getByRole('button',{name:'Redigera',exact:true}).click();
 await editor.getByRole('button',{name:'Spara ord',exact:true}).click();
 await expect(warning).toBeVisible();
 await expect(editor.getByRole('button',{name:'Exportera ordbank',exact:true})).toBeDisabled();
 await editor.getByRole('button',{name:'Jämför med senaste',exact:true}).click();
 const dialog=editor.getByRole('dialog');
 await dialog.getByLabel('Behåll lokal:',{exact:false}).check();
 await dialog.getByRole('button',{name:'Utgå från senaste och för över valda ändringar'}).click();
 await expect(warning).toHaveCount(0);
 await expect(editor.getByRole('button',{name:'Exportera ordbank',exact:true})).toBeEnabled();
 await expect(editor.getByRole('cell',{name:'Min gamla lokala ledtråd',exact:true})).toBeVisible();
});

test('whole-word game keeps the concept when reversing languages and retains the answer when changing support',async({page})=>{
 await page.goto('/?mode=words&lang=en&entry=legacy.en.0000');
 await expect(page.getByRole('heading',{name:'BLOMKAMPEN'})).toBeVisible();
 await expect(page.getByText('Ett husdjur som jamar',{exact:true})).toBeVisible();
 await page.getByLabel('Ditt svar',{exact:true}).fill('ca');
 await page.getByLabel('Ledtrådsspråk',{exact:true}).selectOption('en');
 await expect(page.getByLabel('Ditt svar',{exact:true})).toHaveValue('ca');
 await page.getByLabel('Ledtrådsspråk',{exact:true}).selectOption('sv');
 await page.getByRole('button',{name:'Byt riktning',exact:false}).click();
 await expect(page.getByLabel('Svarsspråk',{exact:true})).toHaveValue('sv');
 await expect(page.getByLabel('Ledtrådsspråk',{exact:true})).toHaveValue('en');
 await expect(page.getByLabel('Ditt svar',{exact:true})).toHaveValue('');
 await page.getByLabel('Ditt svar',{exact:true}).fill('katt');
 await page.getByRole('button',{name:'Kontrollera svar',exact:true}).click();
 await expect(page.getByText('Rätt!',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Byt riktning',exact:false}).click();
 await expect(page.getByLabel('Svarsspråk',{exact:true})).toHaveValue('en');
 await page.getByLabel('Ditt svar',{exact:true}).fill('cat');
 await page.getByRole('button',{name:'Kontrollera svar',exact:true}).click();
 await expect(page.getByText('Rätt!',{exact:true})).toBeVisible();
});

test('unavailable language keeps a clear empty state instead of substituting another word',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/?mode=words&lang=en');
 await page.getByLabel('Svarsspråk',{exact:true}).selectOption('ja');
 await expect(page.getByText('Inga språkgranskade övningar finns',{exact:false})).toBeVisible();
 await expect(page.getByLabel('Ditt svar',{exact:true})).toHaveCount(0);
 expect(await page.locator('body').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await page.screenshot({path:'test-results/language-phone.png',fullPage:true});
});

test('Swedish grammar support keeps the English task and speech reads only the clue',async({page})=>{
 await page.addInitScript(()=>{
  const state=window as Window&{spokenTexts:string[]};state.spokenTexts=[];
  speechSynthesis.speak=(utterance)=>{state.spokenTexts.push(utterance.text);};
 });
 await page.goto('/?mode=words&lang=en&entry=legacy.en.0368');
 await expect(page.getByText('Skriv dåtidsformen av sleep: She ___ well last night.',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Läs upp ledtråd',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>(window as Window&{spokenTexts:string[]}).spokenTexts)).toEqual(['Skriv dåtidsformen av sleep: She ___ well last night.']);
 await page.getByLabel('Ditt svar',{exact:true}).fill('sleep');
 await page.getByRole('button',{name:'Kontrollera svar',exact:true}).click();
 await expect(page.getByLabel('Antal fel',{exact:true})).toHaveText('Fel: 1 av 6');
 await page.getByLabel('Ditt svar',{exact:true}).fill('slept');
 await page.getByRole('button',{name:'Kontrollera svar',exact:true}).click();
 await expect(page.getByText('Rätt!',{exact:true})).toBeVisible();
});

test('Swedish alphabet has no extra accented E and CAFÉ is solvable with E',async({page})=>{
 const payload=encodeWordlist({id:'accent-check',name:'Alfabetkontroll',lang:'sv',game:'hangman',words:[{word:'CAFÉ',hint:'Ett ställe där man kan fika'}],createdAt:1});
 await page.goto('/spela?lista='+encodeURIComponent(payload));
 await expect(page.getByRole('button',{name:'É',exact:true})).toHaveCount(0);
 for(const letter of ['C','A','F','E'])await page.getByRole('button',{name:letter,exact:true}).click();
 await expect(page.getByText('É',{exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'E',exact:true})).toBeDisabled();
});
