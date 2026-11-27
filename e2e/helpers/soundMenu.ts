import { expect, type Page } from '@playwright/test';
import { soundPlayDisplayName } from '../../src/content/soundPlayDisplayName';

export async function openSoundPicker(page: Page, language: string) {
  // The actual category picker lives inside the collapsed game-settings menu.
  const settings = page.locator('.menu-row button:has(+ [data-game-settings-overlay])');
  await expect(settings).toBeVisible();
  if (await settings.getAttribute('aria-expanded') !== 'true') await settings.click();
  const trigger = page.locator('[data-game-settings-overlay] .category-picker-trigger');
  await expect(trigger).toBeVisible();
  await trigger.click();
  // Select by localized semantics, not by the former second-radio position.
  const sound = page.locator('.category-picker-all').getByRole('radio').filter({ hasText: soundPlayDisplayName(language) });
  await expect(sound).toHaveCount(1);
  await sound.click();
  await expect(sound).toHaveAttribute('aria-checked', 'true');
  await page.locator('.category-picker-apply').click();
  await expect(page.locator('.sound-mode-dialog')).toBeVisible();
}
