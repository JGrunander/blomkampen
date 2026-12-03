import { expect, test } from '@playwright/test';

const cases = [
  { route: '/?lang=sv&entry=math.cardinal.3.sv', category: 'Räkna – talord', id: 'math-cardinals', wordClass: 'Räkneord' },
  { route: '/?lang=sv&entry=wordclass.20261101.sv.adverb.000.0', category: 'Ordklasser i meningar', id: 'practice-wordclasses', wordClass: 'Adverb' },
  { route: '/dela/alla-ord?lang=sv&category=math-cardinals', category: 'Räkna – talord', id: 'math-cardinals', wordClass: 'Räkneord' },
];

for (const example of cases) {
  for (const viewport of [{ width: 1024, height: 768 }, { width: 390, height: 844 }]) {
    test(`clue art and the grammatical word class stay in their own places on ${example.route} at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.addInitScript(() => localStorage.setItem('blomkampen.audioIntroSeen', '1'));
      await page.goto(example.route);

      const card = page.locator('.game-hint-card');
      const category = card.locator('.hint-category-label');
      const illustration = category.locator(`[data-clue-category-art="${example.id}"]`);
      await expect(category).toHaveText(example.category);
      await expect(illustration).toBeVisible();
      await expect(page.getByTestId('flower-word-class')).toHaveText(example.wordClass);
      await expect(card.getByRole('button', {name: 'Hör ledtråden'})).toBeVisible();

      const positions = await category.evaluate(node => {
        const art = node.querySelector('svg')!.getBoundingClientRect();
        const label = node.querySelector(':scope > span')!;
        const firstText = [...label.childNodes].find(child => child.nodeType === Node.TEXT_NODE && child.textContent?.trim())!;
        const range = document.createRange();
        range.setStart(firstText, 0);
        range.setEnd(firstText, 1);
        return { artRight: art.right, textLeft: range.getBoundingClientRect().left };
      });
      expect(positions.artRight).toBeLessThan(positions.textLeft);
      expect(await page.evaluate(async () => {
        const atlas = new Image();
        atlas.src = '/category-icons/clue-bank-v1.webp';
        await atlas.decode();
        return [atlas.naturalWidth, atlas.naturalHeight];
      })).toEqual([512, 448]);
    });
  }
}
