import {wordMatchesFilter} from '@/utils/wordSelection';
import {expect,it} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import {gameplayWordLevel} from '@/utils/wordLevels';
import source from '../../content/source/finnish-grammar-expansion-03.json';
it('publishes48 native tasks with individually assessed playable Finnish answers across six areas',()=>{expect(source.rows).toHaveLength(48);expect(new Set(source.rows.map(r=>r.area)).size).toBe(6);const words=publishedWords('fi');for(const r of source.rows){const w=words.find(w=>w.entryId===r.entry.entryId)!;expect(gameplayWordLevel(w,'fi')).toBe(r.level);expect(isWordSolved(w.word,new Set(alphabetFor('fi')))).toBe(true);expect(w.inputAlphabetId).toBe('fi');}});
it('preserves concrete Finnish contrasts rather than foreign grammar equivalents',()=>{const a=(area:string)=>source.rows.filter(r=>r.area===area).map(r=>r.entry.acceptedAnswers[0]);expect(a('object-case-contrasts')).toEqual(['OMENAN','OMENAA','TALO','TALON','HÄNET','HÄNTÄ']);expect(a('question-clitics')).toEqual(['ONKO','PUHUTKO','TULEEKO','PIDÄTKÖ','EIKÖ','SINÄKÖ']);expect(a('possessive-suffixes')).toEqual(['KIRJANI','KIRJASI','KIRJANSA','KIRJAMME','KIRJANNE','KIRJANSA']);expect(a('wordclasses-connectors-adverbs')).toContain('HITAASTI');});
it('resolves both clue choices in all576 language directions while retaining native context',()=>{let n=0;for(const r of source.rows){const e=publishedCatalog.entries.find(e=>e.entryId===r.entry.entryId)!;for(const l of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const p=exerciseHint(publishedCatalog,e,l)!;expect(p.hint).not.toBe(p.vagueHint);expect(p.hint.endsWith(e.exercisePrompt!)).toBe(true);expect(p.vagueHint.endsWith(e.exercisePrompt!)).toBe(true);n++;}}expect(n).toBe(576);});
it('checks the entire1297-entry Finnish bank for playable answers and12 independent clue languages',()=>{
 const words=publishedWords('fi');expect(words).toHaveLength(1297);const keys=new Set(alphabetFor('fi'));for(const w of words)expect(isWordSolved(w.word,keys),w.entryId).toBe(true);
 let n=0;for(const e of publishedCatalog.entries.filter(e=>e.language==='fi'))for(const l of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const p=exerciseHint(publishedCatalog,e,l);expect(p?.hint.trim(),e.entryId+'/'+l).toBeTruthy();expect(p?.vagueHint?.trim(),e.entryId+'/'+l).toBeTruthy();expect(p!.hint).not.toBe(p!.vagueHint);n++;}expect(n).toBe(15564);
});

it('preserves separate exceptions and archived nursery exclusion while filling five Norwegian support gaps',()=>{const words=publishedWords('fi');const bab=words.filter(w=>w.category==='Babblarna'||w.categoryIds?.includes('legacy-426162626c61726e61'));expect(bab).toHaveLength(6);for(const w of bab)expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(false);for(const p of source.supportPatches){const w=words.find(w=>w.entryId===p.entryId)!;expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(false);const e=publishedCatalog.entries.find(e=>e.entryId===p.entryId)!;expect(exerciseHint(publishedCatalog,e,'nb')).toEqual(p.pair);}});
