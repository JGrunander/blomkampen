import { expect, test, type Locator } from '@playwright/test';

async function center(locator: Locator) {
  await locator.click({ trial: true });
  const box = await locator.boundingBox();
  if (!box) throw new Error('The letter tile or answer slot has no bounds');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

for (const { path, touch } of [
  { path: '/?lang=sv&entry=legacy.sv.0622', touch: false },
  { path: '/dela/teckensprak/alfabet?lang=sv', touch: true },
]) {
  test.describe(path, () => {
    test.use({ viewport: { width: 1024, height: 768 }, hasTouch: touch });

    test('rejects a wrong letter only after release over the alphabet slot', async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen', '1'));
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      const picture = page.getByTestId('hand-alphabet-letter');
      await expect(picture).toBeVisible();
      const answer = await picture.getAttribute('data-letter');
      if (!answer) throw new Error('The alphabet clue has no letter');
      const wrong = answer === 'A' ? 'B' : 'A';
      const instruction = page.getByText(/Håll inne och dra bokstaven/);
      const game = instruction.locator('..');
      const wrongTile = game.getByText(wrong, { exact: true });
      const slot = game.locator('[data-sign-round-answer] > div').first();
      const ghost = page.locator('.fixed.pointer-events-none').getByText(wrong, { exact: true });
      const target = await center(slot);

      const pointer = touch ? await page.context().newCDPSession(page) : null;
      async function down(point: { x: number; y: number }) {
        if (pointer) await pointer.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
        else {
          await page.mouse.move(point.x, point.y);
          await page.mouse.down();
        }
      }
      async function move(point: { x: number; y: number }) {
        if (pointer) await pointer.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point] });
        else await page.mouse.move(point.x, point.y, { steps: 4 });
      }
      async function release() {
        if (pointer) await pointer.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        else await page.mouse.up();
      }

      await down(await center(wrongTile));
      await move(target);
      await expect(ghost).toBeVisible();
      await expect(wrongTile).toBeVisible();
      await move({ x: target.x, y: target.y + 110 });
      await release();
      await expect(ghost).toBeHidden();
      await expect(wrongTile).toBeVisible();

      await down(await center(wrongTile));
      await move(target);
      await expect(ghost).toBeVisible();
      await expect(wrongTile).toBeVisible();
      await release();
      await expect(ghost).toBeHidden();
      await expect(wrongTile).toBeHidden();
      await expect(slot).toBeEmpty();

      await down(await center(game.getByText(answer, { exact: true })));
      await move(target);
      await release();
      await expect(slot).toHaveText(answer);
    });
  });
}
