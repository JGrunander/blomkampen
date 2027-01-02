import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

type Task = { id: string; spokenPrompt: string; answer: number; answerUnits: string[] };
type Spoken = { text: string; lang: string; sha256?: string };
// A recording is found by its text without regard to capitals, as in the game.
const normal = (text: string) => text.normalize('NFC').trim().replace(/[.!?]+$/u, '').trimEnd().toLocaleLowerCase('sv');
// The published game plays approved recordings. The list says which text each one reads, by its exact SHA-256.
const recordings = new Map<string, Spoken>((JSON.parse(readFileSync('content/audio/private-audio.json', 'utf8')) as
  {sources:{files:{sha256:string; text?:string; language?:string}[]}[]}).sources.flatMap(source => source.files)
  .map(file => [file.sha256, {text:file.text ?? '', lang:file.language === 'sv' ? 'sv-SE' : file.language ?? ''}]));
const spokenCalls = async (page: Page) => (await page.evaluate(() => (window as unknown as { __qaCountSpoken: Spoken[] }).__qaCountSpoken))
  .map(call => call.sha256 === undefined ? call : recordings.get(call.sha256) ?? {text:'', lang:''});
// The question and the word may be two recordings, one after the other.
const justHeard = (calls: Spoken[], text: string) => [1, 2].some(parts =>
  normal(calls.slice(-parts).map(call => call.text).join(' … ')) === normal(text));
const readBank = (mode:'sentence'|'syllables',start:number,end:number): Task[] => JSON.parse(readFileSync(
  'src/content/soundPlay/sv-'+mode+'-reviewed.json', 'utf8'
)).slice(start,end).map((row: {id:string; spokenText:string; correctCount:number; spokenUnits:string[]}) => ({
  id:row.id, spokenPrompt:row.spokenText, answer:row.correctCount, answerUnits:row.spokenUnits,
}));

