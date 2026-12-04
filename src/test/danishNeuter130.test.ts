import {it,expect} from 'vitest';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import s from '../../content/source/danish-130.json';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {formatHintText} from '@/content/hintOrthography';
import {gameplayWordLevel, type WordLevel} from '@/utils/wordLevels';
import type {ContentLanguage} from '@/content/validation';
import {answerMatches} from '@/content/answers';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import {eligibleGameplayWords} from '@/utils/wordSelection';
it('plays twelve reviewed Danish neuter singular contexts in native contexts',()=>{
 const ids = s.rows.map(row => row.entry.entryId).sort();
 expect(ids).toHaveLength(12);
 expect(publishedWords('da').flatMap(word => word.entryId && ids.includes(word.entryId) ? [word.entryId] : []).sort()).toEqual(ids);
 for(const r of s.rows){const e=publishedCatalog.entries.find(e=>e.entryId===r.entry.entryId)!,w=publishedWords('da').find(w=>w.entryId===e.entryId)!;expect(e.exerciseType).toBe('grammar-completion');expect(e.grammaticalGender).toBe('neuter');expect(e.grammaticalNumber).toBe('singular');expect(gameplayWordLevel(w,'da')).toBe(r.level);expect(answerMatches(e,r.entry.displayWord.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);for(const wrong of r.rejectedAnswers)expect(answerMatches(e,wrong,publishedCatalog.languageVariants.da)).toBe(false);expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(eligibleGameplayWords([w],r.level as WordLevel,'da',{type:'category',categoryKey:'id:practice-wordclasses'})).toHaveLength(1);expect(eligibleGameplayWords([w],'easy','da')).toHaveLength(0);for(const l of Object.keys(publishedCatalog.languageVariants)){const p=exerciseHint(publishedCatalog,e,l as ContentLanguage)!;expect(p.hint).not.toBe(p.vagueHint);expect(p.hint).toContain(e.exercisePrompt);expect(p.vagueHint).toContain(e.exercisePrompt);}}
});

it('resolves 144 new and24 historical contrast pairs while leaving complete-language acceptance open',()=>{expect(s.rows).toHaveLength(12);expect(s.rows.filter(r=>r.level==='hard')).toHaveLength(2);for(const r of s.reviewedOld){const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!,p=exerciseHint(publishedCatalog,e,r.language as ContentLanguage)!;expect(p.hint).toBe(formatHintText(r.pair.hint,r.language as ContentLanguage));expect(p.vagueHint).toBe(formatHintText(r.pair.vagueHint,r.language as ContentLanguage));}expect(s.reviewedPairs).toBe(144);expect(s.complete).toBe(false);});

for(const r of s.rows)it("keeps the Danish sentence and selected clue language for "+r.entry.displayWord,()=>{const word=publishedWords("da").find(w=>w.entryId===r.entry.entryId)!;for(const locale of Object.keys(publishedCatalog.languageVariants) as ContentLanguage[]){const expected=exerciseHint(publishedCatalog,publishedCatalog.entries.find(e=>e.entryId===r.entry.entryId)!,locale)!;const result=getHintInLanguage(word,"da",locale);expect(result.translationAvailable).toBe(true);expect(result.hint).toBe(formatHintText(expected.hint,locale));expect(result.vagueHint).toBe(formatHintText(expected.vagueHint,locale));}});
