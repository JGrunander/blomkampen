import easy10 from '../../content/source/easy-vocabulary-10-2026-11-04.json';
import {eligibleGameplayWords} from '@/utils/wordSelection';
import connectors09 from '../../content/source/connectors-09-2026-11-04.json';
import pronouns08 from '../../content/source/pronouns-08-2026-11-04.json';
import pronouns07 from '../../content/source/pronouns-07-2026-11-03.json';
import connectors from '../../content/source/connectors-06-2026-11-03.json';
import {describe,it,expect} from 'vitest';
import pilotIds from '../../docs/content-review/icelandic-ordinary-pilot-ids.json';
import linkedIcelandic from '../../docs/content-review/icelandic-ordinary-swedish-links.json';
import icelandicPilot from '@/content/icelandic-ordinary-pilot.json';
import sourceIcelandic01 from '../../content/source/icelandic-01.json';
import sourceIcelandic02 from '../../content/source/icelandic-02.json';
import sourceIcelandic03 from '../../content/source/icelandic-03.json';
import sourceIcelandic04 from '../../content/source/icelandic-04.json';
import sourceIcelandic06 from '../../content/source/icelandic-06.json';
import sourceIcelandic07 from '../../content/source/icelandic-07.json';
import sourceIcelandic08 from '../../content/source/icelandic-08.json';
import sourceIcelandic09 from '../../content/source/icelandic-09.json';
import sourceIcelandic10 from '../../content/source/icelandic-10.json';
import sourceIcelandic11 from '../../content/source/icelandic-11.json';
import sourceIcelandic14 from '../../content/source/icelandic-14.json';
import sourceIcelandic15 from '../../content/source/icelandic-15.json';
import sourceIcelandic18 from '../../content/source/icelandic-18.json';
import sourceIcelandic19 from '../../content/source/icelandic-19.json';
import sourceIcelandic22 from '../../content/source/icelandic-22.json';
import sourceIcelandic23 from '../../content/source/icelandic-23.json';
import sourceIcelandic291 from '../../content/source/icelandic-291.json';
import sourceIcelandic292 from '../../content/source/icelandic-292.json';
import sourceIcelandic293 from '../../content/source/icelandic-293.json';
import sourceIcelandic294 from '../../content/source/icelandic-294.json';
import sourceIcelandic295 from '../../content/source/icelandic-295.json';
import sourceIcelandic296 from '../../content/source/icelandic-296.json';
import sourceIcelandic300 from '../../content/source/icelandic-300.json';
import sourceIcelandic301 from '../../content/source/icelandic-301.json';
import sourceIcelandic302 from '../../content/source/icelandic-302.json';
import sourceIcelandic303 from '../../content/source/icelandic-303.json';
import sourceIcelandic304 from '../../content/source/icelandic-304.json';
import sourceIcelandic305 from '../../content/source/icelandic-305.json';
import sourceIcelandic306 from '../../content/source/icelandic-306.json';
import sourceIcelandic307 from '../../content/source/icelandic-307.json';
import sourceIcelandic308 from '../../content/source/icelandic-308.json';
import sourceIcelandic250 from '../../content/source/icelandic-250.json';
import sourceIcelandic252 from '../../content/source/icelandic-252.json';
import sourceIcelandicReviewed29 from '../../content/source/icelandic-reviewed-vocabulary-29-20261205.json';
import sourceIcelandicReviewed6 from '../../content/source/icelandic-reviewed-vocabulary-6-20261205.json';
import sourceIcelandicFoodPluralParents from '../../content/source/icelandic-food-plurals-parent-20261203.json';
import sourceIcelandicPlumAndGarlic from '../../content/source/icelandic-food-plurals-parent-20261208.json';
import source from '../../content/source/pronouns-05-2026-11-03.json';
import {gameplayWordLevel,wordLevelDecisions as levels} from '@/utils/wordLevels';
import {exerciseHint} from '@/content/exercises';
import {readFileSync} from 'node:fs';
import {isSeparateLevelWord} from '@/utils/wordSelection';
describe('new words keep word level independent from two clue forms',()=>{
 it('requires an explicit exact-answer level for every published ordinary entry',()=>{
  const bank=JSON.parse(readFileSync('src/content/published.json','utf8'));
  const seen=new Set<string>();
  for(const entry of bank.entries){
   if(isSeparateLevelWord(entry))continue;
   const word=entry.acceptedAnswers[0].normalize('NFC').replace(/ß/g,'ẞ').toUpperCase();
   const decision=(levels as any)[entry.language]?.[entry.entryId];
   expect(decision?.word,entry.entryId).toBe(word);
   expect(['easy','medium','hard'],entry.entryId).toContain(decision?.level);
   expect(entry.hint?.trim(),entry.entryId).toBeTruthy();
   expect(entry.vagueHint?.trim(),entry.entryId).toBeTruthy();
   seen.add(entry.entryId);
  }
  const {is: pilotLevels, ...publishedLevels} = levels;
  expect(seen.size).toBe(Object.values(publishedLevels).reduce((n,table)=>n+Object.keys(table).length,0));
  const legacyGrammarIds = new Set(sourceIcelandic10.rows
   .filter(row => row.entryId !== 'is.grammar.10.11')
   .map(row => row.entryId));
  // These selected home forms have explicit levels backed by their source rows.
  const reviewedHomeForms = new Map([...sourceIcelandic292.rows, ...sourceIcelandic293.rows, ...sourceIcelandic296.rows, ...sourceIcelandic301.rows, ...sourceIcelandic303.rows, ...sourceIcelandic304.rows, ...sourceIcelandic306.rows, ...sourceIcelandic308.rows]
   .map(row => [row.entryId, row]));
  for (const [id, sourceRow] of reviewedHomeForms) {
   const runtimeRow = icelandicPilot.find(row => row.entryId === id);
   expect(runtimeRow?.exerciseType,id).toBe('grammar-completion');
   expect(runtimeRow?.answer,id).toBe(sourceRow.displayWord);
   expect(runtimeRow?.level,id).toBe(sourceRow.level);
  }
  const explicitGrammar = icelandicPilot.filter(row => row.exerciseType === 'grammar-completion'
   && (row.level === 'hard' || legacyGrammarIds.has(row.entryId) || reviewedHomeForms.has(row.entryId)));
  const vocabularyIds = [...pilotIds, ...linkedIcelandic.entryIds];
  const allPilotIds = [...vocabularyIds, ...explicitGrammar.map(row => row.entryId)];
  expect(explicitGrammar.filter(row => legacyGrammarIds.has(row.entryId)).map(row => row.entryId).sort())
   .toEqual([...legacyGrammarIds].sort());
  expect(Object.keys(pilotLevels).sort()).toEqual(allPilotIds.sort());
  const sourceRows = new Map([
   ...sourceIcelandic01.rows,
   ...sourceIcelandic02.rows,
   ...sourceIcelandic03.rows,
   ...sourceIcelandic04.rows,
   ...sourceIcelandic06.rows,
   ...sourceIcelandic07.rows,
   ...sourceIcelandic08.rows,
   ...sourceIcelandic09.rows,
   ...sourceIcelandic11.rows,
   ...sourceIcelandic14.rows,
   ...sourceIcelandic15.rows,
   ...sourceIcelandic18.rows,
   ...sourceIcelandic19.rows,
   ...sourceIcelandic22.rows,
   ...sourceIcelandic23.rows,
   ...sourceIcelandic291.rows,
   ...sourceIcelandic294.rows,
   ...sourceIcelandic295.rows,
   ...sourceIcelandic300.rows,
   ...sourceIcelandic302.rows,
   ...sourceIcelandic305.rows,
   ...sourceIcelandic307.rows,
   ...sourceIcelandic250.rows,
   ...sourceIcelandic252.rows,
   ...sourceIcelandicReviewed29.rows,
   ...sourceIcelandicReviewed6.rows,
   ...sourceIcelandicFoodPluralParents.rows,
   ...sourceIcelandicPlumAndGarlic.rows,
  ].map(row => [row.entryId,row]));
  for (const id of vocabularyIds) {
   const row = sourceRows.get(id);
   expect(row?.exerciseType,id).toBe('vocabulary');
   expect(pilotLevels[id],id).toEqual({word:row?.acceptedAnswers[0],level:row?.level});
   expect(seen.has(id),id).toBe(false);
  }
  for (const row of explicitGrammar) {
   const decision = {word: row.answer, level: row.level};
   expect(pilotLevels[row.entryId],row.entryId).toEqual(decision);
   expect(seen.has(row.entryId),row.entryId).toBe(false);
  }
 });
 it('retains each new word level for both clues in all available clue languages',()=>{
  const bank=JSON.parse(readFileSync('src/content/published.json','utf8'));
  for(const entry of [...source.entries,...connectors.entries,...pronouns07.entries,...pronouns08.entries,...connectors09.entries,...easy10.entries]){
   const expected=(levels as any)[entry.language][entry.entryId].level;
   for(const language of Object.keys(bank.languageVariants)){
    const pair=exerciseHint(bank as any,entry as any,language as any);
    // A language being built in reviewed blocks is offered only for entries
    // whose clue/equivalent has reached that language's published catalog.
    if(!pair){expect(['nb','da']).toContain(language);if(language==='da')expect(bank.entries.some(candidate=>candidate.language==='da'&&candidate.conceptId===entry.conceptId)).toBe(false);continue;}
    expect(pair.hint).not.toBe(pair.vagueHint);
    for(const hint of [pair.hint,pair.vagueHint])expect(gameplayWordLevel({...entry,word:entry.acceptedAnswers[0],hint} as any,entry.language as any)).toBe(expected);
   }
  }
 });
});

it('includes the new short Swedish words in Easy and their ordinary categories',()=>{
 const bank=JSON.parse(readFileSync('src/content/published.json','utf8'));
 const words=easy10.entries.map(e=>({...e,word:e.acceptedAnswers[0],category:bank.categories.find((c:any)=>c.id===e.categoryIds[0]).filterKey}));
 expect(eligibleGameplayWords(words as any,'easy','sv')).toHaveLength(12);
 expect(eligibleGameplayWords(words as any,'medium','sv')).toHaveLength(0);
 expect(eligibleGameplayWords(words as any,'hard','sv')).toHaveLength(0);
 for(const w of words)expect(eligibleGameplayWords([w] as any,'easy','sv',{type:'category',categoryKey:'id:'+w.categoryIds[0]})).toHaveLength(1);
});

