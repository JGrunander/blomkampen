import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://ipapi.co/json/', route => route.fulfill({ json: { country_code: 'SE' } }));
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
  await page.getByRole('button',{name:'Game settings',exact:true}).click();
  await expect(page.getByRole('button',{name:'About the game',exact:true})).toBeVisible();
});
