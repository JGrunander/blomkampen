import { expect, test } from '@playwright/test';

// The menus follow the visitor's country, and the published game is tested from a computer outside Sweden.
test.beforeEach(({ page }) => page.addInitScript(() => localStorage.setItem('blomkampen.menuLanguage', 'sv')));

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
      const prefix = card.locator('.hint-category-prefix');
      const category = card.locator('.hint-category-label');
      const illustration = category.locator(`[data-clue-category-art="${example.id}"]`);
      const divider = prefix.locator(':scope > [aria-hidden="true"]');
      // The first visit to the published game loads every file, which can take more than five seconds.
      await expect(category).toHaveText(example.category, { timeout: 25_000 });
      await expect(illustration).toBeVisible();
      await expect(divider).toHaveCount(1);
      if (viewport.width >= 768) {
        await expect(divider).toBeVisible();
      } else {
        await expect(divider).toBeHidden();
      }
      await expect(page.getByTestId('flower-word-class')).toHaveText(example.wordClass);
      await expect(card.getByRole('button', {name: 'Hör ledtråden'})).toBeVisible();

      const presentation = await prefix.evaluate(node => {
        const styledLabel = node.querySelector('.hint-category-label > span') as HTMLElement;
        const dividerNode = node.querySelector(':scope > [aria-hidden="true"]') as HTMLElement;
        const clue = node.parentElement!.querySelector('.hint-clue-text') as HTMLElement;
        const style = getComputedStyle(styledLabel);
        const dividerStyle = getComputedStyle(dividerNode);
        return {
          color: style.color,
          fontWeight: style.fontWeight,
          dividerDisplay: dividerStyle.display,
          dividerBorder: dividerStyle.borderInlineStartWidth,
          categoryBeforeDivider: Boolean(styledLabel.compareDocumentPosition(dividerNode) & Node.DOCUMENT_POSITION_FOLLOWING),
          dividerBeforeClue: Boolean(dividerNode.compareDocumentPosition(clue) & Node.DOCUMENT_POSITION_FOLLOWING),
        };
      });
      expect(presentation.color).toBe('rgb(23, 109, 105)');
      expect(Number(presentation.fontWeight)).toBeGreaterThanOrEqual(800);
      expect(presentation.dividerDisplay).toBe(viewport.width >= 768 ? 'inline-block' : 'none');
      expect(parseFloat(presentation.dividerBorder)).toBeGreaterThan(0);
      expect(presentation.categoryBeforeDivider).toBe(true);
      expect(presentation.dividerBeforeClue).toBe(true);

      if (viewport.width === 1024 && example.id === 'math-cardinals') {
        expect((await card.boundingBox())!.width).toBeLessThan(720);
      }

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
