import { expect, test } from '@playwright/test';

const fixedLevelAdvice = 'Den här kategorin har fasta nivåer. Välj Alla ord för att ändra ordsvårighet.';

for (const { path, viewport } of [
  { path: '/', viewport: { width: 1024, height: 768 } },
  { path: '/dela', viewport: { width: 390, height: 844 } },
]) {
  test(`word difficulty is available in Alla ord on ${path}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen', '1'));
    await page.goto(`${path}?lang=sv`);
    await page.locator('[data-start-game="word"]').click();

    const gameSettings = page.getByRole('button', { name: 'Spelinställningar', exact: true });
    const settingsOverlay = page.locator('[data-game-settings-overlay]');
    const openSetting = async (selector: string) => {
      const trigger = settingsOverlay.locator(selector);
      if (!await trigger.isVisible()) await gameSettings.click();
      await trigger.click();
    };
    const openDifficulty = () => openSetting('.difficulty-settings-trigger');
    const difficulty = page.getByRole('dialog', { name: 'Ändra svårighetsgrad' });
    const levels = difficulty.getByRole('group', { name: 'Anpassa ordsvårighet' });
    const hard = levels.getByRole('button', { name: 'Svår', exact: true });
    const advice = difficulty.getByRole('status');

    await openDifficulty();
    await expect(hard).toBeEnabled();
    await hard.click();
    await levels.getByRole('button', { name: 'Lätt', exact: true }).click();
    await expect(hard).toHaveAttribute('aria-pressed', 'true');
    await expect(advice).toHaveCount(0);
    await difficulty.getByRole('button', { name: 'Spela', exact: true }).click();

    await openSetting('.category-picker-trigger');
    const categories = page.getByRole('dialog');
    if (path === '/dela') {
      await expect(categories.getByText('Teckenspråk', { exact: true })).toHaveCount(0);
      return;
    }

    await categories.getByRole('radio', { name: /Välj en eller flera kategorier/ }).click();
    await categories.getByText('Teckenspråk', { exact: true }).click();
    await categories.getByRole('button', { name: /Vanliga tecken/ }).click();
    await categories.locator('.category-picker-apply').click();

    await openDifficulty();
    await expect(hard).toBeDisabled();
    await expect(hard).toHaveAttribute('aria-pressed', 'false');
    await expect(advice).toHaveText(fixedLevelAdvice);
    await expect(levels).toHaveAccessibleDescription(fixedLevelAdvice);
    await difficulty.getByRole('button', { name: 'Spela', exact: true }).click();

    await openSetting('.category-picker-trigger[aria-haspopup="dialog"]');
    await categories.getByRole('radio', { name: /^Alla ord/ }).click();
    await categories.locator('.category-picker-apply').click();
    await openDifficulty();
    await expect(hard).toBeEnabled();
    await expect(advice).toHaveCount(0);
  });
}
