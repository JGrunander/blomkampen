import { test, expect } from '@playwright/test';

type Typography = { normal: number; wide: number; compact: number; wrapped: boolean };
const plan = process.env.QA_IMPACT_PLAN ? JSON.parse(process.env.QA_IMPACT_PLAN) : null;
const side = process.env.QA_IMPACT_SIDE === 'before' ? 'before' : 'after';
const typography: Typography | undefined = plan?.scope === 'picture-label-css' ? plan.typography[side] : undefined;

for (const route of ['/?lang=sv', '/dela/spraklekar?lang=sv']) {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 820, height: 1180 },
    { width: 1180, height: 820 },
    { width: 1440, height: 900 },
  ]) {
    test(`picture labels ${route} at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.addInitScript(() => {
        localStorage.setItem('blomkampen.audioIntroSeen', '1');
        localStorage.setItem('blomkampen.audioMuted', '1');
        localStorage.setItem('blomkampen.hideSizeText', '1');
        Math.random = () => 0.04;
      });
      await page.goto(route);
      if (route.startsWith('/?')) await page.locator('[data-start-game="sound"]').click();
      const sound = page.locator('[data-sound-play]');
      await expect(sound).toBeVisible();
      const settings = page.getByRole('button', { name: 'Spelinställningar' });
      if (await settings.getAttribute('aria-expanded') !== 'true') await settings.click();
      await page.locator('[data-game-settings-overlay]').getByRole('button', { name: 'Välj träning', exact: true }).click();
      await page.getByRole('dialog').locator('[data-practice-mode="rhyme"]').click();
      await expect(sound).toHaveAttribute('lang', 'sv');
      await expect(sound).toHaveAttribute('data-answer-kind', 'pictures');
      const cards = sound.locator('.sound-play-picture-card');
      await expect(cards).toHaveCount(3);
      for (const card of await cards.all()) {
        const label = card.locator('.sound-picture-label');
        await expect(card).toBeVisible();
        await expect(card).toBeEnabled();
        await expect(label).toBeVisible();
        await expect(label.locator('.sound-picture-label-text')).not.toBeEmpty();
        await expect.poll(async () => label.evaluate(element => {
          const text = element.querySelector<HTMLElement>('.sound-picture-label-text')!;
          const owner = element.closest<HTMLElement>('[data-sound-play]')!;
          const ownerStyle = getComputedStyle(owner);
          const root = parseFloat(getComputedStyle(document.documentElement).fontSize);
          const rootWidth = owner.clientWidth - parseFloat(ownerStyle.paddingLeft) - parseFloat(ownerStyle.paddingRight);
          const normal = parseFloat(getComputedStyle(element).fontSize);
          const textSize = parseFloat(getComputedStyle(text).fontSize);
          const compact = element.getAttribute('data-compact') === 'true';
          const box = element.getBoundingClientRect();
          const card = element.closest('button')!.getBoundingClientRect();
          return { root, wide: rootWidth >= 25 * root, normal, textSize, compact,
            inCard: box.left >= card.left - 1 && box.right <= card.right + 1,
            wrap: getComputedStyle(text).whiteSpace, syllables: text.children.length,
            textFits: [...text.children].every(child => {
              const r=child.getBoundingClientRect();
              return r.left >= box.left - 1 && r.right <= box.right + 1;
            }) };
        }).then(m => {
          if (!Number.isFinite(m.normal) || !m.inCard || m.normal <= 0 || m.textSize <= 0) return false;
          if (!typography) return true; // Full QA uses the exact app's own design.
          const expected = (m.wide ? typography.wide : typography.normal) * m.root;
          const compact = m.compact ? typography.compact : 0;
          if (Math.abs(m.normal - expected) > 0.1 || Math.abs(m.textSize - (expected - compact)) > 0.1) return false;
          if (m.syllables > 1 && m.wrap !== (m.compact && typography.wrapped ? 'normal' : 'nowrap')) return false;
          return side === 'before' || m.textFits; // Do not conceal a new clipping regression.
        }), { message: 'Actual rendered label matches the exact CSS plan and remains inside the card' }).toBe(true);
      }
      await expect(sound.getByRole('button', { name: 'Hör ordet', exact: true })).toBeVisible();
      await expect(sound.getByRole('button', { name: 'Nästa', exact: true })).toBeVisible();
    });
  }
}
