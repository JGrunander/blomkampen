import {expect,it} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {eligibleGameplayWords} from '@/utils/wordSelection';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import {answerMatches} from '@/content/answers';
import source from '../../content/source/danish-78.json';
it('adds three native ordinary meanings with exact levels,all12 clue choices and playable answers',()=>{
 const words=publishedWords('da'),alphabet=new Set(alphabetFor('da'));let n=0;
 for(const r of source.rows){const e=publishedCatalog.entries.find(e=>e.entryId===r.entry.entryId)!,w=words.find(w=>w.entryId===e.entryId)!;expect(e.exerciseType).toBe('vocabulary');expect(gameplayWordLevel(w,'da')).toBe('easy');expect(isWordSolved(w.word,alphabet)).toBe(true);expect(answerMatches(e,w.word.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);for(const l of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const p=exerciseHint(publishedCatalog,e,l)!;expect(p?.hint,e.entryId+'/'+l).toBeTruthy();expect(p.hint).not.toBe(p.vagueHint);for(const text of [p.hint,p.vagueHint])expect(text.toUpperCase().match(/[\p{L}\p{M}]+/gu)||[]).not.toContain(e.displayWord);n++;}}
 expect(n).toBe(36);expect(words).toHaveLength(1334);const easy=eligibleGameplayWords(words,'easy','da');expect(easy).toHaveLength(325);expect(new Set(easy.map(w=>w.word)).size).toBe(325);
});
it('preserves the English lyric gap and its existing question when ordinary Danish FULD is added',()=>{
 const lyric=publishedCatalog.entries.find(e=>e.entryId==='nursery.lyric.en-sheep.3.en')!,full=publishedCatalog.entries.find(e=>e.entryId==='danish.beginner.78.full')!;expect(lyric.exerciseType).toBe('nursery-lyric');expect(lyric.hint).toBe('Containing as much as it can hold.');expect(equivalentEntry(publishedCatalog,lyric,'da')).toBeNull();expect(full.exerciseType).toBe('vocabulary');expect(full.categoryIds).toEqual(['properties']);const hut=publishedCatalog.entries.find(e=>e.entryId==='danish.beginner.78.hut')!;expect(hut.partOfSpeech).toBe('noun');expect(hut.grammaticalGender).toBe('common');expect(hut.grammaticalNumber).toBe('singular');
});
