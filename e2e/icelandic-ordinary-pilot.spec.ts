import {expect, test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {isWordSeparator} from '../src/utils/letterInput';

type Level = 'easy'|'medium'|'hard';
type Hint = {hint:string;vagueHint:string};
type PilotRow = {entryId:string;answer:string;swedishId?:string;swedishAnswer?:string;level:Level;exerciseType:'vocabulary'|'grammar-completion';answerFormInstructions?:Partial<Record<'is'|'sv',string>>;swedishAnswerClue?:Hint;hints:Record<'is'|'sv',Hint>};
type WordLevels = {sv:Record<string,{level:Level}>};

type Speech = {text:string;lang:string};
const routes = ['/', '/dela/alla-ord'];
const devices = [{width:1280,height:800}, {width:1024,height:768}, {width:390,height:844}];
const publishedVocabularyCount = 477;
const previouslyVerifiedGrammarCount = 76;
const approvedFixtureGrammarIds = [
  'is.ordinary.292.01', 'is.ordinary.292.02', 'is.ordinary.292.03',
  'is.ordinary.293.01', 'is.ordinary.293.02', 'is.ordinary.293.03',
];
const approvedDoorPartGrammarIds = [
  'is.ordinary.297.01', 'is.ordinary.297.02', 'is.ordinary.299.01', 'is.ordinary.299.02',
];
const approvedShoeRackGrammarIds = ['is.ordinary.301.01', 'is.ordinary.301.02'];
const approvedCoatRackGrammarIds = ['is.ordinary.303.01', 'is.ordinary.304.01'];
const approvedHallStorageGrammarIds = ['is.ordinary.306.01', 'is.ordinary.308.01'];
const approvedGrammarIds = [...approvedFixtureGrammarIds, ...approvedDoorPartGrammarIds, ...approvedShoeRackGrammarIds, ...approvedCoatRackGrammarIds, ...approvedHallStorageGrammarIds];
const grammarRoundChecks = new Map([
  ['is.grammar.251.06', {answer:'SÓLBLÓM', prompt:'Tvö ___ blómstruðu við girðinguna í ágúst.', category:'Natur'}],
  ['is.ordinary.24.12', {answer:'GÚRKUR', prompt:'Í grænmetiskörfunni eru tvær ___.', category:'Mat'}],
]);

for (const route of routes) for (const viewport of devices) for (const wordsInIcelandic of [true,false]) {
  test(`Icelandic pilot ${route} ${viewport.width} ${wordsInIcelandic ? 'is-sv' : 'sv-is'}`, async ({page}) => {
    test.setTimeout(120_000);
    const bank:PilotRow[] = JSON.parse(readFileSync('src/content/icelandic-ordinary-pilot.json','utf8'));
    const levels:WordLevels = JSON.parse(readFileSync('src/content/word-levels.json','utf8'));
    const vocabulary = bank.filter(row => row.exerciseType === 'vocabulary');
    const grammar = bank.filter(row => row.exerciseType === 'grammar-completion');
    expect(vocabulary).toHaveLength(publishedVocabularyCount);
    expect(grammar).toHaveLength(previouslyVerifiedGrammarCount + approvedGrammarIds.length);
    expect(new Set(bank.map(row => row.entryId)).size).toBe(bank.length);
    expect(grammar.map(row => row.entryId)).toEqual(expect.arrayContaining(approvedGrammarIds));
    const playableBank = wordsInIcelandic ? bank : vocabulary;
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      localStorage.setItem('blomkampen.audioIntroSeen','1');
      localStorage.setItem('blomkampen.audioMuted','0');
      localStorage.setItem('blomkampen.hideSizeText','1');
      const calls:Speech[] = [];
      Object.defineProperty(window,'pilotSpeech',{value:calls});
      const voices = ['sv-SE','is-IS'].map(lang => ({lang,name:'QA '+lang,localService:true,voiceURI:'qa-'+lang}));
      class Utterance {
        lang = '';
        onstart?: () => void;
        onend?: () => void;
        constructor(public text:string) {}
      }
      const synth = new EventTarget();
      Object.assign(synth,{getVoices:()=>voices,cancel:()=>{},speak:(utterance:Utterance)=>{
        calls.push({text:utterance.text,lang:utterance.lang});
        utterance.onstart?.();
        utterance.onend?.();
      }});
      Object.defineProperty(window,'speechSynthesis',{configurable:true,value:synth});
      Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:Utterance});
    });
    const speech = () => page.evaluate(() => (window as unknown as {pilotSpeech:Speech[]}).pilotSpeech);
    await page.goto(`${route}?lang=sv`);
    await page.locator('[data-start-game="word"]').click();
    const settings = page.getByRole('button',{name:'Spelinställningar',exact:true});
    const clue = page.locator('.hint-clue-text');
    const active = page.locator('[data-pilot-entry-id]');
    const chosen = wordsInIcelandic ? 'Ord på:' : 'Ledtråd på:';
    if (wordsInIcelandic) await settings.click();
    await page.getByRole('button',{name:`${chosen} Svenska`,exact:true}).click();
    const choice = page.getByRole('button',{name:'Íslenska',exact:true});
    await expect(choice.locator('image')).toHaveAttribute('href',/\/is\.svg$/);
    await choice.click();
    if (wordsInIcelandic) {
      await expect(page.getByRole('button',{name:'Ord på: Íslenska',exact:true})).toBeVisible();
      if (await settings.getAttribute('aria-expanded') === 'true') await settings.click();
    } else {
      await expect(page.getByRole('button',{name:'Ledtråd på: Íslenska',exact:true})).toBeVisible();
    }

    if (!(await settings.getAttribute('aria-expanded') === 'true')) await settings.click();
    await page.getByRole('button',{name:/Ändra svårighetsgrad/}).click();
    await page.getByRole('button',{name:'Alla nivåer',exact:true}).click();
    await page.keyboard.press('Escape');
    if (await settings.getAttribute('aria-expanded') === 'true') await settings.click();

    const readId = () => active.getAttribute('data-pilot-entry-id');
    const findRow = (id:string|null) => playableBank.find(row => (wordsInIcelandic ? row.entryId : row.swedishId) === id);
    const stableIds = new Set<string>();
    for (let round=0; round<playableBank.length*2 && stableIds.size<playableBank.length; round++) {
      const current = await readId();
      const row = findRow(current);
      expect(row).toBeTruthy();
      if (!wordsInIcelandic && row?.swedishAnswerClue) {
        await expect(clue).toHaveText(row.swedishAnswerClue.hint);
      }
      const grammarRound = current ? grammarRoundChecks.get(current) : undefined;
      if (wordsInIcelandic && current && grammarRound && !stableIds.has(current)) {
        expect(row!.exerciseType).toBe('grammar-completion');
        await expect(page.locator('.hint-category-label')).toContainText(grammarRound.category);
        await expect(clue).toContainText(grammarRound.prompt);
        await expect(clue).not.toContainText(grammarRound.answer, {ignoreCase:true});
        for (const letter of new Set(grammarRound.answer)) {
          await page.getByRole('button',{name:letter,exact:true}).click();
        }
        const answer = page.getByRole('dialog');
        await expect(answer.getByText(grammarRound.answer,{exact:true})).toBeVisible();
        await answer.getByRole('button',{name:'Nästa',exact:true}).click();
        await expect(answer).toBeHidden();
        await expect.poll(readId).not.toBe(current);
        stableIds.add(current);
        continue;
      }
      stableIds.add(current!);
      if (stableIds.size < playableBank.length) {
        await page.getByRole('button',{name:'Nytt ord',exact:true}).click();
        await expect.poll(async () => {
          const next = await readId();
          return next && next !== current ? next : null;
        }).not.toBeNull();
      }
    }
    expect([...stableIds].sort()).toEqual(playableBank.map(row => wordsInIcelandic ? row.entryId : row.swedishId!).sort());

    let row = findRow(await readId())!;
    if (wordsInIcelandic && new Set(row.answer).size === 1) {
      const current = await readId();
      await page.getByRole('button',{name:'Nytt ord',exact:true}).click();
      await expect.poll(readId).not.toBe(current);
      row = findRow(await readId())!;
    }
    const clueLanguage = wordsInIcelandic ? 'sv' : 'is';
    const basePair = wordsInIcelandic ? row.hints.sv : row.swedishAnswerClue ?? row.hints.is;
    const instruction = wordsInIcelandic ? row.answerFormInstructions?.[clueLanguage] : undefined;
    const pair = instruction ? {
      hint: `${basePair.hint}\n${instruction}`,
      vagueHint: `${basePair.vagueHint}\n${instruction}`,
    } : basePair;
    await expect(clue).toHaveText(pair.hint);
    await page.getByRole('button',{name:'Hör ledtråden',exact:true}).click();
    await expect.poll(async () => (await speech()).some(call =>
      call.lang === (wordsInIcelandic ? 'sv-SE' : 'is-IS') && call.text.endsWith(pair.hint),
    )).toBe(true);

    const difficulty = page.getByRole('button',{name:/Ändra svårighetsgrad/});
    if (!(await difficulty.isVisible())) await settings.click();
    await difficulty.click();
    const availableLevels = new Set(playableBank.map(item => wordsInIcelandic ? item.level : levels.sv[item.swedishId!].level));
    for (const [label,level] of [['Lätt','easy'],['Medel','medium'],['Svår','hard']] as const) {
      await expect(page.getByRole('button',{name:label,exact:true}))[availableLevels.has(level) ? 'toBeEnabled' : 'toBeDisabled']();
    }
    await page.getByRole('button',{name:'Vaga',exact:true}).click();
    await page.keyboard.press('Escape');
    await expect(clue).toHaveText(pair.vagueHint);

    const answer = wordsInIcelandic ? row.answer : row.swedishAnswer!;
    const unguessedLetters = [...new Set(answer)].filter(letter => !isWordSeparator(letter));
    if (wordsInIcelandic) {
      const firstLetter = page.getByRole('button',{name:unguessedLetters.shift()!,exact:true});
      await firstLetter.click();
      await expect(firstLetter).toBeDisabled();
      await page.getByRole('button',{name:'Ledtråd på: Svenska',exact:true}).click();
      await page.getByRole('button',{name:'Íslenska',exact:true}).click();
      await expect.poll(readId).toBe(row.entryId);
      const icelandicInstruction = row.answerFormInstructions?.is;
      await expect(clue).toHaveText(icelandicInstruction
        ? `${row.hints.is.vagueHint}\n${icelandicInstruction}`
        : row.hints.is.vagueHint);
      await expect(firstLetter).toBeDisabled();
      await page.getByRole('button',{name:'Ledtråd på: Íslenska',exact:true}).click();
      await page.getByRole('button',{name:'Svenska',exact:true}).click();
      await expect.poll(readId).toBe(row.entryId);
      await expect(clue).toHaveText(pair.vagueHint);
      await expect(firstLetter).toBeDisabled();
    }
    for (const letter of unguessedLetters) await page.getByRole('button',{name:letter,exact:true}).click();
    if (wordsInIcelandic) {
      const challenge = page.getByRole('dialog',{name:'3 rätt i rad!'});
      await expect(challenge).toBeVisible();
      await challenge.getByRole('button',{name:'Fortsätt spela',exact:true}).click();
      await expect(challenge).toBeHidden();
    }
    const result = page.getByRole('dialog');
    await expect(result.getByText(answer,{exact:true})).toBeVisible();
    const answerLocale = wordsInIcelandic ? 'is-IS' : 'sv-SE';
    // speechHelper intentionally lowercases a single uppercase letter for natural speech.
    // Preserve accents and all multi-letter words exactly, and require a new replay call.
    const normalizedAnswer = answer.normalize('NFC').trim();
    const spokenAnswer = /^\p{Lu}$/u.test(normalizedAnswer) ? normalizedAnswer.toLocaleLowerCase(answerLocale) : normalizedAnswer;
    const beforeReplay = (await speech()).length;
    await result.getByRole('button',{name:'Läs upp igen',exact:true}).click();
    await expect.poll(async () => (await speech()).slice(beforeReplay)).toContainEqual({lang:answerLocale,text:spokenAnswer});
    const beforeNext = await readId();
    await result.getByRole('button',{name:'Nästa',exact:true}).click();
    await expect(result).toBeHidden();
    await expect.poll(readId).not.toBe(beforeNext);
    console.log(`Matched ${stableIds.size} stable IDs on ${route}, sample ${row.entryId}/${row.swedishId ?? 'grammar'}.`);
  });
}

