import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

type Task = { id: string; spokenPrompt: string; answer: number; answerUnits: string[] };
type Spoken = { text: string; lang: string };
const modes = ['sentence', 'syllables'] as const;
const normal = (text: string) => text.normalize('NFC').trim().replace(/[.!?]+$/u, '').trimEnd();
const spokenCalls = (page: Page) => page.evaluate(() => (window as unknown as { __qaCountSpoken: Spoken[] }).__qaCountSpoken);
const readBank = (mode: typeof modes[number]): Task[] => JSON.parse(readFileSync(
  'docs/content-review/sound-play-pending/sv-'+mode+'-registry-prep-20261126.json', 'utf8'
)).tasks.slice(0,10);

for (const route of ['/?lang=sv', '/dela/spraklekar?lang=sv']) {
  for (const mode of modes) {
    test('temporary Swedish '+mode+' bank: Hear, facit and Next on '+route, async ({page}) => {
      const tasks = readBank(mode);
      await page.addInitScript(() => {
        localStorage.setItem('blomkampen.audioIntroSeen','1');
        localStorage.setItem('blomkampen.audioMuted','0');
        localStorage.setItem('blomkampen.hideSizeText','1');
        // Real deck algorithm, reproducible shuffle. For the expected 142/148
        // unique rounds this brings one of the ten appended fixtures to the front.
        Math.random = () => 0.0071;
        const calls: Spoken[] = [];
        Object.defineProperty(window, '__qaCountSpoken', {value:calls});
        const voice = {lang:'sv-SE', name:'QA Swedish voice', localService:true, default:true, voiceURI:'qa-sv'};
        class TestUtterance {
          text: string;
          lang = '';
          onstart?: () => void;
          onend?: () => void;
          constructor(text: string) { this.text = text; }
        }
        // Capture the app's real Web Speech API request, not audible native speech.
        const synth = new EventTarget();
        Object.assign(synth, {
          getVoices: () => [voice],
          cancel: () => {},
          speak: (utterance: TestUtterance) => {
            calls.push({text:utterance.text, lang:utterance.lang});
            utterance.onstart?.();
            utterance.onend?.();
          },
        });
        Object.defineProperty(window, 'speechSynthesis', { configurable:true, value:synth });
        Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable:true, value:TestUtterance });
      });
      await page.goto(route);
      if (route.startsWith('/?')) await page.locator('[data-start-game="sound"]').click();
      const sound = page.locator('[data-sound-play]');
      await expect(sound).toBeVisible();
      const settings = page.getByRole('button', {name:'Spelinställningar'});
      await expect(settings).toBeVisible();
      if (await settings.getAttribute('aria-expanded') !== 'true') await settings.click();
      const picker = page.locator('[data-game-settings-overlay]').getByRole('button',{name:'Välj träning',exact:true});
      await expect(picker).toBeVisible();
      await picker.click();
      const exercise = page.getByRole('dialog').locator('[data-practice-mode="'+mode+'"]');
      await expect(exercise).toBeVisible();
      await exercise.click();
      await expect(sound).toHaveAttribute('lang','sv');
      await expect(sound).toHaveAttribute('data-answer-kind','count');
      const heading = mode === 'sentence' ? 'Hur många ord hör du?' : 'Hur många stavelser hör du?';
      await expect(sound.getByRole('heading',{name:heading,exact:true})).toBeVisible();
      const identify = (speech?: Spoken) => tasks.find(t => speech?.lang === 'sv-SE' &&
        (normal(speech.text) === normal(t.spokenPrompt) || normal(speech.text).endsWith(' … '+normal(t.spokenPrompt))));
      await expect.poll(async () => Boolean(identify((await spokenCalls(page)).at(-1)))).toBe(true);
      const task = identify((await spokenCalls(page)).at(-1))!;
      const reveal = sound.getByTestId('sound-play-revealed-answer');
      await expect(reveal).toHaveCount(0);
      const beforeReplay = (await spokenCalls(page)).length;
      await sound.getByRole('button',{name:mode === 'sentence' ? 'Hör meningen' : 'Hör ordet',exact:true}).click();
      await expect.poll(async () => (await spokenCalls(page)).length).toBeGreaterThan(beforeReplay);
      await expect.poll(async () => normal((await spokenCalls(page)).at(-1)?.text ?? '')).toBe(normal(task.spokenPrompt));
      const tap = sound.locator('.sound-play-count-tap');
      const check = sound.getByRole('button',{name:'Kolla svaret',exact:true});
      const wrong = task.answer === 1 ? 2 : 1;
      for(let i=0;i<wrong;i++) await tap.click();
      await check.click();
      await expect(sound.getByText('Försök igen!',{exact:true})).toBeVisible();
      await expect(reveal).toHaveCount(0);
      await expect(sound.locator('.sound-play-count-value')).toContainText('0 gånger');
      for(let i=0;i<task.answer;i++) await tap.click();
      await check.click();
      await expect(reveal).toBeVisible();
      const unit = mode === 'sentence' ? 'ord' : task.answer === 1 ? 'stavelse' : 'stavelser';
      await expect(reveal.locator('strong')).toHaveText(task.answer+' '+unit);
      for(const part of task.answerUnits) await expect(reveal.getByText(part,{exact:true})).toBeVisible();
      const beforeNext = (await spokenCalls(page)).length;
      await sound.getByRole('button',{name:'Nästa',exact:true}).click();
      await expect(reveal).toHaveCount(0);
      await expect(sound.locator('.sound-play-count-value')).toContainText('0 gånger');
      await expect.poll(async () => (await spokenCalls(page)).length).toBeGreaterThan(beforeNext);
      await expect.poll(async () => normal((await spokenCalls(page)).at(-1)?.text ?? '')).not.toBe(normal(task.spokenPrompt));
      console.log('QA bank task '+task.id+' on '+route+' passed real UI with captured speech request');
    });
  }
}
