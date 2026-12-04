import {answerMatches} from '@/content/answers';
import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
import source from '../../content/source/danish-167.json';
for(const r of source.rows)it('preserves reviewed '+r.locale+' clues for '+r.answer,()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;const l=r.locale as ContentLanguage;
 expect(e.displayWord).toBe(r.answer);expect(exerciseHint(publishedCatalog,e,l)).toEqual(r.after);
 const w=publishedWords('da').find(w=>w.entryId===r.entryId)!;const shown=getHintInLanguage(w,'da',l);
 expect(shown.translationAvailable).toBe(true);expect(shown.hint).toBe(formatHintText(r.after.hint,l));expect(shown.vagueHint).toBe(formatHintText(r.after.vagueHint,l));expect(shown.hint).not.toBe(shown.vagueHint);
});
it('preserves catalogue totals and audited scope',()=>{expect(source.rows).toHaveLength(144);expect(source.newEntries).toBe(0);expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedWords('da')).toHaveLength(1705);});
// Exact written answers, not exclusive real-world properties.
const contrasts={"UHØFLIG": "VENLIG", "ORDENTLIG": "RODET", "RODET": "ORDENTLIG", "FATTIG": "RIG", "NEM": "VANSKELIG", "FRISK": "GAMMEL", "MODEN": "UMODEN", "LUNKEN": "ISKOLD", "ISKOLD": "VARM", "KUNSTIG": "NATURLIG", "VELKENDT": "UKENDT", "LANGSIGTET": "KORTSIGTET"};
for(const [answer,wrong] of Object.entries(contrasts))it("matches target "+answer+" rather than "+wrong,()=>{const e=publishedCatalog.entries.find(e=>e.language==="da"&&e.displayWord===answer&&e.partOfSpeech==="adjective")!;expect(answerMatches(e,answer,publishedCatalog.languageVariants.da)).toBe(true);expect(answerMatches(e,wrong,publishedCatalog.languageVariants.da)).toBe(false);});
