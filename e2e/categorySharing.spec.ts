import { expect, test } from '@playwright/test';

const surfaces = [
  { route: '/', viewport: { width: 1024, height: 768 }, categoryChoice: /Välj en eller flera kategorier/ },
  { route: '/dela/alla-ord', viewport: { width: 390, height: 844 }, categoryChoice: /Välj en kategori inom Alla ord/ },
];

for (const { route, viewport, categoryChoice } of surfaces) {
  test(`keeps the selected category removable while sharing is expanded on ${route}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      localStorage.setItem('blomkampen.audioIntroSeen', '1');
      localStorage.setItem('blomkampen.audioMuted', '1');
    });
    await page.goto(`${route}?lang=sv`);
    await page.locator('[data-start-game="word"]').click();
    const categoryPicker = page.getByRole('button', { name: 'Alla ord', exact: true });
    if (!(await categoryPicker.isVisible())) {
      await page.getByRole('button', { name: 'Spelinställningar', exact: true }).click();
    }
    await categoryPicker.click();

    const dialog = page.getByRole('dialog');
    await dialog.getByRole('radio', { name: categoryChoice }).click();
    await dialog.getByRole('button', { name: 'Dela övningen', exact: true }).click();
    const share = dialog.getByRole('button', { name: 'Dela valda kategorier', exact: true });
    const qr = dialog.getByRole('button', { name: 'Visa QR-kod', exact: true });
    const link = dialog.getByRole('textbox', { name: 'Kopiera länk' });
    await expect(share).toBeDisabled();
    await expect(qr).toBeDisabled();
    await expect(link).toHaveCount(0);

    await dialog.getByRole('button', { name: /^Substantiv\b/ }).click();
    await expect(share).toBeEnabled();
    await qr.click();
    await expect(dialog.getByRole('img', { name: /Visa QR-kod/ })).toHaveAttribute('src', /^data:image\/png/);
    await expect(link).not.toHaveValue('');

    await dialog.getByRole('button', { name: 'Ta bort: Substantiv', exact: true }).click({ timeout: 5000 });
    await expect(share).toBeDisabled();
    await expect(qr).toBeDisabled();
    await expect(link).toHaveCount(0);
  });
}
