const assert = require('node:assert/strict');
const fs = require('node:fs');
const source = require('../content/source/norwegian-bokmal-33.json');
const idFor = row => `nursery.lyric.nb-${row.key}.nb`;
const categoryId = 'legacy-4261726e7669736f72';
function applyNurseryLyrics(bank) {
  const entries = [...bank.entries];
  for(const row of source.rows){
    assert.ok(!entries.some(e=>e.entryId===idFor(row)));
    assert.equal((row.prompt.match(/＿+/gu)??[]).length,1);
    assert.ok(!row.prompt.toUpperCase().includes(row.answer));
    assert.ok(!row.title.toUpperCase().includes(row.answer));
    assert.deepEqual(Object.keys(row.clues).sort(),Object.keys(bank.languageVariants).sort());
    entries.push({entryId:idFor(row),conceptId:`nursery.lyric.nb-${row.key}`,
      language:'nb',categoryIds:[categoryId],displayWord:row.answer,acceptedAnswers:[row.answer],
      hint:row.clues.nb.hint,vagueHint:row.clues.nb.vagueHint,
      hintTranslations:Object.fromEntries(Object.entries(row.clues).filter(([l])=>l!=='nb')),
      difficulty:row.level==='easy'?'easy':'hard',exerciseType:'nursery-lyric',
      reviewStatus:'published',inputAlphabetId:'nb',partOfSpeech:row.partOfSpeech,
      lyricPrompt:row.prompt,lyricSongTitle:row.title,reviewNote:source.rightsNote,
    });
  }
  return require('./norwegian-bokmal-34.cjs').applySwedishSignClues({...bank,entries,categories:bank.categories.map(c=>c.id===categoryId?{...c,labels:{...c.labels,nb:'🎵 Barnesanger'}}:c)});
}
if(require.main===module){
 const {loadTS}=require('./content-tools.cjs');
 const {exerciseHint}=loadTS('src/content/exercises.ts');
 const bank=JSON.parse(fs.readFileSync('src/content/published.json'));
 const levels=JSON.parse(fs.readFileSync('src/content/word-levels-norwegian-continuation.json')).nb;
 let lookups=0;
 for(const row of source.rows){
  const entry=bank.entries.find(e=>e.entryId===idFor(row));
  assert.equal(entry.lyricPrompt,row.prompt);
  assert.deepEqual(levels[entry.entryId],{word:row.answer,level:row.level});
  for(const lang of Object.keys(bank.languageVariants)){
   const pair=exerciseHint(bank,entry,lang);
   assert.equal(pair.hint,row.clues[lang].hint);
   assert.equal(pair.vagueHint,row.clues[lang].vagueHint);
   assert.notEqual(pair.hint,pair.vagueHint);
   lookups++;
  }
 }
 assert.equal(lookups,44);
 console.log({nativeBokmalNurseryWords:source.rows.length,realClueLookups:lookups});
}
module.exports={applyNurseryLyrics};
