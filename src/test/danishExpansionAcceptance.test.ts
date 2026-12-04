import {expect,it} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {gameplayWordLevel,wordLevelDecisions} from '@/utils/wordLevels';
import {eligibleGameplayWords,isSeparateLevelWord,wordMatchesFilter} from '@/utils/wordSelection';
import {exerciseHint} from '@/content/exercises';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import source01 from '../../content/source/danish-grammar-expansion-01.json';
import source02 from '../../content/source/danish-grammar-expansion-02.json';
import source03 from '../../content/source/danish-grammar-expansion-03.json';
it('accepts the88 native extension tasks against exact canonical levels,distinct contexts and preserved exceptions',()=>{
 const sources=[...source01.rows,...source02.rows,...source03.rows];expect(sources).toHaveLength(88);expect(new Set(sources.map(r=>r.entry.entryId)).size).toBe(88);expect(new Set(sources.map(r=>r.entry.exercisePrompt)).size).toBe(88);
 const words=publishedWords('da'),ordinary=words.filter(w=>!isSeparateLevelWord(w));
 expect(new Set(words.map(w=>w.entryId)).size).toBe(words.length);
 for(const w of ordinary){const d=wordLevelDecisions.da[w.entryId!]!;expect(d.word,w.entryId).toBe(w.word.normalize('NFC').replace(/ß/g,'ẞ').toUpperCase());expect(gameplayWordLevel(w,'da'),w.entryId).toBe(d.level);}
 for(const r of sources){const w=words.find(w=>w.entryId===r.entry.entryId)!;expect(gameplayWordLevel(w,'da')).toBe(r.level);expect(w.exerciseType).toBe('grammar-completion');}
 const easy=eligibleGameplayWords(words,'easy','da');const uniqueEasyAnswers=new Set(easy.map(w=>w.word)).size;
 const grammar=publishedCatalog.entries.filter(e=>e.language==='da'&&e.exerciseType==='grammar-completion');
 let lookups=0;for(const e of grammar)for(const l of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const h=exerciseHint(publishedCatalog,e,l)!;expect(h?.hint,e.entryId+'/'+l).toBeTruthy();expect(h?.vagueHint,e.entryId+'/'+l).toBeTruthy();expect(h?.hint,e.entryId+'/'+l).not.toBe(h?.vagueHint);for(const text of [h.hint,h.vagueHint])for(const a of e.acceptedAnswers)expect(text.toUpperCase().match(/[\p{L}\p{M}]+/gu)||[],e.entryId+'/'+l+'/'+a).not.toContain(a);lookups++;}expect(lookups).toBe(grammar.length * Object.keys(publishedCatalog.languageVariants).length);for(const r of sources)expect(isWordSolved(r.entry.displayWord,new Set(alphabetFor('da')))).toBe(true);
 const separate=words.filter(isSeparateLevelWord);expect(separate).toHaveLength(6);for(const w of separate)expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(false);
 console.log({danishEntries:words.length,ordinaryAssessedEntries:ordinary.length,nativeExtensionTasks:sources.length,grammarEntries:grammar.length,activeEasyEntries:easy.length,uniqueActiveEasyAnswers:uniqueEasyAnswers,grammarClueLookups:lookups,beginner400GoalMet:uniqueEasyAnswers>=400,wholeLanguageComplete:false,deviceAcceptance:'OPEN'});
});
