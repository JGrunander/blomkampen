import {expect,it} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {gameplayWordLevel,wordLevelDecisions} from '@/utils/wordLevels';
import {eligibleGameplayWords,isSeparateLevelWord,wordMatchesFilter} from '@/utils/wordSelection';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import {exerciseHint} from '@/content/exercises';
import source01 from '../../content/source/norwegian-grammar-expansion-01.json';
import source02 from '../../content/source/norwegian-grammar-expansion-02.json';
import source03 from '../../content/source/norwegian-grammar-expansion-03.json';
it('accepts the98 native extension tasks against exact canonical levels,distinct contexts and preserved exceptions',()=>{
 const sources=[...source01.rows,...source02.rows,...source03.rows];expect(sources).toHaveLength(98);expect(new Set(sources.map(r=>r.entry.entryId)).size).toBe(98);expect(new Set(sources.map(r=>r.entry.exercisePrompt)).size).toBe(98);
 const words=publishedWords('nb'),ordinary=words.filter(w=>!isSeparateLevelWord(w));expect(words).toHaveLength(1258);expect(ordinary).toHaveLength(1252);
 for(const w of ordinary){const d=wordLevelDecisions.nb[w.entryId!]!;expect(d.word,w.entryId).toBe(w.word.normalize('NFC').replace(/ß/g,'ẞ').toUpperCase());expect(gameplayWordLevel(w,'nb'),w.entryId).toBe(d.level);}
 for(const r of sources){const w=words.find(w=>w.entryId===r.entry.entryId)!;expect(gameplayWordLevel(w,'nb')).toBe(r.level);expect(w.exerciseType).toBe('grammar-completion');}
 const easy=eligibleGameplayWords(words,'easy','nb');expect(easy.length).toBeGreaterThanOrEqual(400);const uniqueEasyAnswers=new Set(easy.map(w=>w.word)).size;expect(uniqueEasyAnswers).toBeGreaterThanOrEqual(400);
 const grammar=publishedCatalog.entries.filter(e=>e.language==='nb'&&e.exerciseType==='grammar-completion');expect(grammar).toHaveLength(124);
 let lookups=0;for(const w of words)expect(isWordSolved(w.word,new Set(alphabetFor('nb'))),w.entryId).toBe(true);for(const e of publishedCatalog.entries.filter(e=>e.language==='nb'))for(const l of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const h=exerciseHint(publishedCatalog,e,l);expect(h?.hint,e.entryId+'/'+l).toBeTruthy();expect(h?.vagueHint,e.entryId+'/'+l).toBeTruthy();expect(h?.hint,e.entryId+'/'+l).not.toBe(h?.vagueHint);lookups++;}expect(lookups).toBe(15096);
 const separate=words.filter(isSeparateLevelWord);expect(separate).toHaveLength(6);for(const w of separate)expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(false);
 console.log({norwegianEntries:words.length,ordinaryAssessedEntries:ordinary.length,nativeExtensionTasks:sources.length,grammarEntries:grammar.length,activeEasyEntries:easy.length,uniqueActiveEasyAnswers:uniqueEasyAnswers,realClueLookups:lookups,deviceAcceptance:'OPEN'});
});

it('keeps all124 Norwegian grammar tasks free of full-answer disclosures in every available clue language',()=>{for(const e of publishedCatalog.entries.filter(e=>e.language==='nb'&&e.exerciseType==='grammar-completion'))for(const l of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const h=exerciseHint(publishedCatalog,e,l)!;for(const text of [h.hint,h.vagueHint])for(const a of e.acceptedAnswers)expect(text.toUpperCase().match(/[\p{L}\p{M}]+/gu)||[],e.entryId+'/'+l+'/'+a).not.toContain(a);}});
