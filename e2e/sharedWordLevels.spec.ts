import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true });

for (const path of ['/dela', '/']) {
  test(`Alla ord allows level selection on a landscape tablet at ${path}`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto(`${path}?lang=sv&support=en`);
    await page.locator('[data-start-game="word"]').click();
    await expect(page.getByRole('button', { name: 'Ord på: Svenska' })).toBeVisible();

    await page.getByRole('button', { name: 'Spelinställningar' }).click();
    await page.locator('[data-game-settings-overlay] .difficulty-settings-trigger').click();
    const settings = page.getByRole('dialog', { name: 'Ändra svårighetsgrad' });
    const levels = settings.getByRole('group', { name: 'Anpassa ordsvårighet' });
    const easy = levels.getByRole('button', { name: 'Lätt', exact: true });
    const medium = levels.getByRole('button', { name: 'Medel', exact: true });
    await expect(easy).toHaveAttribute('aria-pressed', 'true');
    await expect(medium).toHaveAttribute('aria-pressed', 'false');

    await medium.click();
    await easy.click();
    await expect(medium).toHaveAttribute('aria-pressed', 'true');
    await expect(easy).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-game-mode="word"]')).toBeVisible();
  });
}
