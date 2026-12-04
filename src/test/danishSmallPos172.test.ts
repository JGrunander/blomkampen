import {it,expect} from 'vitest';
import {execFileSync} from 'node:child_process';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
import source from '../../content/source/danish-172.json';
for(const row of source.rows) it(`serves the clarified ${row.locale} pair for ${row.answer}`,()=>{
  const entry=publishedCatalog.entries.find(e=>e.entryId===row.entryId)!;
  const locale=row.locale as ContentLanguage;
  expect(entry.displayWord).toBe(row.answer);
  expect(exerciseHint(publishedCatalog,entry,locale)).toEqual(row.after);
  const word=publishedWords('da').find(w=>w.entryId===row.entryId)!;
  const actual=getHintInLanguage(word,'da',locale);
  expect(actual.translationAvailable).toBe(true);
  expect(actual.hint).toBe(formatHintText(row.after.hint,locale));
  expect(actual.vagueHint).toBe(formatHintText(row.after.vagueHint,locale));
});
it('retains historical evidence for132 pairs without recounting130 as new review',()=>{
  const result=JSON.parse(execFileSync(process.execPath,['scripts/audit-danish-small-pos-172.cjs'],{encoding:'utf8'}));
  expect(result).toEqual({entries:11,pairs:132,unchanged:130,clarified:2,newEntries:0,kinds:{interjection:8,'adverbial-expression':2,preposition:1},wholeDanishAccepted:false});
  expect(source.reviewedPairs).toBe(2);
  expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);
  expect(publishedWords('da')).toHaveLength(1705);
});
