import {readFileSync} from 'node:fs';
import {answerMatches} from '@/content/answers';
import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
import source from '../../content/source/danish-168.json';
for(const r of source.rows)it('preserves reviewed '+r.locale+' clues for '+r.answer,()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;const l=r.locale as ContentLanguage;
 expect(e.displayWord).toBe(r.answer);expect(exerciseHint(publishedCatalog,e,l)).toEqual(r.after);
 const w=publishedWords('da').find(w=>w.entryId===r.entryId)!;const shown=getHintInLanguage(w,'da',l);
 expect(shown.translationAvailable).toBe(true);expect(shown.hint).toBe(formatHintText(r.after.hint,l));expect(shown.vagueHint).toBe(formatHintText(r.after.vagueHint,l));expect(shown.hint).not.toBe(shown.vagueHint);
});
it('preserves catalogue totals and audited scope',()=>{expect(source.rows).toHaveLength(192);expect(source.newEntries).toBe(0);expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedWords('da')).toHaveLength(1705);});
// Exact written answers, not exclusive properties or diagnoses.
const contrasts={"SIKKER": "FARLIG", "FULD": "TOM", "MÆT": "SULTEN", "BESKIDT": "REN", "PÆN": "RODET", "RAR": "OND", "KLOG": "DUM", "VÅGEN": "SOVENDE", "HALV": "HEL", "VILD": "TAM", "GOD": "DÅRLIG", "ENS": "FORSKELLIG", "DÅRLIG": "GOD", "LUN": "ISKOLD", "SJOV": "KEDELIG", "RASK": "SYG"};
for(const [answer,wrong] of Object.entries(contrasts))it("matches target "+answer+" rather than "+wrong,()=>{const e=publishedCatalog.entries.find(e=>e.language==="da"&&e.displayWord===answer&&e.partOfSpeech==="adjective")!;expect(answerMatches(e,answer,publishedCatalog.languageVariants.da)).toBe(true);expect(answerMatches(e,wrong,publishedCatalog.languageVariants.da)).toBe(false);});

it("reconciles all122 current vocabulary adjectives with1464 distinct scoped pairs",()=>{
 const rows=Array.from({length:10},(_,i)=>JSON.parse(readFileSync(`content/source/danish-${159+i}.json`,"utf8")).rows as Array<{entryId:string;locale:string}>).flat();
 const expected=publishedCatalog.entries.filter(e=>e.language==="da"&&e.exerciseType==="vocabulary"&&e.partOfSpeech==="adjective").map(e=>e.entryId).sort();
 expect(expected).toHaveLength(122);expect(rows).toHaveLength(1464);expect(new Set(rows.map(r=>r.entryId+"|"+r.locale)).size).toBe(1464);
 expect([...new Set(rows.map(r=>r.entryId))].sort()).toEqual(expected);
 for(const id of expected)expect(rows.filter(r=>r.entryId===id).map(r=>r.locale).sort()).toEqual(Object.keys(publishedCatalog.languageVariants).sort());
});
