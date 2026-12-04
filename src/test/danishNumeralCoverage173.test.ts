import {it,expect} from 'vitest';
import {execFileSync} from 'node:child_process';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {answerMatches} from '@/content/answers';
import {gameplayWordLevel} from '@/utils/wordLevels';
const ledger=JSON.parse(execFileSync(process.execPath,['scripts/audit-danish-numerals-173.cjs'],{encoding:'utf8'})) as {scopedEntries:number;scopedPairMatches:number;cardinals:number;ordinals:number;newEntries:number;newSemanticReviewedPairs:number;wholeCategoryAccepted:boolean;excludedSongContextEntryIds:string[];entryRows:{entryId:string;answer:string;acceptedAnswers:string[];level:string}[]};
it('reconciles540 historical pairs without counting songs or new semantic acceptance',()=>{
 expect(ledger.scopedEntries).toBe(45);expect(ledger.scopedPairMatches).toBe(540);expect(ledger.cardinals).toBe(30);expect(ledger.ordinals).toBe(15);expect(ledger.newEntries).toBe(0);expect(ledger.newSemanticReviewedPairs).toBe(0);expect(ledger.wholeCategoryAccepted).toBe(false);expect(ledger.excludedSongContextEntryIds).toHaveLength(3);
});
for(const row of ledger.entryRows)it(`plays the independently recorded level and exact accepted forms for ${row.entryId}`,()=>{
 const entry=publishedCatalog.entries.find(e=>e.entryId===row.entryId)!;
 const word=publishedWords('da').find(w=>w.entryId===row.entryId)!;
 expect(gameplayWordLevel(word,'da')).toBe(row.level);
 for(const answer of row.acceptedAnswers)expect(answerMatches(entry,answer,publishedCatalog.languageVariants.da)).toBe(true);
 expect(answerMatches(entry,'IKKE ET TALORD',publishedCatalog.languageVariants.da)).toBe(false);
});