for (const group of [{label:'first five',mode:'sentence',start:0,end:5,random:0.0073},{label:'next ten',mode:'sentence',start:5,end:15,random:0.007},{label:'next twenty-five',mode:'sentence',start:15,end:40,random:0.0059},{label:'next fifty',mode:'sentence',start:40,end:90,random:0.005},{label:'first five syllables',mode:'syllables',start:0,end:5,random:0.007093},{label:'next ten syllables',mode:'syllables',start:5,end:15,random:0.006623},{label:'remaining syllables two',mode:'syllables',start:15,end:25,random:0.00645},{label:'remaining syllables three',mode:'syllables',start:25,end:42,random:0.0059},{label:'remaining syllables four',mode:'syllables',start:42,end:51,random:0.00535},{label:'reviewed sentence final nine',mode:'sentence',start:90,end:99,random:1/225.5},{label:'next syllables two',mode:'syllables',start:51,end:71,random:1/198.5},{label:'next syllables three',mode:'syllables',start:71,end:90,random:1/218.5},{label:'next syllables four',mode:'syllables',start:90,end:100,random:1/232.5},{label:'remaining sentences early',mode:'sentence',start:99,end:249,random:1/300.5},{label:'remaining sentences middle',mode:'sentence',start:249,end:399,random:1/450.5},{label:'remaining sentences late',mode:'sentence',start:399,end:499,random:1/600.5},{label:'corrected sentence 071',mode:'sentence',start:70,end:71,random:1/202.5},{label:'corrected sentence 315',mode:'sentence',start:313,end:314,random:1/445.5},{label:'corrected sentence 099',mode:'sentence',start:499,end:500,random:1/631.5},{label:'remaining clap early',mode:'syllables',start:100,end:230,random:1/300.5},{label:'remaining clap middle',mode:'syllables',start:230,end:360,random:1/430.5},{label:'remaining clap late',mode:'syllables',start:360,end:494,random:1/566.5},{label:'reviewed syllable 188',mode:'syllables',start:494,end:495,random:1/632.5},{label:'reviewed syllable 326',mode:'syllables',start:495,end:496,random:1/633.5},{label:'reviewed syllable 354',mode:'syllables',start:496,end:497,random:1/634.5}] as const) {
const mode = group.mode;
for (const route of ['/?lang=sv', '/dela/spraklekar?lang=sv']) {
  test(group.label+' activated Swedish '+(mode==='sentence'?'sentences':'syllables')+': Hear, facit and Next on '+route, async ({page}) => {
      test.setTimeout(65000);
      const tasks = readBank(mode,group.start,group.end);
      await page.addInitScript((random) => {
        // The menus follow the visitor's country, and the published game is tested from a computer outside Sweden.
        localStorage.setItem('blomkampen.menuLanguage','sv');
        localStorage.setItem('blomkampen.audioIntroSeen','1');
        localStorage.setItem('blomkampen.audioMuted','0');
        localStorage.setItem('blomkampen.hideSizeText','1');
        // Deterministic shuffle of the actual existing sentence bank; no queue injection.
        // No temporary bank, injected question, or mocked game queue.
        Math.random = () => random;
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
        // A recording is cut out of its file and played as a blob, after a short silence (data:) that starts the player.
        // Without recordings (the ordinary QA) neither occurs, and other sounds are played as usual.
        const play = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function () {
          if (this.src.startsWith('data:')) return Promise.resolve();
          if (!this.src.startsWith('blob:')) return play.call(this);
          const call: Spoken = {text:'', lang:'', sha256:''};
          calls.push(call);
          void fetch(this.src).then(answer => answer.arrayBuffer()).then(bytes => crypto.subtle.digest('SHA-256', bytes)).then(hash => {
            call.sha256 = [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, '0')).join('');
            this.dispatchEvent(new Event('ended'));
          });
          return Promise.resolve();
        };
        Object.defineProperty(window, 'speechSynthesis', { configurable:true, value:synth });
        Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable:true, value:TestUtterance });
      }, group.random);
      await page.goto(route);
      if (route.startsWith('/?')) await page.locator('[data-start-game="sound"]').click();
      const sound = page.locator('[data-sound-play]');
      // The first visit after a release fetches everything anew, from another continent.
      await expect(sound).toBeVisible({timeout:20000});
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
      const heading = mode==='sentence'?'Hur många ord hör du?':'Hur många stavelser hör du?';
      await expect(sound.getByRole('heading',{name:heading,exact:true})).toBeVisible();
      const identify = (speech?: Spoken) => tasks.find(t => speech?.lang === 'sv-SE' &&
        (normal(speech.text) === normal(t.spokenPrompt) || normal(speech.text).endsWith(' … '+normal(t.spokenPrompt))));
      await expect.poll(async () => Boolean(identify((await spokenCalls(page)).at(-1)))).toBe(true);
      const task = identify((await spokenCalls(page)).at(-1))!;
      // Independent reviewed manifest, not an expectation derived from the runtime.
      if (group.label === 'corrected sentence 099' || group.label === 'remaining clap late' || group.label === 'reviewed syllable 188' || group.label === 'reviewed syllable 326' || group.label === 'reviewed syllable 354') {
        const approvedIds = readBank(mode, 0, Number.MAX_SAFE_INTEGER).map(row => row.id);
        expect(new Set(approvedIds).size).toBe(approvedIds.length);
        const deckIds = (await sound.getAttribute('data-oral-task-ids') ?? '').split(/\s+/).filter(Boolean);
        expect(new Set(deckIds).size).toBe(deckIds.length);
        expect(approvedIds.filter(id => !deckIds.includes(id))).toEqual([]);
        expect(deckIds.filter(id => id === task.id)).toHaveLength(1);
        console.log('Verified '+approvedIds.length+' independent reviewed '+mode+' IDs on '+route);
      }
      const reveal = sound.getByTestId('sound-play-revealed-answer');
      await expect(reveal).toHaveCount(0);
      const beforeReplay = (await spokenCalls(page)).length;
      await sound.getByRole('button',{name:mode==='sentence'?'Hör meningen':'Hör ordet',exact:true}).click();
      await expect.poll(async () => (await spokenCalls(page)).length).toBeGreaterThan(beforeReplay);
      await expect.poll(async () => justHeard(await spokenCalls(page), heading+' … '+task.spokenPrompt)).toBe(true);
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
      const unit = mode==='sentence'?'ord':task.answer===1?'stavelse':'stavelser';
      await expect(reveal.locator('strong')).toHaveText(task.answer+' '+unit);
      for (const part of new Set(task.answerUnits)) {
        const occurrences = task.answerUnits.filter(unit => unit === part).length;
        const matches = reveal.getByText(part, {exact:true});
        await expect(matches).toHaveCount(occurrences);
        for (let i=0; i<occurrences; i++) await expect(matches.nth(i)).toBeVisible();
      }
      const beforeNext = (await spokenCalls(page)).length;
      await sound.getByRole('button',{name:'Nästa',exact:true}).click();
      await expect(reveal).toHaveCount(0);
      await expect(sound.locator('.sound-play-count-value')).toContainText('0 gånger');
      await expect.poll(async () => (await spokenCalls(page)).length).toBeGreaterThan(beforeNext);
      await expect.poll(async () => !['', normal(task.spokenPrompt)].includes(normal((await spokenCalls(page)).at(-1)?.text ?? ''))).toBe(true);
      console.log('QA bank task '+task.id+' on '+route+' passed real UI with captured speech request');
  });
}

}
