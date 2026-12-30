import {latestAnswer,withoutKeptCopies} from './readClues';
import icelandicReviews from '../../docs/content-review/icelandic-ordinary-swedish-links.json';
import addedWords from "../../content/source/added-words.json";
// Words added later are checked by their own tests, so they do not change these historical totals.
const laterSwedishPeerIds = new Set([...icelandicReviews.swedishPeerEntries, ...addedWords].map(entry => entry.entryId));
import later136 from '../../content/source/danish-136.json';
const later136Ids=new Set(later136.rows.map(r=>r.entry.entryId));
import later135 from '../../content/source/danish-135.json';
const later135Ids=new Set(later135.rows.map(r=>r.entry.entryId));
import {it,expect} from 'vitest';
import source from '../../content/source/danish-132.json';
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
 expect(entry.displayWord).toBe(latestAnswer(entry.entryId,row.answer));expect(entry.acceptedAnswers).toEqual(row.acceptedAnswers.map(word=>latestAnswer(entry.entryId,word)));expect(entry.categoryIds).toEqual(row.categoryIds);
 expect({hint:entry.hint,vagueHint:entry.vagueHint}).toEqual(reviewedOrApprovedClues(entry,row.original));expect(exerciseHint(publishedCatalog,entry,'da')).toEqual(expected);
 const result=getHintInLanguage(words.get(row.entryId)!,entry.language,'da');expect(result.translationAvailable).toBe(true);
 expect(result.hint).toBe(formatHintText(expected.hint,'da'));expect(result.vagueHint).toBe(formatHintText(expected.vagueHint,'da'));
 expect(expected.hint).not.toBe(expected.vagueHint);expect(row.exactTranslationClaim).toBe(false);
});
for(const row of source.native)it('preserves the separate Danish target '+row.displayWord,()=>{
 const entry=entries.get(row.entryId)!;expect(withoutKeptCopies(entry,row)).toEqual(row);
 expect(exerciseHint(publishedCatalog,entry,'da')).toEqual({hint:row.hint,vagueHint:row.vagueHint});
 expect(answerMatches(entry,row.displayWord.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);
});
it('retains both explicitly accepted cousin forms and avoids a fabricated sex requirement',()=>{
 for(const id of ['shared.next.0306.de','extension.fr.sv.0306']){
  const entry=entries.get(id)!;
  expect(answerMatches(entry,'cousin',publishedCatalog.languageVariants[entry.language])).toBe(true);
  expect(answerMatches(entry,'cousine',publishedCatalog.languageVariants[entry.language])).toBe(true);
  expect(exerciseHint(publishedCatalog,entry,'da')!.hint).toContain('Et barn');
 }
});
it('removes literal compound glosses only in selected Danish Trollmor directions',()=>{
 const changes=source.changes.filter(r=>r.conceptId==='legacy.sv.0453');expect(changes).toHaveLength(10);
 for(const row of changes){expect(row.after.hint).not.toMatch(/mor|trold/i);expect(row.after.vagueHint).not.toMatch(/mor|trold/i);expect(row.after.hint).toContain('elleve');}
 expect(publishedWords('da').filter(w=>!later136Ids.has(w.entryId!)).filter(w=>!later135Ids.has(w.entryId!))).toHaveLength(1691);expect(publishedCatalog.entries.filter(e=>!later135Ids.has(e.entryId)&&!later136Ids.has(e.entryId)&&!e.entryId.startsWith('sv.sign.common.')&&!laterSwedishPeerIds.has(e.entryId)&&!e.entryId.startsWith('everyday.'))).toHaveLength(19436);expect(source.changes).toHaveLength(13);expect(source.reviewedPairs).toBe(126);expect(source.newEntries).toBe(0);
});
it('adds an independent story clue while retaining the full French and Finnish answer',()=>{
 for(const id of ['extension.fr.sv.0460','legacy.sv.0460.fi']){const row=source.changes.find(c=>c.entryId===id)!;expect(row.after.vagueHint).toContain('en abe og en hest');expect(row.after.vagueHint).toContain('hele');}
 expect(source.changes.find(c=>c.entryId==='legacy.sv.0495')!.after.vagueHint).toContain('Fire fingre');
});
