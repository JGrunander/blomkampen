import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

type Task = { id: string; spokenPrompt: string; answer: number; answerUnits: string[] };
type Spoken = { text: string; lang: string };
const normal = (text: string) => text.normalize('NFC').trim().replace(/[.!?]+$/u, '').trimEnd();
const spokenCalls = (page: Page) => page.evaluate(() => (window as unknown as { __qaCountSpoken: Spoken[] }).__qaCountSpoken);
const readBank = (mode:'sentence'|'syllables'): Task[] => JSON.parse(readFileSync('src/content/soundPlay/fi-'+mode+'-reviewed.json','utf8'));
for(const group of [{label:'reviewed Finnish sentences',mode:'sentence',total:384,random:0.0027},{label:'reviewed Finnish syllables',mode:'syllables',total:286,random:0.0035}] as const) {
const mode = group.mode;
for (const route of ['/?lang=fi', '/dela/spraklekar?lang=fi']) {
  test(group.label+' activated Finnish '+(mode==='sentence'?'sentences':'syllables')+': Hear, facit and Next on '+route, async ({page}) => {
      test.setTimeout(65000);
      const tasks = readBank(mode);
      await page.addInitScript((random) => {
        localStorage.setItem('blomkampen.audioIntroSeen','1');
        localStorage.setItem('blomkampen.audioMuted','0');
        localStorage.setItem('blomkampen.hideSizeText','1');
        // Deterministic shuffle of the actual existing sentence bank; no queue injection.
        // No temporary bank, injected question, or mocked game queue.
        Math.random = () => random;
        const calls: Spoken[] = [];
        Object.defineProperty(window, '__qaCountSpoken', {value:calls});
        const voice = {lang:'fi-FI', name:'QA Finnish voice', localService:true, default:true, voiceURI:'qa-fi'};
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
      }, group.random);
      await page.goto(route);
      if (route.startsWith('/?')) await page.locator('[data-start-game="sound"]').click();
      const sound = page.locator('[data-sound-play]');
      await expect(sound).toBeVisible();
      const settings = page.locator('div:has(> [data-game-settings-overlay]) > button[aria-expanded]').first();
      await expect(settings).toBeVisible();
      if (await settings.getAttribute('aria-expanded') !== 'true') await settings.click();
      const picker = page.locator('[data-game-settings-overlay]').getByRole('button',{name:'Valitse harjoitus',exact:true});
      await expect(picker).toBeVisible();
      await picker.click();
      const exercise = page.getByRole('dialog').locator('[data-practice-mode="'+mode+'"]');
      await expect(exercise).toBeVisible();
      await exercise.click();
      await expect(sound).toHaveAttribute('lang','fi');
      await expect(sound).toHaveAttribute('data-answer-kind','count');
      await expect(sound).toHaveAttribute('data-round-count',String(group.total));
      const ids=(await sound.getAttribute('data-oral-task-ids'))?.trim().split(/\s+/u) ?? [];
      expect(ids.sort()).toEqual(tasks.map(t=>t.id).sort());
      const heading = mode==='sentence'?'Kuinka monta sanaa kuulet?':'Kuinka monta tavua kuulet?';
      await expect(sound.getByRole('heading',{name:heading,exact:true})).toBeVisible();
      const identify = (speech?: Spoken) => tasks.find(t => speech?.lang === 'fi-FI' &&
        (normal(speech.text) === normal(t.spokenPrompt) || normal(speech.text).endsWith(' … '+normal(t.spokenPrompt))));
      await expect.poll(async () => {
        const speech = (await spokenCalls(page)).at(-1);
        return { matched: Boolean(identify(speech)), speech };
      }).toMatchObject({matched: true});
      const task = identify((await spokenCalls(page)).at(-1))!;
      const reveal = sound.getByTestId('sound-play-revealed-answer');
      await expect(reveal).toHaveCount(0);
      const beforeReplay = (await spokenCalls(page)).length;
      await sound.getByRole('button',{name:mode==='sentence'?'Kuuntele lause':'Kuuntele sana',exact:true}).click();
      await expect.poll(async () => (await spokenCalls(page)).length).toBeGreaterThan(beforeReplay);
      await expect.poll(async () => normal((await spokenCalls(page)).at(-1)?.text ?? '')).toBe(normal(heading+' … '+task.spokenPrompt));
      const tap = sound.locator('.sound-play-count-tap');
      const check = sound.getByRole('button',{name:'Tarkista vastaus',exact:true});
      const wrong = task.answer === 1 ? 2 : 1;
      for(let i=0;i<wrong;i++) await tap.click();
      await check.click();
      await expect(sound.getByText('Yritä uudelleen',{exact:true})).toBeVisible();
      await expect(reveal).toHaveCount(0);
      await expect(sound.locator('.sound-play-count-value')).toContainText('0 kertaa');
      for(let i=0;i<task.answer;i++) await tap.click();
      await check.click();
      await expect(reveal).toBeVisible();
      const unit = mode==='sentence'?(task.answer===1?'sana':'sanaa'):(task.answer===1?'tavu':'tavua');
      await expect(reveal.locator('strong')).toHaveText(task.answer+' '+unit);
      for(const part of task.answerUnits) await expect(reveal.getByText(part,{exact:true})).toBeVisible();
      const beforeNext = (await spokenCalls(page)).length;
      await sound.getByRole('button',{name:'Seuraava leikki',exact:true}).click();
      await expect(reveal).toHaveCount(0);
      await expect(sound.locator('.sound-play-count-value')).toContainText('0 kertaa');
      await expect.poll(async () => (await spokenCalls(page)).length).toBeGreaterThan(beforeNext);
      await expect.poll(async () => normal((await spokenCalls(page)).at(-1)?.text ?? '')).not.toBe(normal(task.spokenPrompt));
      console.log('QA bank task '+task.id+' on '+route+' passed real UI with captured speech request');
  });
}

}