const reviewedGrammarChecks = new Map([
  ['is.ordinary.292.01', {answer:'DYRABJALLAN', prompt:'___ hringdi þegar gesturinn ýtti á hnappinn.'}],
  ['is.ordinary.292.02', {answer:'HURÐARHÚNNINN', prompt:'___ á útidyrunum er kringlóttur.'}],
  ['is.ordinary.292.03', {answer:'LJÓSAROFINN', prompt:'___ við eldhúsdyrnar virkar ekki.'}],
  ['is.ordinary.293.01', {answer:'DYRABJÖLLUR', prompt:'Tvær ___ hringdu samtímis.'}],
  ['is.ordinary.293.02', {answer:'HURÐARHÚNAR', prompt:'Tveir ___ úr kopar voru á gömlu hurðunum.'}],
  ['is.ordinary.293.03', {answer:'LJÓSAROFAR', prompt:'Tveir ___ eru á veggnum í ganginum.'}],
  ['is.ordinary.297.01', {answer:'HURÐARBLAÐIÐ', prompt:'Karmurinn er nýr en ___ er enn gamalt.'}],
  ['is.ordinary.297.02', {answer:'HURÐARBLÖÐ', prompt:'Tvö ___ liggja á búkkum á meðan málningin þornar.'}],
  ['is.ordinary.299.01', {answer:'HURÐASTOPPARINN', prompt:'___ liggur undir hurðinni og heldur henni opinni.'}],
  ['is.ordinary.299.02', {answer:'HURÐASTOPPARAR', prompt:'Tveir ___ halda dyrunum opnum.'}],
  ['is.ordinary.303.01', {answer:'FATAHENGIÐ', prompt:'___ stendur við innganginn og tekur við blautum yfirhöfnum.'}],
  ['is.ordinary.304.01', {answer:'FATAHENGIN', prompt:'___ standa við innganginn og taka við blautum yfirhöfnum.'}],
  ['is.ordinary.306.01', {answer:'REGNHLÍFASTANDAR', prompt:'Tveir ___ eru við innganginn á rigningardögum.'}],
  ['is.ordinary.308.01', {answer:'HATTAHILLUR', prompt:'Tvær ___ eru á veggnum í forstofunni.'}],
  ['is.ordinary.301.01', {answer:'SKÓHILLAN', prompt:'___ stendur við útidyrnar.'}],
  ['is.ordinary.301.02', {answer:'SKÓHILLUR', prompt:'Tvær ___ standa í forstofunni.'}],
  ['is.ordinary.296.01', {answer:'BRÉFALÚGAN', prompt:'___ er of mjó fyrir umslagið.'}],
  ['is.ordinary.296.02', {answer:'DYRASÍMINN', prompt:'___ við innganginn virkar aftur.'}],
  ['is.ordinary.298.01', {answer:'BRÉFALÚGUR', prompt:'Tvær ___ voru settar í hurðirnar.'}],
  ['is.ordinary.298.02', {answer:'DYRASÍMAR', prompt:'Tveir ___ biluðu sama dag.'}],
  ['is.grammar.33.15', {answer:'APPELSÍNUR', prompt:'Í skálinni liggja þrjár ___.'}],
  ['is.ordinary.24.06', {answer:'PLÓMUR', prompt:'Í skálinni liggja þrjár fjólubláar ___.'}],
  ['is.ordinary.24.14', {answer:'HVÍTLAUKAR', prompt:'Á brettinu liggja tveir heilir ___.'}],
]);

