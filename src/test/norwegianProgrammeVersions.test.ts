import {latestClue} from './readClues';
import {expect,it} from 'vitest';
import source from '../../content/source/norwegian-bokmal-70.json';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {formatEntryHint} from '@/content/hintOrthography';
import {gameplayWordLevel} from '@/utils/wordLevels';
import type {ContentLanguage} from '@/content/validation';
it('keeps the Swedish baking show separate from its British counterpart in all clue languages',()=>{
 const r=source.entries.find(r=>r.word==='HELA SVERIGE BAKAR')!,e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;expect(e.hint).toBe(latestClue(e,'hint',r.expectedHint));expect(e.acceptedAnswers).toEqual([r.word]);
 for(const [l,p] of Object.entries(r.pairs)){const language=l as ContentLanguage;expect(exerciseHint(publishedCatalog,e,language)).toEqual({hint:formatEntryHint(p.hint,e,language),vagueHint:formatEntryHint(p.vagueHint,e,language)});}expect(exerciseHint(publishedCatalog,e,'en')?.hint).toContain('Swedish');expect(exerciseHint(publishedCatalog,e,'fr')?.hint).not.toContain('britannique');
});
it('uses the actual Norwegian masked-singing title with its exact hard level while retaining image identity',()=>{
 const r=source.entries.find(r=>r.word==='MASKORAMA')!,e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!,w=publishedWords('nb').find(w=>w.entryId===e.entryId)!;
 expect(e.acceptedAnswers).toEqual(['MASKORAMA']);expect(e.requiredMediaId).toBe('pop.character.maskedsinger');expect(gameplayWordLevel(w,'nb')).toBe('hard');
 for(const [l,p] of Object.entries(r.pairs)){const language=l as ContentLanguage;expect(exerciseHint(publishedCatalog,e,language)).toEqual({hint:formatEntryHint(p.hint,e,language),vagueHint:formatEntryHint(p.vagueHint,e,language)});}
 expect(publishedWords('nb').some(w=>w.word==='MASKED SINGER')).toBe(false);
});
it('keeps Norwegian clue language aligned with every foreign answer rather than the new Norwegian programme name',()=>{
 expect(source.supportEntries).toHaveLength(20);
 for(const r of source.supportEntries){const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;expect(e.acceptedAnswers[0]).toBe(r.expectedAnswer);expect(e.hint).toBe(latestClue(e,'hint',r.expectedHint));expect(e.vagueHint).toBe(latestClue(e,'vagueHint',r.expectedVagueHint));expect(exerciseHint(publishedCatalog,e,'nb')).toEqual({hint:r.hint,vagueHint:r.vagueHint});}
 const english=publishedCatalog.entries.find(e=>e.entryId==='pop.image.helasverige.en')!;expect(exerciseHint(publishedCatalog,english,'nb')?.hint).toContain('britiske');
 const finnish=publishedCatalog.entries.find(e=>e.entryId==='pop.image.helasverige.fi')!;expect(exerciseHint(publishedCatalog,finnish,'nb')?.hint).toContain('finske');
});
