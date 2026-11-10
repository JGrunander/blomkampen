import {expect,it} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {eligibleGameplayWords} from '@/utils/wordSelection';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import source from '../../content/source/danish-77.json';
import source75 from '../../content/source/danish-75.json';
import source76 from '../../content/source/danish-76.json';
import inventory from '../../docs/content-review/danish-original-english400-current.json';
it('checks the remaining76 native answers,independent levels and two-clue lookup directions',()=>{
 const words=publishedWords('da'),alphabet=new Set(alphabetFor('da'));let n=0;
 for(const r of source.rows){const w=words.find(w=>w.entryId===r.targetEntryId)!,e=publishedCatalog.entries.find(e=>e.entryId===r.targetEntryId)!,en=publishedCatalog.entries.find(e=>e.entryId===r.sourceEntryId)!;expect(gameplayWordLevel(w,'da')).toBe(r.reviewedLevel);expect(isWordSolved(w.word,alphabet),r.targetWord).toBe(true);expect(equivalentEntry(publishedCatalog,en,'da')?.entryId).toBe(e.entryId);for(const l of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const p=exerciseHint(publishedCatalog,e,l)!;expect(p?.hint,e.entryId+'/'+l).toBeTruthy();expect(p.hint).not.toBe(p.vagueHint);n++;}}
 expect(n).toBe(912);const easy=eligibleGameplayWords(words,'easy','da'),unique=new Set(easy.map(w=>w.word));expect(easy).toHaveLength(380);expect(unique.size).toBe(380);expect(unique.has('BLØD')).toBe(true);expect(unique.has('TYND')).toBe(true);expect(unique.has('TANDBØRSTE')).toBe(false);console.log({activeEasy:easy.length,uniqueEasy:unique.size,remainingTo400:400-unique.size,wholeLanguageComplete:false});
});
it('keeps six semantic gaps open after all418 linked contexts have a displayed-meaning review',()=>{
 expect(new Set([...source75.rows,...source76.rows,...source.rows,...source.additionalSourceContexts].map(r=>r.sourceEntryId)).size).toBe(418);expect(inventory.individuallyReviewedLinkedSourceContexts).toBe(418);expect(inventory.remainingDistinctTargetsWithoutNativePairReview).toBe(0);expect(inventory.remainingLinkedSourceContexts).toBe(0);expect(inventory.sourceContextsWithoutDanishTarget).toBe(6);expect(inventory.supportUnavailable).toBe(0);expect(inventory.complete).toBe(false);
});
