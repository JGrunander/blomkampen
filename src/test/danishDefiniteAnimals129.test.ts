import {latestClue} from './readClues';
import {it,expect} from 'vitest';
import s from '../../content/source/danish-129.json';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {formatHintText} from '@/content/hintOrthography';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {answerMatches} from '@/content/answers';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import {eligibleGameplayWords,isSeparateLevelWord} from '@/utils/wordSelection';
it('plays two new individually assessed Danish definite singular forms in native contexts',()=>{
 const ids = s.rows.map(row => row.entry.entryId).sort();
 expect(ids).toHaveLength(2);
 expect(publishedWords('da').flatMap(word => word.entryId && ids.includes(word.entryId) ? [word.entryId] : []).sort()).toEqual(ids);
 for(const r of s.rows){const e=publishedCatalog.entries.find(e=>e.entryId===r.entry.entryId)!,w=publishedWords('da').find(w=>w.entryId===e.entryId)!;expect(e.exerciseType).toBe('grammar-completion');expect(e.grammaticalGender).toBe('common');expect(e.grammaticalNumber).toBe('singular');expect(gameplayWordLevel(w,'da')).toBe(r.level);expect(answerMatches(e,r.entry.displayWord.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);expect(answerMatches(e,r.entry.displayWord.slice(0,-2).toLowerCase(),publishedCatalog.languageVariants.da)).toBe(false);expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(eligibleGameplayWords([w],'medium','da',{type:'category',categoryKey:'id:practice-wordclasses'})).toHaveLength(1);expect(eligibleGameplayWords([w],'easy','da')).toHaveLength(0);for(const l of Object.keys(publishedCatalog.languageVariants)){const p=exerciseHint(publishedCatalog,e,l as any)!;expect(p.hint).not.toBe(p.vagueHint);expect(p.hint).toContain(e.exercisePrompt);expect(p.vagueHint).toContain(e.exercisePrompt);}}
});
it('preserves the33 specifically reviewed existing clue pairs and all Babblarna exceptions',()=>{for(const r of s.reviewedOld){const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!,p=exerciseHint(publishedCatalog,e,r.language as any)!;for(const field of ['hint','vagueHint'] as const){const text=formatHintText(r.pair[field],r.language as any);expect(p[field]).toBe(e.language===r.language?latestClue(e,field,text):text);}}for(let i=0;i<6;i++){const w=publishedWords('da').find(w=>w.entryId==='danish.babblarna.'+i)!;expect(isSeparateLevelWord(w)).toBe(true);expect(eligibleGameplayWords([w],['easy','medium','hard'],'da')).toHaveLength(0);expect(eligibleGameplayWords([w],'easy','da',{type:'category',categoryKey:'id:legacy-426162626c61726e61'})).toHaveLength(1);}expect(s.newEntries).toBe(2);expect(s.newGrammarEntries).toBe(2);expect(s.reviewedPairs).toBe(57);expect(s.complete).toBe(false);});
it('retains playable native input alphabets for all12 foreign source contexts',()=>{for(const id of s.sourceContextIds){const e=publishedCatalog.entries.find(e=>e.entryId===id)!;expect(isWordSolved(e.acceptedAnswers[0].normalize('NFC').toUpperCase(),new Set(alphabetFor(e.inputAlphabetId)))).toBe(true);}for(let n=615;n<=620;n++){const e=publishedCatalog.entries.find(e=>e.entryId==='legacy.sr.0'+n)!;expect(e.inputAlphabetId).toBe('sv');expect(e.acceptedAnswers[0]).toMatch(/^[A-Z]+$/);}});
