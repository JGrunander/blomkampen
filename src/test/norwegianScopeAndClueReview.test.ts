import {latestAnswer,latestClue} from './readClues';
import meanings from '../../content/source/norwegian-bokmal-65.json';
import {expect,it} from 'vitest';
import formats from '../../content/source/norwegian-bokmal-58.json';
import danishTv from '../../content/source/danish-41.json';
import scope from '../../content/source/norwegian-bokmal-59.json';
import repairs from '../../content/source/norwegian-bokmal-60.json';
import block23 from '../../content/source/norwegian-bokmal-23.json';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {formatEntryHint} from '@/content/hintOrthography';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {wordMatchesFilter} from '@/utils/wordSelection';
import type {ContentLanguage} from '@/content/validation';

it('resolves both Norwegian format names and preserves foreign-edition instructions without borrowing an image',()=>{
 let peers=0;const bank=publishedCatalog;
 for(const r of formats.items){const e=bank.entries.find(e=>e.entryId===r.entryId)!;const w=publishedWords('nb').find(w=>w.entryId===e.entryId)!;
  expect(e.acceptedAnswers).toEqual([r.word].map(word=>latestAnswer(e.entryId,word)));expect(e.requiredMediaId).toBeUndefined();expect(e.exerciseType).toBe('vocabulary');expect(gameplayWordLevel(w,'nb')).toBe('hard');
  expect(wordMatchesFilter(w,{type:'all'})).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:pop-tv-programs'})).toBe(true);
  const expectedClues: Record<string, { hint: string; vagueHint: string }> = { ...r.clues, nb: r };
  // The Danish TV review added these scoped pairs after the Bokmål source review.
  const danishClue = danishTv.peerClueOverrides.find(row => row.entryId === r.entryId);
  expect(danishClue?.expectedAnswer).toBe(r.word);
  expectedClues.da = danishClue!.pair;
  for (const language of Object.keys(bank.languageVariants) as ContentLanguage[]) {
    const clue = exerciseHint(bank, e, language)!;
    const expected = expectedClues[language];
    expect(expected, `${r.entryId}/${language}`).toBeDefined();
    expect(clue).toEqual({
      hint: formatEntryHint(expected.hint, e, language),
      vagueHint: formatEntryHint(expected.vagueHint, e, language),
    });
    expect(clue.hint).not.toBe(clue.vagueHint);
    for (const text of [clue.hint, clue.vagueHint]) expect(text.toUpperCase()).not.toContain(r.word);
  }
  for(const peer of bank.entries.filter(x=>x.language!=='nb'&&x.conceptId===e.conceptId)){peers++;expect(equivalentEntry(bank,peer,'nb')?.entryId).toBe(e.entryId);const original=exerciseHint(bank,peer,'nb')!;expect(original.hint).toBe(formatEntryHint(peer.hintTranslations!.nb!.hint,peer,'nb'));if(peer.entryId==='pop.tv.thevoice.de')expect(original.hint).toContain('tyske');}
 }
 expect(peers).toBe(18);
 const wild=bank.entries.find(e=>e.language==='nb'&&e.acceptedAnswers[0]==='WILD KIDS')!;
 expect(wild.conceptId).not.toBe(formats.items[0].expectedConceptId);
});

it('preserves all 59 original-language form tasks and their Norwegian explanatory clue pairs',()=>{
 const rows=scope.entries.filter(r=>r.classification==='source-language-inflected-exercise');expect(rows).toHaveLength(59);
 for(const r of rows){const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;
  expect(e.acceptedAnswers[0]).toBe(latestAnswer(e.entryId,r.expectedAnswer));expect(e.language).toBe(r.language);expect(e.hint).toBe(latestClue(e,'hint',formatEntryHint(r.expectedNativeHint!,e,e.language)));
  expect(equivalentEntry(publishedCatalog,e,'nb')).toBeNull();expect(exerciseHint(publishedCatalog,e,'nb')).toEqual({hint:formatEntryHint(r.expectedBokmalClue!.hint,e,'nb'),vagueHint:formatEntryHint(r.expectedBokmalClue!.vagueHint,e,'nb')});
 }
});

it('keeps all 143 inventoried archive words outside All and the current lyric category',()=>{
 const rows=scope.entries.filter(r=>r.classification==='archived-nursery-word');expect(rows).toHaveLength(143);
 const cache=new Map((Object.keys(publishedCatalog.languageVariants) as ContentLanguage[]).map(l=>[l,new Map(publishedWords(l).map(w=>[w.entryId,w]))]));
 for(const r of rows){const w=cache.get(r.language as ContentLanguage)!.get(r.entryId)!;expect(w.word).toBe(r.expectedAnswer);expect(w.exerciseType).toBe(r.expectedType);expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(false);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:legacy-4261726e7669736f72'})).toBe(false);}
});

it('retains the three live meaning distinctions as recorded review history with explicit selected-context targets',()=>{
 expect(scope.remainingLiveMeaningReview).toHaveLength(3);
 for(const r of scope.remainingLiveMeaningReview){const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;expect(e.acceptedAnswers[0]).toBe(latestAnswer(e.entryId,r.expectedAnswer));expect(equivalentEntry(publishedCatalog,e,'nb')?.entryId).toBe(meanings.links.find(x=>x.entryId===e.entryId)!.targetEntryId);expect(exerciseHint(publishedCatalog,e,'nb')?.vagueHint).toBeTruthy();}
});

it('replaces all 104 Chinese/Japanese clue pairs for the 52-word Norwegian block with complete independent sentences',()=>{
 expect(repairs.entries.map(r=>r.entryId).sort()).toEqual(block23.items.map(r=>r.sourceEntryId+'.nb').sort());
 let lookups=0;
 for(const r of repairs.entries){const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;
  expect(e.acceptedAnswers[0]).toBe(latestAnswer(e.entryId,r.expectedAnswer));expect(e.hint).toBe(latestClue(e,'hint',r.expectedNativeHint));expect(e.vagueHint).toBe(latestClue(e,'vagueHint',r.expectedNativeVagueHint));
  for(const l of ['zh-Hans','ja'] as const){const p=exerciseHint(publishedCatalog,e,l)!;expect(p).toEqual(r.translations[l]);expect(p.hint).not.toBe(p.vagueHint);for(const text of [p.hint,p.vagueHint]){expect(text).toMatch(/[。？]$/);expect(text).not.toMatch(/。\.|：\.|___/);expect(text).not.toContain(r.expectedAnswer);}lookups++;}
 }
 expect(lookups).toBe(104);
});

import crawling from '../../content/source/norwegian-bokmal-61.json';
it('links both broad crawling verbs to dictionary-supported KRYPE while retaining source wording',()=>{
 for(const r of crawling.entries){const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;expect(e.acceptedAnswers[0]).toBe(latestAnswer(e.entryId,r.expectedAnswer));expect(e.hint).toBe(latestClue(e,'hint',r.expectedNativeHint));expect(equivalentEntry(publishedCatalog,e,'nb')?.entryId).toBe(r.targetEntryId);expect(exerciseHint(publishedCatalog,e,'nb')).toEqual(r.expectedBokmalClue);}
 expect(publishedWords('nb').filter(w=>w.word==='KRYPE')).toHaveLength(1);
 expect(publishedWords('nb').filter(w=>w.word==='KRABBE')).toHaveLength(1);
});
