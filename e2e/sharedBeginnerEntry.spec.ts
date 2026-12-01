import { test, expect } from '@playwright/test';
import { beginnerSwedishWords } from '../src/content/beginnerWords';

// Real application routes, explicit no-voice scenario; not audible TTS acceptance.
for (const path of ['/', '/dela']) {
  test(`Swedish beginner Easy: ${path} start, replay fallback, undo, answer, next`, async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route('https://ipapi.co/json/', route => route.fulfill({
      json: { country_code: 'SE' }, headers: { 'Access-Control-Allow-Origin': '*' },
    }));
    await page.addInitScript(() => {
      localStorage.setItem('blomkampen.audioIntroSeen', '1');
      localStorage.setItem('blomkampen.hideSizeText', '1');
      localStorage.setItem('blomkampen.audioMuted', '0');
      Object.defineProperty(window.speechSynthesis, 'getVoices', { value: () => [] });
    });
    await page.goto(path + '?lang=sv');
    await page.locator('[data-start-game="sound"]').click();
    await expect(page.locator('.word-game-shell')).toHaveAttribute('data-game-mode', 'sound');
    const mode = page.locator('[data-practice-mode="beginner"]');
    if (!await mode.isVisible()) {
      const settings = page.locator('[data-game-settings-overlay]');
      if (!await settings.isVisible()) {
        await settings.locator('..').locator('button[aria-expanded]').first().click();
      }
      await expect(settings).toBeVisible();
      await settings.locator('.bornholm-mode-trigger').click();
    }
    await mode.click();
    const game = page.locator('[data-beginner-play]');
    await expect(game).toHaveAttribute('lang', 'sv');
    const clue = game.locator('.beginner-hint p').first();
    const wells = game.locator('.word-letter-well');
    const key = (letter: string) => game.locator('[data-game-keyboard]').getByRole('button', { name: letter, exact: true });
    const readWord = async () => {
      const text = (await clue.innerText()).trim();
      const entry = beginnerSwedishWords.find(row => row.clue === text);
      expect(entry, 'visible clue belongs to the reviewed Swedish bank').toBeDefined();
      return entry!.word;
    };
    const first = await readWord();
    await expect(wells).toHaveCount(3);
    await expect(wells).toHaveText([first[0], '?', '?']);
    await expect(game.locator('.word-letter-well--filled')).toHaveCount(1);
    const letters = game.locator('[data-game-keyboard] button[aria-label]').filter({ hasText: /^[A-ZÅÄÖ]$/ });
    await expect(letters).toHaveCount(5);
    for (const letter of first) await expect(key(letter)).toBeVisible();
    await expect(key(first[0])).toBeDisabled();

    await game.getByRole('button', { name: 'Hör ledtråden', exact: true }).click();
    await expect(game.getByRole('alert')).toContainText('Ledtråden kunde inte läsas upp');
    const choices = await letters.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-label')!));
    const wrong = choices.find(letter => !first.includes(letter))!;
    await key(wrong).click();
    await expect(game.getByLabel('1 fel av två möjliga')).toBeVisible();
    await expect(wells).toHaveText([first[0], '?', '?']);
    await game.getByRole('button', { name: 'Nytt ord', exact: true }).click();
    // Undo expires after three seconds; click before slower assertions.
    await game.getByRole('button', { name: 'Ångra', exact: true }).click();
    expect(await readWord()).toBe(first);
    await expect(game.getByLabel('1 fel av två möjliga')).toBeVisible();
    await expect(key(wrong)).toBeDisabled();
    await expect(wells).toHaveText([first[0], '?', '?']);

    await key(first[1]).click();
    await expect(wells).toHaveText([first[0], first[1], '?']);
    await key(first[2]).click();
    const result = page.getByRole('dialog');
    await expect(result.getByText(first, { exact: true })).toBeVisible();
    await result.getByRole('button', { name: 'Nästa', exact: true }).click();
    await expect(result).toHaveCount(0);
    const next = await readWord();
    expect(next).not.toBe(first);
    await expect(wells).toHaveText([next[0], '?', '?']);
    await expect(game.getByLabel('0 fel av två möjliga')).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
    expect(new URL(page.url()).pathname).toBe(path);
  });
}
