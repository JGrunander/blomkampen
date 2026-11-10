import {expect,it} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {gameplayWordLevel,wordLevelDecisions} from '@/utils/wordLevels';
import {eligibleGameplayWords,isSeparateLevelWord,wordMatchesFilter} from '@/utils/wordSelection';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import {answerMatches} from '@/content/answers';
import source from '../../content/source/danish-79.json';
import audit from '../../docs/content-review/danish-sv-sr-beginner-current.json';
it('plays25 new native nouns at their own exact levels with all12 clue directions',()=>{
 const words=publishedWords('da'),alphabet=new Set(alphabetFor('da'));expect(words).toHaveLength(1366);let n=0;
 for(const r of source.rows){const e=publishedCatalog.entries.find(e=>e.entryId===r.entry.entryId)!,w=words.find(w=>w.entryId===e.entryId)!;expect(gameplayWordLevel(w,'da')).toBe(r.level);expect(wordLevelDecisions.da[e.entryId].word).toBe(e.displayWord);expect(isWordSolved(w.word,alphabet),e.entryId).toBe(true);expect(answerMatches(e,w.word.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);for(const l of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const p=exerciseHint(publishedCatalog,e,l)!;expect(p?.hint,e.entryId+'/'+l).toBeTruthy();expect(p.hint).not.toBe(p.vagueHint);for(const text of [p.hint,p.vagueHint])expect(text.toUpperCase().match(/[\p{L}\p{M}]+/gu)||[]).not.toContain(e.displayWord);n++;}}expect(n).toBe(300);
 const easy=eligibleGameplayWords(words,'easy','da');expect(easy).toHaveLength(349);expect(new Set(easy.map(w=>w.word)).size).toBe(349);expect(easy.some(w=>w.word==='LIM')).toBe(true);expect(easy.some(w=>w.word==='BLYANT')).toBe(false);const separate=words.filter(isSeparateLevelWord);expect(separate).toHaveLength(6);for(const w of separate)expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(false);
});
it('repairs only the six reviewed incoming meanings and keeps broader cousins,clothing and lyrics open',()=>{
 for(const r of source.incomingReviews){const e=publishedCatalog.entries.find(e=>e.entryId===r.sourceEntryId)!,t=publishedCatalog.entries.find(e=>e.entryId===r.targetEntryId)!;expect(equivalentEntry(publishedCatalog,e,'da')?.entryId).toBe(t.entryId);expect(exerciseHint(publishedCatalog,e,'da')).toEqual({hint:t.hint,vagueHint:t.vagueHint});expect(gameplayWordLevel(publishedWords('da').find(w=>w.entryId===t.entryId)!,'da')).toBe(r.retainedLevel);}
 expect(audit.languages.sv.unlinkedContexts).toBe(7);expect(audit.languages.sr.unlinkedContexts).toBe(5);expect(audit.languages.sv.missingDanishSupport).toBe(0);expect(audit.languages.sr.missingDanishSupport).toBe(0);for(const id of ['legacy.sv.0306','legacy.sv.0495','legacy.sr.0495','nursery.lyric.sr-jez.1.sr'])expect(equivalentEntry(publishedCatalog,publishedCatalog.entries.find(e=>e.entryId===id)!,'da')).toBeNull();
});
it('records real plural clothing and preserves the preferred article limitation for PAP',()=>{
 for(const id of ['danish.selected.vanter','danish.selected.handsker']){const e=publishedCatalog.entries.find(e=>e.entryId===id)!;expect(e.grammaticalGender).toBe('common');expect(e.grammaticalNumber).toBe('plural');}expect(publishedCatalog.entries.find(e=>e.entryId==='danish.selected.vanter')!.hint).toMatch(/^Varm håndbeklædning/);const pap=source.rows.find(r=>r.entry.displayWord==='PAP')!;expect(pap.reviewedGenders).toEqual(['neuter','common']);expect(pap.entry.grammaticalGender).toBe('neuter');expect(pap.entry.grammaticalNumber).toBeUndefined();
});
