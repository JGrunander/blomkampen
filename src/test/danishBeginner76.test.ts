import {expect,it} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {eligibleGameplayWords,isSeparateLevelWord,wordMatchesFilter} from '@/utils/wordSelection';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import {answerMatches} from '@/content/answers';
import source from '../../content/source/danish-76.json';
it('uses native decisions and playable answers without turning English Easy into Danish Easy',()=>{
 const words=publishedWords('da'),alphabet=new Set(alphabetFor('da'));expect(alphabet.size).toBe(32);
 for(const r of source.rows){const w=words.find(w=>w.entryId===r.targetEntryId)!;expect(gameplayWordLevel(w,'da')).toBe(r.reviewedLevel);expect(isWordSolved(w.word,alphabet),r.targetWord).toBe(true);}
 const retainedHard=source.rows.filter(r=>r.reviewedLevel==='hard');expect(retainedHard.length).toBeGreaterThan(10);
 for(const r of source.newEntries){const w=words.find(w=>w.entryId===r.entry.entryId)!;expect(gameplayWordLevel(w,'da')).toBe(r.level);expect(isWordSolved(w.word,alphabet)).toBe(true);expect(answerMatches(r.entry as any,r.entry.displayWord.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);}
 const easy=eligibleGameplayWords(words,'easy','da'),unique=new Set(easy.map(w=>w.word));expect(easy).toHaveLength(371);expect(unique.size).toBe(371);expect(unique.has('TAL')).toBe(true);expect(unique.has('SIKKER')).toBe(false);expect(unique.has('TRYG')).toBe(false);expect(unique.has('ANTAL')).toBe(false);
 const separate=words.filter(isSeparateLevelWord);expect(separate).toHaveLength(6);for(const w of separate)expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(false);
 console.log({activeEasyEntries:easy.length,uniqueActiveEasyAnswers:unique.size,remainingTo400:400-unique.size,wholeLanguageComplete:false});
});
it('resolves numerical value and physical safety consistently while preserving count and felt security',()=>{
 for(const [src,target]of [['legacy.en.0277','danish.beginner.76.tal'],['beginner.en.20261104.adjective.safe','danish.beginner.76.sikker']]){const e=publishedCatalog.entries.find(e=>e.entryId===src)!,t=publishedCatalog.entries.find(e=>e.entryId===target)!;expect(equivalentEntry(publishedCatalog,e,'da')?.entryId).toBe(target);expect(exerciseHint(publishedCatalog,e,'da')).toEqual({hint:t.hint,vagueHint:t.vagueHint});}
 const count=publishedCatalog.entries.find(e=>e.entryId==='danish.school.007')!,emotion=publishedCatalog.entries.find(e=>e.entryId==='danish.property.more.26')!;expect(count.displayWord).toBe('ANTAL');expect(emotion.displayWord).toBe('TRYG');expect(emotion.hintTranslations.en.hint).toContain('Feeling calm');expect(exerciseHint(publishedCatalog,count,'en')?.hint).toContain('How many');expect(equivalentEntry(publishedCatalog,count,'en')).toBeNull();expect(equivalentEntry(publishedCatalog,emotion,'en')).toBeNull();
 let n=0;for(const e of [...source.rows.map(r=>publishedCatalog.entries.find(e=>e.entryId===r.targetEntryId)!),...source.newEntries.map(r=>publishedCatalog.entries.find(e=>e.entryId===r.entry.entryId)!)])for(const l of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const h=exerciseHint(publishedCatalog,e,l)!;expect(h?.hint,e.entryId+'/'+l).toBeTruthy();expect(h.hint).not.toBe(h.vagueHint);n++;}expect(n).toBe(1944);
});
