import {expect,it} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {eligibleGameplayWords,isSeparateLevelWord,wordMatchesFilter} from '@/utils/wordSelection';
import {exerciseHint} from '@/content/exercises';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import {answerMatches} from '@/content/answers';
import source from '../../content/source/danish-82.json';
it('plays32 new lexical answers with independent levels and384 two-clue language directions',()=>{
 const words=publishedWords('da'),alphabet=new Set(alphabetFor('da'));expect(words).toHaveLength(1406);let n=0;for(const r of source.rows){const e=publishedCatalog.entries.find(e=>e.entryId===r.entry.entryId)!,w=words.find(w=>w.entryId===e.entryId)!;expect(gameplayWordLevel(w,'da')).toBe(r.level);expect(isWordSolved(w.word,alphabet),e.entryId).toBe(true);expect(answerMatches(e,w.word.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);expect(isSeparateLevelWord(w)).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:false})).toBe(true);for(const l of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const p=exerciseHint(publishedCatalog,e,l)!;expect(p?.hint,e.entryId+'/'+l).toBeTruthy();expect(p.hint).not.toBe(p.vagueHint);for(const text of [p.hint,p.vagueHint])expect(text.toUpperCase().match(/[\p{L}\p{M}]+/gu)||[]).not.toContain(e.displayWord);n++;}}expect(n).toBe(384);const easy=eligibleGameplayWords(words,'easy','da');expect(easy).toHaveLength(368);expect(new Set(easy.map(w=>w.word)).size).toBe(368);expect(words.filter(isSeparateLevelWord)).toHaveLength(6);
});
it('uses Danish kind RAR and explicit native lexical senses for short homographs',()=>{
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.entryId===source.rows.find(r=>r.entry.displayWord===word)!.entry.entryId)!;
 expect(entry('RAR').hint).toContain('venlig');expect(exerciseHint(publishedCatalog,entry('RAR'),'nb')!.hint).toContain('vennlig');expect(exerciseHint(publishedCatalog,entry('RAR'),'nb')!.hint).not.toContain('merkelig');
 for(const word of ['SÅ','RO']){expect(entry(word).partOfSpeech).toBe('verb');expect(entry(word).exerciseType).toBe('vocabulary');}expect(entry('SÅ').hint).toContain('frø');expect(entry('RO').hint).toContain('årer');expect(entry('FANGE').hint).toContain('slippe væk');expect(publishedCatalog.entries.find(e=>e.entryId==='danish.action.043')!.hint).toContain('hænderne');
 expect(entry('TAK').partOfSpeech).toBe('interjection');expect(entry('ENS').partOfSpeech).toBe('adjective');expect(exerciseHint(publishedCatalog,entry('JA'),'fi')!.vagueHint.toUpperCase().match(/[\p{L}\p{M}]+/gu)||[]).not.toContain('JA');expect(answerMatches(entry('NEJ'),'JO',publishedCatalog.languageVariants.da)).toBe(false);
});
