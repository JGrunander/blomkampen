import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/cdn-cgi/trace', route => route.fulfill({ body: 'h=test\nloc=SE\n' }));
  await page.addInitScript(() => {
    localStorage.removeItem('blomkampen.startChoice.v1');
    sessionStorage.removeItem('blomkampen.startChoice.v1');
  });
});
test('younger suggestion opens listening games without storing age', async ({ page }) => {
  await page.goto('/?lang=sv');
  await page.getByRole('button', { name: 'Under 7 år', exact: true }).click();
  await expect(page.locator('[data-start-game="sound"]')).toHaveAttribute('data-recommended', 'true');
  await page.locator('[data-start-game="sound"]').click();
  await expect(page.locator('[data-sound-play]')).toBeVisible();
  await expect(page.locator('[data-game-mode="sound"]')).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem('blomkampen.startChoice.v1'))).toBe('sound');
  expect(await page.evaluate(() => localStorage.getItem('blomkampen.startChoice.v1'))).toBeNull();
});
test('younger children can start with three-letter words under the name of the main game', async ({ page }) => {
  await page.goto('/?lang=sv');
  await page.getByRole('button', { name: 'Under 7 år', exact: true }).click();
  await page.locator('[data-start-game="beginner"]').click();
  await expect(page.locator('[data-beginner-play]')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'BLOMKAMPEN', exact: true })).toBeVisible();
});
test('older suggestion still allows listening games', async ({ page }) => {
  await page.goto('/?lang=sv');
  await page.getByRole('button', { name: '7 år eller äldre', exact: true }).click();
  await expect(page.locator('[data-start-game="word"]')).toHaveAttribute('data-recommended', 'true');
  await page.locator('[data-start-game="sound"]').click();
  await expect(page.locator('[data-sound-play]')).toBeVisible();
});
test('word game starts without an age answer', async ({ page }) => {
  await page.goto('/?lang=sv');
  await page.locator('[data-start-game="word"]').click();
  await expect(page.locator('[data-game-keyboard]')).toBeVisible();
  await expect(page.locator('[data-game-mode="word"]')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
test('direct exercise links bypass the chooser', async ({ page }) => {
  await page.goto('/?lang=sv&entry=legacy.sv.0000');
  await expect(page.locator('[data-game-keyboard]')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('IP selects the opening language and the initial game language', async ({page}) => {
  await page.goto('/');
  await expect(page.getByRole('button',{name:'Under 7 år',exact:true})).toBeVisible();
  await page.locator('[data-start-game="word"]').click();
  await expect(page.getByRole('button',{name:'Spelinställningar',exact:true})).toBeVisible();
});
test('a locked exercise language survives the IP result', async ({page}) => {
  await page.goto('/?lang=en');
  await expect(page.getByRole('button',{name:'Under 7 år',exact:true})).toBeVisible();
  await page.locator('[data-start-game="word"]').click();
  // The words stay English, and the menus follow the country (the owner's decision 27 December 2026).
  await expect(page.getByRole('button',{name:'Ord på: English (UK)',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
  await expect(page.getByRole('button',{name:'Om spelet',exact:true})).toBeVisible();
});

const launchPath = '/dela/svenska/engelska';
const launchLanguages = ['Svenska', 'English (UK)', 'Suomi', 'Dansk', 'Norsk bokmål', 'Español', 'Français', 'Deutsch', 'Српски', '简体中文 · Mandarin', '한국어', '日本語', 'Íslenska'];
for (const viewport of [{width:390,height:844}, {width:1024,height:768}, {width:1280,height:800}]) {
  test(`launch edition language order, clue language and teacher menu at ${viewport.width}x${viewport.height}`, async ({page}) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));
    await page.goto(launchPath + '?lang=sv');
    await page.locator('[data-start-game="word"]').click();
    await expect(page.locator('[data-game-keyboard]')).toBeVisible();
    await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
    const settings = page.locator('[data-game-settings-overlay]');
    await expect(settings.getByRole('button',{name:'Lärarläge',exact:true})).toBeVisible();
    await expect(settings.getByRole('button').filter({hasText:/^(Om spelet|Lärarläge|Zooma spelet)$/})).toHaveText(['Om spelet','Lärarläge','Zooma spelet']);
    await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
    await page.getByRole('button',{name:'Ord på: Svenska',exact:true}).click();
    const menu = page.locator('[data-language-menu="plain"]');
    await expect(menu.locator('button[aria-label]')).toHaveCount(launchLanguages.length);
    expect(await menu.locator('button[aria-label]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('aria-label')))).toEqual(launchLanguages);
    for (const [i,name] of launchLanguages.entries()) {
      const option = menu.getByRole('button',{name,exact:true});
      if (i<2) await expect(option).toBeEnabled();
      else {
        await expect(option).toBeDisabled();
        await expect(option).toContainText('(Kommer)');
      }
    }
    await menu.getByRole('button',{name:'English (UK)',exact:true}).click();
    // Ord på changes the words only: the menus and the clue stay Swedish.
    await expect(page.getByRole('button',{name:'Ord på: English (UK)',exact:true})).toBeVisible();
    await expect(page).toHaveURL(/\/dela\/svenska\/engelska\?lang=en$/);
    // The first menu must be gone, otherwise it can take the focus back and close the next one.
    await expect(menu).toHaveCount(0);
    await page.getByRole('button',{name:'Ledtråd på: Svenska',exact:true}).click();
    const hintMenu = page.locator('[data-language-menu="crayon"]');
    await expect(hintMenu.locator('button[aria-label]')).toHaveCount(launchLanguages.length);
    expect(await hintMenu.locator('button[aria-label]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('aria-label')))).toEqual(launchLanguages);
    for (const [i,name] of launchLanguages.entries()) {
      const option = hintMenu.getByRole('button',{name,exact:true});
      if (i<2) await expect(option).toBeEnabled();
      else await expect(option).toBeDisabled();
    }
    await hintMenu.getByRole('button',{name:'English (UK)',exact:true}).click();
    await expect(page.getByRole('button',{name:'Ledtråd på: English (UK)',exact:true})).toBeVisible();
    await expect(page.getByRole('button',{name:'Ord på: English (UK)',exact:true})).toBeVisible();
  });
 // P0: Direct entry and reload must preserve teacher access, independent of edition or viewport.
 for (const route of ['/', '/dela', launchPath, '/dela/alla-ord', '/dela/spraklekar', '/dela/teckensprak/alfabet']) {
   test(`teacher access after direct navigation and reload: ${route} at ${viewport.width}x${viewport.height}`, async ({page}) => {
     await page.setViewportSize(viewport);
     await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));
     await page.goto(route + '?lang=sv');
     for (let visit=0; visit<2; visit++) {
       if (visit) await page.reload();
       if (!route.includes('/spraklekar') && !route.includes('/teckensprak/')) {
         await page.locator('[data-start-game="word"]').click();
       }
       const trigger=page.getByRole('button',{name:'Spelinställningar',exact:true});
       await trigger.click();
       const settings=page.locator('[data-game-settings-overlay]');
       await expect(settings.getByRole('button',{name:'Lärarläge',exact:true})).toBeVisible();
       await expect(settings.getByRole('button').filter({hasText:/^(Om spelet|Lärarläge|Zooma spelet)$/})).toHaveText(['Om spelet','Lärarläge','Zooma spelet']);
       await settings.getByRole('button',{name:'Lärarläge',exact:true}).click();
       await expect(settings.getByRole('link',{name:'Öppna lärarläget',exact:true})).toBeVisible();
     }
   });
 }

}

test('teacher mode opened from the launch edition returns to the launch edition', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));
  await page.goto(launchPath + '?lang=sv');
  await page.locator('[data-start-game="word"]').click();
  await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
  const settings=page.locator('[data-game-settings-overlay]');
  await settings.getByRole('button',{name:'Lärarläge',exact:true}).click();
  await settings.getByRole('link',{name:'Öppna lärarläget',exact:true}).click();
  await expect(page).toHaveURL(/\/larare\?/);
  await page.reload();
  await page.getByRole('link',{name:'Tillbaka till huvudspelet',exact:true}).click();
  await expect(page).toHaveURL(/\/dela\/svenska\/engelska\?lang=sv$/);
});

test('leaving a shared launch exercise stays in the launch edition', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));
  await page.goto(launchPath + '?lang=sv&category=math-cardinals');
  await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
  await page.getByRole('button',{name:'Tillbaka till huvudspelet',exact:true}).first().click();
  await page.getByRole('button',{name:'Lämna',exact:true}).click();
  await expect(page).toHaveURL(/\/dela\/svenska\/engelska\?lang=sv$/);
});

test('launch rejects unsupported direct language parameters and ordinary Dela keeps its languages', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));
  await page.goto(launchPath + '?lang=fi&support=de');
  await page.locator('[data-start-game="word"]').click();
  await expect(page.getByRole('button',{name:'Ord på: English (UK)',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Ledtråd på: English (UK)',exact:true})).toBeVisible();
  await page.goto('/dela?lang=sv');
  await page.locator('[data-start-game="word"]').click();
  await page.getByRole('button',{name:'Ord på: Svenska',exact:true}).click();
  await expect(page.getByRole('dialog').getByRole('button',{name:'Suomi',exact:true})).toBeEnabled();
  await page.getByRole('dialog').getByRole('button',{name:'Svenska',exact:true}).click();
  await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
  await expect(page.getByRole('button',{name:'Lärarläge',exact:true})).toBeVisible();
});

for (const viewport of [{width:390,height:844}, {width:1024,height:768}, {width:1280,height:800}]) {
test(`launch category QR stays in the launch edition and hides teacher tools only for the recipient at ${viewport.width}x${viewport.height}`, async ({page}) => {
  await page.setViewportSize(viewport);
  await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));
  await page.goto(launchPath + '?lang=sv');
  await page.locator('[data-start-game="word"]').click();
  const picker = page.locator('button.category-picker-trigger').first();
  if (!(await picker.isVisible())) await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
  await picker.click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('radio',{name:/Välj en kategori inom Alla ord/}).click();
  await dialog.getByRole('button',{name:/^Substantiv\b/}).click();
  await dialog.getByRole('button',{name:'Dela övningen',exact:true}).click();
  await dialog.getByRole('button',{name:'Visa QR-kod',exact:true}).click();
  await expect(dialog.getByRole('img',{name:/Visa QR-kod/})).toHaveAttribute('src',/^data:image\/png/);
  const link = await dialog.getByRole('textbox',{name:'Kopiera länk'}).inputValue();
  const url = new URL(link);
  expect(url.pathname).toBe(launchPath);
  expect(url.searchParams.get('lang')).toBe('sv');
  expect(url.searchParams.has('category')).toBe(true);
  await page.goto(link);
  await expect(page.locator('[data-game-keyboard]')).toBeVisible();
  await expect(page.getByRole('button',{name:'Stäng',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Stäng',exact:true}).click();
  await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
  const settings = page.locator('[data-game-settings-overlay]');
  await expect(settings.getByRole('button',{name:'Om spelet',exact:true})).toBeVisible();
  await expect(settings.getByRole('button',{name:'Lärarläge',exact:true})).toHaveCount(0);
  await settings.getByRole('button',{name:'Om spelet',exact:true}).click();
  const hub = page.locator('.about-hub');
  await expect(hub.getByRole('heading',{name:'Visa för elever'})).toBeVisible();
  await expect(hub.getByText(/Lärarläge|För pedagoger/)).toHaveCount(0);
  await page.reload();
  await expect(page.locator('[data-game-keyboard]')).toBeVisible();
  // The word class card comes the first time only (owner's request 29 December 2026).
  await expect(page.locator('.word-class-card')).toHaveCount(0);
  await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
  await expect(settings.getByRole('button',{name:'Om spelet',exact:true})).toBeVisible();
  await expect(settings.getByRole('button',{name:'Lärarläge',exact:true})).toHaveCount(0);
});

test(`ordinary Dela opens teacher mode and its real pupil QR has no teacher controls at ${viewport.width}x${viewport.height}`, async ({page}) => {
  await page.setViewportSize(viewport);
  await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen','1'));
  await page.goto('/dela?lang=sv');
  await page.locator('[data-start-game="word"]').click();
  await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
  await page.getByRole('button',{name:'Lärarläge',exact:true}).click();
  await page.getByRole('link',{name:'Öppna lärarläget',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Lärarläge',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Skapa ordlista',exact:true}).click();
  await page.getByLabel('Ordlistans namn',{exact:true}).fill('QR-test');
  await page.getByRole('button',{name:'Klistra in en lista'}).click();
  await page.getByLabel('Klistra in glosor',{exact:true}).fill('KATT = Ett djur som jamar.');
  await page.getByRole('button',{name:'Lägg in glosorna',exact:true}).click();
  // The list is saved when the teacher goes on to the rules.
  await page.getByTestId('teacher-next').click();
  await expect(page.getByRole('group',{name:/Vem bestämmer/})).toBeVisible();
  await page.reload();
  await page.getByRole('button',{name:'Dela ordlistan',exact:true}).click();
  await expect(page.getByRole('img',{name:'QR för särskild ordlista',exact:true})).toBeVisible();
  const link=await page.getByRole('textbox').inputValue();
  expect(link).toContain('#lista=');
  await page.goto(link);
  await expect(page.getByText('Ett djur som jamar.',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
  const settings=page.locator('[data-game-settings-overlay]');
  await expect(settings.getByRole('button',{name:'Om spelet',exact:true})).toBeVisible();
  await expect(settings.getByRole('button',{name:'Lärarläge',exact:true})).toHaveCount(0);
  await page.reload();
  await expect(page.getByText('Ett djur som jamar.',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Spelinställningar',exact:true}).click();
  await expect(settings.getByRole('button',{name:'Om spelet',exact:true})).toBeVisible();
  await expect(settings.getByRole('button',{name:'Lärarläge',exact:true})).toHaveCount(0);
});
}

test('the language at the start follows the country and sets the menus, the words and the clues', async ({ page }) => {
  await page.goto(launchPath);
  await expect(page.locator('[data-start-language="sv"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-start-language="en"]').click();
  await expect(page.getByRole('heading', { name: 'How old are you?' })).toBeVisible();
  await page.locator('[data-start-game="word"]').click();
  await expect(page.getByRole('button', { name: 'Word in: English (UK)', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Hint in: English (UK)', exact: true })).toBeVisible();
  // Later each of them is changed on its own.
  await page.getByRole('button', { name: 'Game settings', exact: true }).click();
  await page.getByRole('button', { name: /^Menu language/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Svenska', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Ord på: English (UK)', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Ord på: English (UK)', exact: true })).toBeVisible();
});

test('outside Sweden the game starts in English', async ({ page }) => {
  await page.route('**/cdn-cgi/trace', route => route.fulfill({ body: 'h=test\nloc=NO\n' }));
  await page.goto(launchPath);
  await expect(page.locator('[data-start-language="en"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: 'How old are you?' })).toBeVisible();
});