const reviewedCategories = [
  {name:'clothing', category:'Kläder', ids:['is.ordinary.07.17','is.ordinary.19.12']},
  {name:'school', category:'Skola', ids:['is.ordinary.02.20','is.ordinary.02.22']},
  {name:'school technology', category:'Skola', ids:['is.ordinary.23.01','is.ordinary.23.02','is.ordinary.23.03','is.ordinary.23.04']},
  {name:'school devices', category:'Skola', ids:['is.ordinary.23.05','is.ordinary.23.06','is.ordinary.23.07','is.ordinary.23.08']},
  {name:'school computer accessories', category:'Skola', ids:['is.ordinary.23.09','is.ordinary.23.10','is.ordinary.23.11','is.ordinary.23.12']},
  {name:'school sound, software and displays', category:'Skola', ids:['is.ordinary.23.13','is.ordinary.23.14','is.ordinary.23.15','is.ordinary.23.16']},
  {name:'actions with infinitive', category:'Handlingar', ids:['is.ordinary.03.27','is.ordinary.03.29','is.ordinary.03.30','is.ordinary.03.31'], infinitive:true},
  {name:'home entry', category:'Hemma', ids:['is.ordinary.294.01','is.ordinary.294.02'], mediumOnly:true},
  {name:'home fixtures', category:'Hemma', ids:['is.ordinary.291.01','is.ordinary.291.02','is.ordinary.291.03']},
  {name:'door parts', category:'Hemma', ids:['is.ordinary.295.01','is.ordinary.295.02'], hardOnly:true},
  {name:'door part forms', category:'Hemma', ids:approvedDoorPartGrammarIds, onlyIcelandic:true, hardOnly:true},
  {name:'open coat rack', category:'Hemma', ids:['is.ordinary.302.01'], hardOnly:true},
  {name:'open coat rack forms', category:'Hemma', ids:approvedCoatRackGrammarIds, onlyIcelandic:true, hardOnly:true},
  {name:'umbrella stand and hat shelf', category:'Hemma', ids:['is.ordinary.305.01','is.ordinary.307.01'], hardOnly:true},
  {name:'umbrella stand and hat shelf plurals', category:'Hemma', ids:approvedHallStorageGrammarIds, onlyIcelandic:true, hardOnly:true},
  {name:'shoe rack', category:'Hemma', ids:['is.ordinary.300.01'], mediumOnly:true},
  {name:'shoe rack forms', category:'Hemma', ids:approvedShoeRackGrammarIds, onlyIcelandic:true, hardOnly:true},
  {name:'home plurals', category:'Hemma', ids:['is.ordinary.298.01','is.ordinary.298.02'], onlyIcelandic:true, hardOnly:true},
  {name:'definite letter slot', category:'Hemma', ids:['is.ordinary.296.01'], onlyIcelandic:true, hardOnly:true},
  {name:'definite door intercom', category:'Hemma', ids:['is.ordinary.296.02'], onlyIcelandic:true, mediumOnly:true},
  {name:'definite doorbell and light switch', category:'Hemma', ids:['is.ordinary.292.01','is.ordinary.292.03'], onlyIcelandic:true, mediumOnly:true},
  {name:'definite round doorknob', category:'Hemma', ids:['is.ordinary.292.02'], onlyIcelandic:true, hardOnly:true},
  {name:'home fixture plurals', category:'Hemma', ids:['is.ordinary.293.01','is.ordinary.293.02','is.ordinary.293.03'], onlyIcelandic:true, hardOnly:true},
  {name:'food', category:'Mat', ids:['is.ordinary.02.26','is.ordinary.02.29']},
  {name:'food-plural', category:'Mat', ids:['is.grammar.33.15'], onlyIcelandic:true, mediumOnly:true},
  {name:'plum and garlic words', category:'Mat', ids:['is.ordinary.food-plum','is.ordinary.food-garlic']},
  {name:'plum and garlic plurals', category:'Mat', ids:['is.ordinary.24.06','is.ordinary.24.14'], onlyIcelandic:true},
];
const reviewedSurfaces = [
  {route:'/', viewport:{width:1024,height:768}, categoryChoice:/Välj en eller flera kategorier/},
  {route:'/dela/alla-ord', viewport:{width:390,height:844}, categoryChoice:/Välj en kategori inom Alla ord/},
];

