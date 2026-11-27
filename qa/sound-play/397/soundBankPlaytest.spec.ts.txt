import { test, expect, type Page, type Locator } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { openSoundPicker } from './helpers/soundMenu';

type Task = { id: string; spokenPrompt: string; answer: string; options: string[] };
type Bank = { mode: string; category: {id: string; label: string}; tasks: Task[] };
const sources = [
  ['sv-rhyme-private-playtest-20261127.json', 41],
  ['sv-ending-playtest-20261127.json', 98],
  ['sv-oddOnset-playtest-20261127.json', 97],
] as const;
const norm = (value: string) => value.normalize('NFC').trim().toLocaleLowerCase('sv-SE');
const key = (values: string[]) => values.map(norm).sort().join('|');

async function hear(page: Page, button: Locator) {
  await page.evaluate(() => { (window as any).__qaSoundSpeech.length = 0; });
  await button.click();
  await expect.poll(() => page.evaluate(() => (window as any).__qaSoundSpeech.length)).toBeGreaterThan(0);
  return page.evaluate(() => (window as any).__qaSoundSpeech.at(-1) as string);
}

for (const [file, count] of sources) {
  test('registered probe bank: menu, actual cue, wrong/right answer and next: ' + file, async ({page}) => {
    const bank: Bank = JSON.parse(readFileSync('src/content/soundPlay/approved-banks/' + file, 'utf8'));
    expect(bank.tasks).toHaveLength(count);
    expect(new Set(bank.tasks.map(task => task.id)).size).toBe(count);
    await page.addInitScript(() => {
      localStorage.setItem('blomkampen.audioIntroSeen','1');
      localStorage.setItem('blomkampen.hideSizeText','1');
      localStorage.setItem('blomkampen.audioMuted','0');
      // Record the actual cue delivered to the browser's TTS interface.
      // No claim about native audio/voice quality is made by this fixture.
      const spoken: string[] = [];
      (window as any).__qaSoundSpeech = spoken;
      class FakeUtterance {
        text: string;
        onstart?: () => void;
        onend?: () => void;
        constructor(text: string) { this.text = text; }
      }
      Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: FakeUtterance });
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
        getVoices: () => [{ lang:'sv-SE', name:'QA Swedish', localService:true, default:true }],
        speak: (utterance: FakeUtterance) => { spoken.push(utterance.text); utterance.onstart?.(); utterance.onend?.(); },
        cancel() {}, addEventListener() {}, removeEventListener() {},
      }});
    });
    await page.goto('/?lang=sv&entry=legacy.sv.0000');
    await openSoundPicker(page, 'sv');
    const category = page.locator('[data-practice-category="' + bank.category.id + '"]');
    await expect(category).toHaveText(bank.category.label);
    await category.click();
    const game = page.locator('[data-sound-play]');
    await expect(game).toBeVisible();
    await expect(game).toHaveAttribute('lang','sv');
    await expect(game).toHaveAttribute('data-answer-kind','pictures');
    const cards = game.locator('.sound-play-picture-card');
    const next = game.getByRole('button', {name:'Nästa', exact:true});
    const feedback = game.locator('.sound-play-compact-actions [role="status"]');
    let previousId: string | undefined;
    for (let round = 0; round < 2; round++) {
      await expect(cards).toHaveCount(3);
      await expect(next).toBeVisible();
      await expect(next).toBeEnabled();
      const challenge = bank.mode === 'oddOnset';
      const cue = await hear(page, game.getByRole('button', {name:challenge?'Hör orden':'Hör ordet',exact:true}));
      let options: string[];
      if (challenge) {
        // Cue is the three actual shuffled picture names, optionally preceded by the instruction.
        options = cue.split('…').slice(-3).map(norm);
      } else {
        options = await cards.evaluateAll(elements => elements.map(el => el.getAttribute('aria-label') || ''));
      }
      const task = bank.tasks.find(t => key(t.options) === key(options) &&
        (challenge || norm(cue) === norm(t.spokenPrompt) || norm(cue).endsWith('… ' + norm(t.spokenPrompt))));
      expect(task, 'actual cue and picture set must match the registered source bank').toBeDefined();
      expect(task!.id).not.toBe(previousId);
      previousId = task!.id;
      if (challenge) {
        // Independently verify the correspondence between spoken order and visible cards.
        for (let i=0;i<3;i++) {
          const word = await hear(page, game.locator('.sound-play-picture-replay').nth(i));
          expect(norm(word)).toBe(options[i]);
        }
      }
      const correct = options.findIndex(option => norm(option) === norm(task!.answer));
      expect(correct).toBeGreaterThanOrEqual(0);
      if (round === 0) {
        await cards.nth((correct+1)%3).click();
        await expect(feedback).toBeVisible();
        await expect(cards.nth(correct)).toBeEnabled();
        await expect(cards.locator('xpath=self::*[contains(@aria-label,", rätt svar")]')).toHaveCount(0);
      }
      await cards.nth(correct).click();
      await expect(feedback).toContainText('Rätt!');
      await expect(cards.nth(correct)).toBeDisabled();
      await expect(cards.nth(correct)).toHaveAttribute('aria-label', new RegExp('^' + task!.answer.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + ', rätt svar$', 'i'));
      await expect(game.locator('.sound-play-picture-card[aria-label$=", rätt svar"]')).toHaveCount(1);
      console.log('verified actual probe task', bank.mode, task!.id, task!.answer);
      if (round === 0) {
        await next.click();
        await expect(cards.first()).toBeEnabled();
        await expect(feedback).toBeHidden();
      }
    }
  });
}
