import { test, expect, type Page } from '@playwright/test';

// Does what the translation in a browser does: every text outside translate="no" is replaced by <font> elements,
// also texts that appear later. The translated text gets a star, so it is easy to see what was touched.
const translate = (page: Page) => page.evaluate(() => {
  document.documentElement.classList.add('translated-ltr');
  const swap = (root: Node) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), texts: Text[] = [];
    while (walker.nextNode()) texts.push(walker.currentNode as Text);
    if (root.nodeType === Node.TEXT_NODE) texts.push(root as Text);
    for (const text of texts) {
      const parent = text.parentElement;
      if (!parent || !text.data.trim() || parent.closest('[translate="no"],font,script,style,svg')) continue;
      const outer = document.createElement('font'), inner = document.createElement('font');
      inner.textContent = '★' + text.data; outer.append(inner); parent.replaceChild(outer, text);
    }
  };
  swap(document.body);
  new MutationObserver(items => items.forEach(item => item.addedNodes.forEach(swap))).observe(document.body, { childList: true, subtree: true });
});

test.beforeEach(async ({ page }) => {
  await page.route('**/cdn-cgi/trace', route => route.fulfill({ body: 'h=test\nloc=SE\n' }));
});

test('the word game goes on in a translated page and its letters stay', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/?lang=sv&entry=legacy.sv.0000');
  const keys = page.locator('[data-game-keyboard] button');
  await expect(keys.first()).toBeVisible();
  await translate(page);
  await expect(page.locator('font').first()).toBeAttached();
  for (const letter of ['A', 'E', 'S', 'R', 'N', 'T', 'L', 'O', 'I', 'K']) {
    const key = page.locator('[data-game-keyboard] [data-testid="letter-row"] button:not([disabled])').filter({ hasText: new RegExp('^' + letter + '$') });
    if (await key.count()) await key.first().click();
  }
  await expect(page.locator('[data-game-keyboard] font')).toHaveCount(0);
  await expect(page.locator('.word-letter-well font')).toHaveCount(0);
  // The guesses may have ended the round. Then the game has to go on to the next word.
  const next = page.getByRole('dialog').getByRole('button', { name: /Nästa/ });
  // The result comes a moment after the last letter, so give it time to open.
  if (await next.waitFor({ state: 'visible', timeout: 4_000 }).then(() => true, () => false)) {
    await next.click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.locator('[data-game-keyboard] button:not([disabled])').first()).toBeVisible();
  }
  for (let i = 0; i < 2; i++) {
    await page.getByRole('button', { name: /Spelinställningar/ }).first().click();
    await expect(page.locator('font', { hasText: 'Menyspråk' }).first()).toBeVisible();
    await page.getByRole('button', { name: /Spelinställningar/ }).first().click(); // the same button closes the menu
    await expect(page.locator('font', { hasText: 'Menyspråk' })).toHaveCount(0);
  }
  await expect(page.locator('[data-game-keyboard], [data-game-mode="word"]').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('the listening games go on in a translated page and the exercise stays', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/?lang=sv');
  await translate(page);
  await page.locator('[data-start-game="sound"]').click();
  const play = page.locator('[data-sound-play]');
  await expect(play).toBeVisible();
  for (let i = 0; i < 4; i++) {
    const before = await play.getAttribute('data-round-index');
    await play.getByRole('button', { name: /^Nästa/ }).first().click();
    await expect(play).not.toHaveAttribute('data-round-index', before!);
  }
  await expect(play.locator('font')).toHaveCount(0);
  expect(errors).toEqual([]);
});