for (const {name,category,ids,onlyIcelandic,mediumOnly,hardOnly,infinitive} of reviewedCategories) for (const {route,viewport,categoryChoice} of reviewedSurfaces) for (const wordsInIcelandic of onlyIcelandic ? [true] : [true,false]) {
  test(`reviewed ${name} ${route} ${wordsInIcelandic ? 'is-sv' : 'sv-is'}`, async ({page}) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      localStorage.setItem('blomkampen.audioIntroSeen','1');
      localStorage.setItem('blomkampen.audioMuted','1');
    });
    await page.goto(`${route}?lang=sv`);
    await page.locator('[data-start-game="word"]').click();
    const settings = page.getByRole('button',{name:'Spelinställningar',exact:true});
    const chosen = wordsInIcelandic ? 'Ord på:' : 'Ledtråd på:';
    if(wordsInIcelandic) await settings.click();
    await page.getByRole('button',{name:`${chosen} Svenska`,exact:true}).click();
    await page.getByRole('button',{name:'Íslenska',exact:true}).click();
    if(await settings.getAttribute('aria-expanded') !== 'true') await settings.click();
    await page.getByRole('button',{name:'Blomkampen',exact:true}).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('radio',{name:categoryChoice}).click();
    await dialog.getByRole('searchbox',{name:'Sök kategori…'}).fill(category);
    await dialog.getByRole('button',{name:new RegExp(`^${category}\\b`)}).click();
    await dialog.getByRole('button',{name:new RegExp(`^Träna på .*${category}$`)}).click();
    await expect(dialog).toBeHidden();
    const difficulty = page.getByRole('button',{name:/Ändra svårighetsgrad/});
    if(await settings.getAttribute('aria-expanded') !== 'true') await settings.click();
    await difficulty.click();
    await page.getByRole('button',{name:mediumOnly ? 'Medel' : hardOnly ? 'Svår' : 'Alla nivåer',exact:true}).click();
    await page.keyboard.press('Escape');
    if(await settings.getAttribute('aria-expanded') === 'true') await settings.click();

    const all: PilotRow[] = JSON.parse(readFileSync('src/content/icelandic-ordinary-pilot.json','utf8'));
    const targets = all.filter(row => ids.includes(row.entryId));
    expect(targets).toHaveLength(ids.length);
    const remaining = new Map(targets.map(row => [(wordsInIcelandic ? row.entryId : row.swedishId!), row]));
    const currentId = () => page.locator('[data-pilot-entry-id]').getAttribute('data-pilot-entry-id');
    const clue = page.locator('.hint-clue-text');
    const nextWord = page.getByRole('button',{name:'Nytt ord',exact:true});
    for (let attempt = 0; attempt < all.length && remaining.size; attempt++) {
      const id = (await currentId())!;
      const row = remaining.get(id);
      if(!row) {
        await nextWord.click();
        await expect.poll(currentId).not.toBe(id);
        continue;
      }
      const answer = wordsInIcelandic ? row.answer : row.swedishAnswer!;
      const basePair = wordsInIcelandic ? row.hints.sv : row.swedishAnswerClue ?? row.hints.is;
      const instruction = wordsInIcelandic ? row.answerFormInstructions?.sv : undefined;
      const pair = instruction ? {
        hint: `${basePair.hint}\n${instruction}`,
        vagueHint: `${basePair.vagueHint}\n${instruction}`,
      } : basePair;
      if (infinitive && wordsInIcelandic) {
        expect(instruction).toContain('utan ordet „að“');
      }
      if (onlyIcelandic) {
        expect(row.exerciseType).toBe('grammar-completion');
        const grammar = reviewedGrammarChecks.get(id);
        expect(answer).toBe(grammar?.answer);
        await expect(clue).toContainText(grammar!.prompt);
        await expect(clue).not.toContainText(answer, {ignoreCase:true});
      }
      await expect(clue).toHaveText(pair.hint);
      if (infinitive && !wordsInIcelandic) {
        await expect(clue).not.toContainText('án orðsins „að“');
      }
      await expect(page.locator('.hint-category-label')).toContainText(category);
      if(await settings.getAttribute('aria-expanded') !== 'true') await settings.click();
      await difficulty.click();
      await page.getByRole('button',{name:'Vaga',exact:true}).click();
      await page.keyboard.press('Escape');
      await expect(clue).toHaveText(pair.vagueHint);
      if (onlyIcelandic) {
        await page.getByRole('button',{name:'Ledtråd på: Svenska',exact:true}).click();
        await page.getByRole('button',{name:'Íslenska',exact:true}).click();
        await expect.poll(currentId).toBe(id);
        await expect(clue).toHaveText(row.hints.is.vagueHint);
      }
      if(await settings.getAttribute('aria-expanded') !== 'true') await settings.click();
      await difficulty.click();
      await page.getByRole('button',{name:'Tydliga',exact:true}).click();
      await page.keyboard.press('Escape');
      if (onlyIcelandic) {
        await expect(clue).toHaveText(row.hints.is.hint);
        await page.getByRole('button',{name:'Ledtråd på: Íslenska',exact:true}).click();
        await page.getByRole('button',{name:'Svenska',exact:true}).click();
        await expect.poll(currentId).toBe(id);
      }
      if(await settings.getAttribute('aria-expanded') === 'true') await settings.click();
      const keyboard = page.locator('[data-game-keyboard]');
      if (answer === 'USB-MINNE') {
        await expect(page.getByText('-', {exact:true})).toBeVisible();
        await expect(keyboard.getByRole('button',{name:'-',exact:true})).toHaveCount(0);
      }
      for(const letter of [...new Set(answer)].filter(letter => !isWordSeparator(letter))) await keyboard.getByRole('button',{name:letter,exact:true}).click();
      if (ids.length - remaining.size === 2) {
        const challenge = page.getByRole('dialog',{name:'3 rätt i rad!'});
        await expect(challenge).toBeVisible();
        await challenge.getByRole('button',{name:'Fortsätt spela',exact:true}).click();
        await expect(challenge).toBeHidden();
      }
      await expect(dialog.getByText(answer,{exact:true})).toBeVisible();
      await dialog.getByRole('button',{name:'Nästa',exact:true}).click();
      await expect(dialog).toBeHidden();
      await expect.poll(currentId).not.toBe(id);
      remaining.delete(id);
    }
    expect([...remaining.keys()]).toEqual([]);
  });
}
