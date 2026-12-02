import { expect, test } from '@playwright/test';

for (const profile of [
  { path: '/dela', reduced: true, viewport: { width: 390, height: 844 } },
  { path: '/', reduced: false, viewport: { width: 1180, height: 820 } },
]) {
  test(`Alla ord shares a category on ${profile.path}`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize(profile.viewport);
    await page.goto(`${profile.path}?lang=sv&support=en`, { waitUntil: 'domcontentloaded' });
    await page.locator('[data-start-game="word"]').click();
    await expect(page.locator('[data-game-mode="word"]')).toBeVisible();

    await page.getByRole('button', { name: 'Spelinställningar' }).click();
    await page.locator('[data-game-settings-overlay] .category-picker-trigger').click();
    const categories = page.getByRole('dialog');
    await expect(categories.getByText('Teckenspråk', { exact: true })).toHaveCount(profile.reduced ? 0 : 1);
    await expect(categories.getByRole('radio', { name: /Slumpa alla teman/ })).toHaveCount(profile.reduced ? 0 : 1);
    const categoryLabel = profile.reduced ? /Välj en kategori inom Alla ord/ : /Välj en eller flera kategorier/;
    await categories.getByRole('radio', { name: categoryLabel }).click();
    await categories.getByRole('button', { name: /^Verb/ }).click();
    await categories.getByRole('button', { name: 'Visa QR-kod' }).click();
    await expect(categories.getByRole('img', { name: /^Visa QR-kod/ })).toHaveAttribute('src', /^data:image\/png/);
    const url = new URL(await categories.getByRole('textbox', { name: 'Kopiera länk' }).inputValue());
    expect(url.pathname).toBe(profile.path);
    expect([...url.searchParams]).toEqual([
      ['lang', 'sv'], ['support', 'en'], ['category', 'class:verb'],
      ['signMistakes', 'on'], ['signMaxWrong', '6'],
    ]);

    await page.goto(url.href, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('flower-word-class')).toContainText('Verb', { timeout: 20_000 });
    await page.getByRole('button', { name: 'Stäng', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Ord på: Svenska' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Ledtråd på: English' })).toBeVisible();
    await expect(page.locator('.game-hint-card p')).not.toBeEmpty();

    const roundResult = page.getByRole('dialog');
    const next = roundResult.getByRole('button', { name: 'Nästa', exact: true });
    for (const letter of 'QZXWJYCBGÅÄÖFDHVPKMONTURLSAEI') {
      if (await next.isVisible()) break;
      await page.getByRole('button', { name: letter, exact: true }).click();
    }
    await expect(roundResult.getByText('Ordet var:', { exact: false })).toBeVisible();
    await expect(roundResult.locator('p[lang="sv"]')).toHaveText(/\p{L}/u);
    await next.click();
    await expect(page.getByTestId('flower-word-class')).toContainText('Verb');
    await page.getByRole('button', { name: 'Spelinställningar' }).click();
    await expect(page.getByText('Svårighetsinställningarna är låsta')).toBeVisible();
    const leave = page.getByRole('button', { name: 'Tillbaka till huvudspelet' });
    const cancelLeave = page.waitForEvent('dialog').then(async (dialog) => {
      expect(dialog.message()).toContain('QR-koden');
      await dialog.dismiss();
    });
    await Promise.all([cancelLeave, leave.click()]);
    await expect(page).toHaveURL(url.href);
    const confirmLeave = page.waitForEvent('dialog').then(dialog => dialog.accept());
    await Promise.all([confirmLeave, leave.click()]);
    await expect(page).toHaveURL(`${profile.path}?lang=sv&support=en`);
  });
}

test('a category outside the reduced selection returns to Alla ord on /dela', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/dela?lang=sv&support=en&category=all-themes', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('alert')).toContainText('Den delade kategorin finns inte längre', { timeout: 20_000 });
  await page.getByRole('link', { name: 'Tillbaka till ordspelet' }).click();
  await expect(page).toHaveURL('/dela?lang=sv&support=en');
  await page.locator('[data-start-game="word"]').click();
  await expect(page.locator('[data-game-keyboard]')).toBeVisible();
});
