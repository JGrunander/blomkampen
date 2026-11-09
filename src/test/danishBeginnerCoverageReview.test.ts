import {expect,it} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import review from '../../content/source/danish-75.json';
const entry=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
it('retains160 individually reviewed Danish word levels and both native clue choices without copying English Easy',()=>{
 expect(review.rows).toHaveLength(160);const counts={easy:0,medium:0,hard:0};const words=publishedWords('da');for(const r of review.rows){const e=entry(r.targetEntryId),w=words.find(w=>w.entryId===e.entryId)!;expect(equivalentEntry(publishedCatalog,entry(r.sourceEntryId),'da')?.entryId).toBe(e.entryId);expect(exerciseHint(publishedCatalog,e,'da')).toEqual({hint:r.targetHint,vagueHint:r.targetVagueHint});expect(r.nativeLevelReason.trim()).toBeTruthy();for(const hint of [w.hint,w.vagueHint])expect(gameplayWordLevel({...w,hint},'da')).toBe(r.retainedExactLevel);counts[r.retainedExactLevel]++;}expect(counts).toEqual({easy:72,medium:68,hard:20});
});
it('fills only14 dictionary-checked neuter tags,including cherry fruit rather than its common-gender tree sense',()=>{
 expect(review.articleResolutions).toHaveLength(14);for(const r of review.articleResolutions){const e=entry(r.entryId);expect(e.displayWord).toBe(r.word);expect(e.partOfSpeech).toBe('noun');expect(e.grammaticalGender).toBe('neuter');const snapshot=review.rows.find(s=>s.targetEntryId===r.entryId)!;expect(e.grammaticalNumber).toBe(snapshot.targetNumber??undefined);expect(e.categoryIds).toEqual(snapshot.targetCategories);}
 expect(review.articleResolutions.find(r=>r.word==='KIRSEBÆR')!.senseNote).toContain('Fruit sense1');for(const word of ['HÅR','STØVLER','HANDSKER']){const e=publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;expect(e.grammaticalNumber).toBe(word==='HÅR'?undefined:'plural');}expect(review.openNumberReviewWords).toHaveLength(6);
});
it('keeps all160 reviewed native answers solvable with the actual Danish keyboard and preserves word boundaries',()=>{
 const keys=new Set(alphabetFor('da'));expect(keys.size).toBe(32);for(const r of review.rows){const e=entry(r.targetEntryId);expect(isWordSolved(e.acceptedAnswers[0],keys),e.entryId).toBe(true);}expect(entry('danish.action.020').acceptedAnswers).toEqual(['GØRE RENT']);expect(entry('danish.action.012').acceptedAnswers).toEqual(['LAVE MAD']);
});
