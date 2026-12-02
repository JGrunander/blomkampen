import {encodeWordlist} from '../src/utils/teacherWordlists';
import type { ContentPackage } from '../src/content/validation';
import { createRequire } from 'node:module';
import { test, expect, type Page } from '@playwright/test';

const { readShards } = createRequire(import.meta.url)('../scripts/catalog-shards.cjs') as {
  readShards: () => ContentPackage;
};
const editedId = 'legacy.sv.0000';

test.describe.configure({ timeout: 60_000 });

async function panel(page: Page) {
  // The editor and its catalogue load on demand, including on reload.
  await page.goto('/oversikt', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('textbox', { name: 'Sök ord och ledtrådar' })).toBeVisible({ timeout: 20_000 });
  return page;
}

function visibleEntryCount(page: Page) {
  return page.getByText(/^\d+ poster · /);
}

async function exportBank(page: Page): Promise<ContentPackage> {
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportera ordbank' }).click();
  const file = await downloaded;
  expect(file.suggestedFilename()).toBe('catalog.json');
  const stream = await file.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function singleEntryPackage(bank: ContentPackage, hint: string): ContentPackage {
  const entry = bank.entries.find(row => row.entryId === editedId)!;
  // This legacy exercise is self-contained and does not use a shared clue set.
  return {
    ...bank,
    clueSets: undefined,
    categories: bank.categories.filter(category => entry.categoryIds.includes(category.id)),
    entries: [{ ...entry, hint }],
  };
}

test('published view stays the game and /oversikt opens the editor', async ({page}) => {
  await page.goto('/?lang=en');
  await expect(page.getByRole('heading', { name: 'Ord, kategorier och språk' })).toHaveCount(0);
  const editor = await panel(page);
  await expect(editor.getByRole('heading', { name: 'Ord, kategorier och språk' })).toBeVisible();
  await expect(visibleEntryCount(editor)).toContainText(/^[1-9]\d{3,} poster/);
});

test('edit invalidates approval, survives reload and exports an exact bank', async ({page}) => {
  const editor = await panel(page);
  const count = await visibleEntryCount(editor).innerText();
  await editor.getByLabel('Sök ord och ledtrådar').fill(editedId);
  await editor.getByRole('button', { name: 'Redigera', exact: true }).click();
  const dialog = editor.getByRole('dialog');
  await dialog.getByRole('textbox', { name: 'Ledtråd', exact: true }).fill('En ny granskad ledtråd');
  await expect(dialog.getByText('Utkast', { exact: true })).toBeVisible();
  await dialog.getByLabel('Jag har granskat', { exact: false }).check();
  await dialog.getByRole('button', { name: 'Godkänn för bygge' }).click();
  await expect(dialog.getByText('Godkänd för bygge', { exact: true })).toBeVisible();
  await dialog.getByLabel('Vag ledtråd').fill('Ändring efter godkännande');
  await expect(dialog.getByText('Utkast', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Spara ord' }).click();
  await expect(editor.getByRole('status').filter({ hasText: 'Sparat på denna enhet' })).toBeVisible();

  await panel(page);
  await editor.getByLabel('Sök ord och ledtrådar').fill(editedId);
  await expect(editor.getByRole('cell', { name: 'En ny granskad ledtråd', exact: true })).toBeVisible();
  await expect(visibleEntryCount(editor)).toHaveText(count);
  const bank = await exportBank(page);
  expect(bank.entries).toHaveLength(Number(count.split(' ')[0]));
  expect(bank.entries.find(entry => entry.entryId === editedId))
    .toMatchObject({ hint: 'En ny granskad ledtråd', reviewStatus: 'draft' });
});

test('import previews before applying and keeps all unrelated records', async ({page}) => {
  const editor = await panel(page);
  const before = await exportBank(page);
  const pkg = { ...singleEntryPackage(before, 'Importtest'), packageId: 'e2e' };
  await editor.getByLabel('Importera ordpaket').setInputFiles({
    name: 'test.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(pkg)),
  });
  const dialog = editor.getByRole('dialog');
  await expect(dialog).toContainText('1 befintliga poster uppdateras');
  await dialog.getByRole('button', { name: 'Importera till lokalt utkast' }).click();
  await expect(editor.getByRole('status').filter({ hasText: 'Sparat på denna enhet' })).toBeVisible();
  await panel(page);
  await editor.getByLabel('Sök ord och ledtrådar').fill(editedId);
  await expect(editor.getByRole('cell', { name: 'Importtest', exact: true })).toBeVisible();
  const after = await exportBank(page);
  expect(after.entries).toHaveLength(before.entries.length);
  const beforeById = new Map(before.entries.map(entry => [entry.entryId, entry]));
  const changedIds = after.entries
    .filter(entry => JSON.stringify(entry) !== JSON.stringify(beforeById.get(entry.entryId)))
    .map(entry => entry.entryId);
  expect(changedIds).toEqual([editedId]);
});
test('new categories keep a label for every editor language on export', async ({page}) => {
  const editor = await panel(page);
  const original = await exportBank(editor);
  await editor.getByRole('button', { name: 'Ny kategori' }).click();
  const dialog = editor.getByRole('dialog', { name: 'Redigera kategori' });
  await expect(dialog).toBeVisible();
  const languages = Object.entries(original.languageVariants);
  await expect(dialog.getByRole('textbox')).toHaveCount(languages.length);
  for (const [, language] of languages) {
    await dialog.getByRole('textbox', { name: language.name, exact: true }).fill('Provkategori ' + language.name);
  }
  await dialog.getByRole('button', { name: 'Spara kategori' }).click();
  await expect(editor.getByRole('status').filter({ hasText: 'Sparat på denna enhet' })).toBeVisible();
  const bank = await exportBank(editor);
  const category = bank.categories.find(row => row.labels.sv === 'Provkategori Svenska');
  expect(category?.labels).toEqual(Object.fromEntries(
    languages.map(([code, language]) => [code, 'Provkategori ' + language.name]),
  ));
});
test('country maps render locally and distinguish England from Great Britain', async ({page}) => {
  await page.goto('/lander');
  await expect(page.getByRole('img', { name: 'Landets område markerat i gult', exact: true })).toHaveCount(30);
  await expect(page.getByRole('img', { name: 'England', exact: true })).toHaveAttribute('src', '/flags/gb-eng.svg');
  await expect(page.getByRole('img', { name: 'Storbritannien', exact: true })).toHaveAttribute('src', '/flags/gb.svg');
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.screenshot({ path: 'test-results/geography.png', fullPage: true });
});
test('Korean composition does not submit while IME is active',async({page})=>{const editor=await panel(page);await editor.getByLabel('Sök ord och ledtrådar').fill('core.cat.ko');await editor.getByRole('button',{name:'Prova',exact:true}).click();const dialog=editor.getByRole('dialog');const input=dialog.getByLabel('Ditt svar');await input.fill('고양이');await input.dispatchEvent('compositionstart');await expect(dialog.getByRole('button',{name:'Kontrollera svar'})).toBeDisabled();await input.dispatchEvent('keydown',{key:'Enter',code:'Enter',keyCode:229,isComposing:true});await expect(dialog.getByRole('status')).toHaveCount(0);await input.dispatchEvent('compositionend');await dialog.getByRole('button',{name:'Kontrollera svar'}).click();await expect(dialog.getByRole('status')).toHaveText('Rätt!');});
test('design preview applies colour locally without changing the pupil page',async({page})=>{const editor=await panel(page);await editor.getByRole('button',{name:'Design',exact:true}).click();await editor.getByLabel('Huvudfärg',{exact:true}).fill('#2666d9');const frame=editor.frameLocator('iframe[title="Design på iPad"]');await expect.poll(()=>frame.locator('html').evaluate(el=>el.style.getPropertyValue('--primary')), { timeout: 20_000 }).toBe('219 70% 50%');await page.screenshot({path:'test-results/design-ipad.png',fullPage:true});});

test('capital exercise shows a city point rather than a country centroid',async({page})=>{const editor=await panel(page);await editor.getByLabel('Sök ord och ledtrådar').fill('STOCKHOLM');await editor.getByLabel('Språk',{exact:true}).selectOption('sv');const row=editor.getByRole('row').filter({ has: editor.getByRole('cell',{name:'STOCKHOLM',exact:true}) });await row.getByRole('button',{name:'Prova',exact:true}).click();await expect(editor.getByRole('dialog').getByTestId('capital-marker')).toBeVisible();});
test('control panel fits a phone without page-level horizontal overflow',async({page})=>{await page.setViewportSize({width:390,height:844});const editor=await panel(page);await expect(editor.getByRole('heading',{name:'Ord, kategorier och språk'})).toBeVisible();expect(await editor.locator('body').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);await page.screenshot({path:'test-results/panel-phone.png',fullPage:true});});
test('control panel fits a landscape iPad',async({page})=>{await page.setViewportSize({width:1024,height:768});const editor=await panel(page);await expect(editor.getByRole('heading',{name:'Ord, kategorier och språk'})).toBeVisible();expect(await editor.locator('body').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);await page.screenshot({path:'test-results/panel-ipad.png',fullPage:true});});

test('old draft warning survives saving and reconciliation requires explicit choices',async({page})=>{
 const bank=singleEntryPackage(readShards(),'Min gamla lokala ledtråd');
 await page.addInitScript(bank=>{
   const seeded='test:editor-legacy-fixture-seeded';
   if(sessionStorage.getItem(seeded))return;
   localStorage.setItem('blomkampen.content.draft.v1',JSON.stringify({baseRevision:1,bank}));
   sessionStorage.setItem(seeded,'true');
 },bank);
 const editor=await panel(page);
 const warning=editor.getByText('Ditt lokala utkast bygger på en äldre ordbank.',{exact:false});
 await expect(warning).toBeVisible();
 await editor.getByLabel('Sök ord och ledtrådar').fill('legacy.sv.0000');
 await editor.getByRole('button',{name:'Redigera',exact:true}).click();
 await editor.getByRole('button',{name:'Spara ord',exact:true}).click();
 await expect(editor.getByRole('status').filter({ hasText: 'Sparat på denna enhet' })).toBeVisible();
 await panel(page);
 await expect(warning).toBeVisible();
 await expect(editor.getByRole('button',{name:'Exportera ordbank',exact:true})).toBeDisabled();
 await editor.getByRole('button',{name:'Jämför med senaste',exact:true}).click();
 const dialog=editor.getByRole('dialog');
 await dialog.getByRole('checkbox',{name:new RegExp(editedId+'$')}).check();
 await dialog.getByRole('button',{name:'Utgå från senaste och för över valda ändringar'}).click();
 await expect(warning).toHaveCount(0);
 await expect(editor.getByRole('button',{name:'Exportera ordbank',exact:true})).toBeEnabled();
 await editor.getByLabel('Sök ord och ledtrådar').fill(editedId);
 await expect(editor.getByRole('cell',{name:'Min gamla lokala ledtråd',exact:true})).toBeVisible();
 page.once('dialog', confirmation => confirmation.accept());
 await editor.getByRole('button',{name:'Återställ utkast',exact:true}).click();
 await expect(editor.getByRole('status').filter({ hasText: 'GitHub-versionen återläst' })).toBeVisible();
 await panel(page);
 await editor.getByLabel('Sök ord och ledtrådar').fill(editedId);
 await expect(editor.getByRole('cell',{name:'Min gamla lokala ledtråd',exact:true})).toHaveCount(0);
});

test('Swedish alphabet has no extra accented E and CAFÉ is solvable with E',async({page})=>{
 const payload=encodeWordlist({id:'accent-check',name:'Alfabetkontroll',lang:'sv',game:'hangman',words:[{word:'CAFÉ',hint:'Ett ställe där man kan fika'}],createdAt:1});
 await page.goto('/spela?lista='+encodeURIComponent(payload));
 await expect(page.getByRole('button',{name:'E',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'É',exact:true})).toHaveCount(0);
 for(const letter of ['C','A','F','E'])await page.getByRole('button',{name:letter,exact:true}).click();
 const result=page.getByRole('dialog');
 await expect(result.getByText('CAFÉ',{exact:true})).toBeVisible();
 await expect(result.getByRole('button',{name:'Nästa',exact:true})).toBeVisible();
});

test('all 29 hand alphabet mappings use the new atlas with the answer labels masked',async({page})=>{
 await page.goto('/teckensprak');
 await expect(page.getByRole('heading',{name:'Svenska handalfabetet · A–Ö'})).toBeVisible();
 const letters=page.getByTestId('hand-alphabet-letter');await expect(letters).toHaveCount(29);
 expect(await letters.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-letter')).join(''))).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ');
 await expect.poll(()=>letters.evaluateAll(nodes=>nodes.every(n=>(n as HTMLImageElement).complete&&(n as HTMLImageElement).naturalWidth===512))).toBe(true);
 const response=await page.request.get('/sign-language/swedish-handalphabet-reference.png');expect(response.ok()).toBe(true);
 await page.screenshot({path:'test-results/hand-alphabet-all.png',fullPage:true});
});

test('the Swedish letter exercise shows the corrected Å hand with its motion arrow',async({page})=>{
 const bank=readShards();
 const entry=bank.entries.find(e=>e.language==='sv'&&e.exerciseType==='swedish-fingerspelling'&&e.acceptedAnswers[0]==='Å');
 expect(entry).toBeDefined();
 await page.goto('/?lang=sv&entry='+entry!.entryId);
 await expect(page.getByTestId('hand-alphabet-letter')).toHaveAttribute('data-letter','Å');
 await expect(page.getByTestId('hand-alphabet-letter')).toHaveAttribute('src','/sign-language/alphabet/aa.png');
 await page.screenshot({path:'test-results/hand-alphabet-game.png',fullPage:true});
});
