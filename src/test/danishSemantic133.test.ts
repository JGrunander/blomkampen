import icelandicReviews from '../../docs/content-review/icelandic-ordinary-swedish-links.json';
import addedWords from "../../content/source/added-words.json";
// Words added later are checked by their own tests, so they do not change these historical totals.
const laterSwedishPeerIds = new Set([...icelandicReviews.swedishPeerEntries, ...addedWords].map(entry => entry.entryId));
import later136 from '../../content/source/danish-136.json';
const later136Ids=new Set(later136.rows.map(r=>r.entry.entryId));
import later135 from '../../content/source/danish-135.json';
const later135Ids=new Set(later135.rows.map(r=>r.entry.entryId));
import {it,expect} from 'vitest';
import source from '../../content/source/danish-133.json';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {answerMatches} from '@/content/answers';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
import {reviewedOrApprovedClues} from './helpers/approvedClues';
const entries=new Map(publishedCatalog.entries.map(e=>[e.entryId,e]));
const words=new Map((Object.keys(publishedCatalog.languageVariants) as ContentLanguage[]).flatMap(l=>publishedWords(l)).map(w=>[w.entryId,w]));
for(const row of source.rows)it('keeps context and reviewed Danish clues for '+row.entryId,()=>{
 const entry=entries.get(row.entryId)!;const change=source.changes.find(c=>c.entryId===row.entryId);const expected=change?.after??row.pair;
 expect(entry.displayWord).toBe(row.answer);expect(entry.acceptedAnswers).toEqual(row.acceptedAnswers);expect(entry.categoryIds).toEqual(row.categoryIds);
 expect({hint:entry.hint,vagueHint:entry.vagueHint}).toEqual(reviewedOrApprovedClues(entry,row.original));expect(exerciseHint(publishedCatalog,entry,'da')).toEqual(expected);
 const result=getHintInLanguage(words.get(row.entryId)!,entry.language,'da');expect(result.translationAvailable).toBe(true);
 expect(result.hint).toBe(formatHintText(expected.hint,'da'));expect(result.vagueHint).toBe(formatHintText(expected.vagueHint,'da'));
 expect(expected.hint).not.toBe(expected.vagueHint);expect(row.exactTranslationClaim).toBe(false);
});
for(const row of source.native)it('preserves the separate Danish target '+row.displayWord,()=>{
 const entry=entries.get(row.entryId)!;expect(entry).toEqual(row);
 expect(exerciseHint(publishedCatalog,entry,'da')).toEqual({hint:row.hint,vagueHint:row.vagueHint});
 expect(answerMatches(entry,row.displayWord.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);
});
it('specifies the actual local format and required full Finnish titles',()=>{
 for(const id of ['pop.image.legomasters.fi','pop.image.maskedsinger.fi','pop.image.fortet.fi']){
  const entry=entries.get(id)!;const pair=exerciseHint(publishedCatalog,entry,'da')!;
  expect(pair.hint).toContain('fulde finske programtitel');expect(pair.vagueHint).toContain('landebetegnelsen');
  expect(answerMatches(entry,entry.displayWord.replace(/ SUOMI$/,''),publishedCatalog.languageVariants.fi)).toBe(false);
  expect(answerMatches(entry,entry.displayWord,publishedCatalog.languageVariants.fi)).toBe(true);
 }
 for(const id of ['pop.tv.idol.sv','pop.tv.idol.sv.nb']){
  const e=entries.get(id)!;expect(exerciseHint(publishedCatalog,e,'da')!.vagueHint).toContain('fire bogstaver');
  expect(answerMatches(e,'AMERICAN IDOL',publishedCatalog.languageVariants[e.language])).toBe(false);
 }
});
it('preserves totals and reviews the complete bounded TV queue without new words',()=>{
 expect(source.rows).toHaveLength(113);expect(source.native).toHaveLength(18);expect(source.reviewedPairs).toBe(131);expect(source.changes).toHaveLength(12);expect(source.newEntries).toBe(0);
 expect(publishedWords('da').filter(w=>!later136Ids.has(w.entryId!)).filter(w=>!later135Ids.has(w.entryId!))).toHaveLength(1691);expect(publishedCatalog.entries.filter(e=>!later135Ids.has(e.entryId)&&!later136Ids.has(e.entryId)&&!e.entryId.startsWith('sv.sign.common.')&&!laterSwedishPeerIds.has(e.entryId)&&!e.entryId.startsWith('everyday.'))).toHaveLength(19436);expect(source.remainingHistoricalContexts).toBe(0);
});
