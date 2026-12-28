import {latestAnswer,latestClue} from './readClues';
import {expect,it} from 'vitest';
import source from '../../content/source/norwegian-bokmal-65.json';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {formatEntryHint} from '@/content/hintOrthography';
import {gameplayWordLevel} from '@/utils/wordLevels';
import type {ContentLanguage} from '@/content/validation';
it('uses the native Norwegian school stage and a separate temporal expression with individually assessed levels',()=>{
 for(const r of [source.school,source.time]){const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!,w=publishedWords('nb').find(w=>w.entryId===e.entryId)!;
 expect(e.acceptedAnswers).toEqual([r.word].map(word=>latestAnswer(e.entryId,word)));expect(gameplayWordLevel(w,'nb')).toBe(r.level);
 for(const [l,p] of Object.entries(r.pairs)){const lang=l as ContentLanguage;expect(exerciseHint(publishedCatalog,e,lang)).toEqual({hint:formatEntryHint(p.hint,e,lang),vagueHint:formatEntryHint(p.vagueHint,e,lang)});expect(p.hint).not.toBe(p.vagueHint);}}
 const spatial=publishedCatalog.entries.find(e=>e.entryId==='shared.expression.throughout.sv.nb')!;expect(spatial.acceptedAnswers).toEqual(['OVERALT I']);expect(spatial.hint).toBe('I hver del av et område.');
 expect(publishedWords('nb').some(w=>w.word==='SEKUNDÆRSKOLE')).toBe(false);
});
it('preserves original-language clues and chooses the documented temporal contexts instead of treating all senses as interchangeable',()=>{
 for(const r of source.links){const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;expect(e.acceptedAnswers[0]).toBe(latestAnswer(e.entryId,r.expectedAnswer));expect(e.hint).toBe(latestClue(e,'hint',r.expectedHint));expect(e.vagueHint).toBe(latestClue(e,'vagueHint',r.expectedVagueHint));expect(equivalentEntry(publishedCatalog,e,'nb')?.entryId).toBe(r.targetEntryId);}
 expect(source.links.filter(r=>r.targetEntryId===source.time.entryId)).toHaveLength(2);
});
