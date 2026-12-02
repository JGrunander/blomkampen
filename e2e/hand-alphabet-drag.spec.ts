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
      await page.getByRole('button', { name: /Dra & Släpp/ }).click();
      const instruction = page.getByText(/Håll inne och dra bokstaven/);
      const game = instruction.locator('..');
      const wrongTile = game.getByText(wrong, { exact: true });
      const slot = game.locator('[data-sign-round-answer] > div').first();
      const ghost = page.locator('.fixed.pointer-events-none').getByText(wrong, { exact: true });
      await expect(slot).toBeVisible();

      async function slotCenter() {
        const bounds = await slot.boundingBox();
        if (!bounds) throw new Error('The answer slot has no bounds');
        return { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
      }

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
      async function dragWrongLetterOverSlot() {
        await down(await center(wrongTile));
        await expect(ghost).toBeVisible();
        const target = await slotCenter();
        await move(target);
        await expect.poll(async () => {
          const box = await ghost.boundingBox({ timeout: 500 });
          return box ? Math.hypot(box.x + box.width / 2 - target.x, box.y + box.height / 2 - target.y) : Infinity;
        }).toBeLessThan(3);
        await expect(wrongTile).toBeVisible();
        return target;
      }

      const target = await dragWrongLetterOverSlot();
      await move({ x: target.x, y: target.y + 110 });
      await release();
      await expect(ghost).toBeHidden();
      await expect(wrongTile).toBeVisible();

      await dragWrongLetterOverSlot();
      await release();
      await expect(ghost).toBeHidden();
      await expect(wrongTile).toBeVisible();
      await expect(wrongTile).toHaveClass(/cursor-not-allowed/);
      await down(await center(wrongTile));
      await expect(ghost).toBeHidden();
      await release();
      await expect(slot).toBeEmpty();

      await down(await center(game.getByText(answer, { exact: true })));
      await move(await slotCenter());
      await release();
      await expect(slot).toHaveText(answer);
    });
  });
}
