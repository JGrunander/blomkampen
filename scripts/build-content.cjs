const fs=require('node:fs'),path=require('node:path');
const {root,readBank,assertValid,validation,loadTS}=require('./content-tools.cjs');
const bank=readBank();assertValid(bank);
const entries=bank.entries.filter(e=>e.reviewStatus==='published'&&e.exerciseType!=='swedish-sign').map(({reviewNote,source,partOfSpeechReviewed,categoryLabel,...entry})=>entry);
const media=loadTS('src/content/media.ts').availableMediaIds;
const publication=validation.validatePackage({...bank,entries},{forPublication:true,enabledLanguages:Object.keys(bank.languageVariants),availableInputModes:['alphabet','hanzi-tiles','pinyin','kana','hangul'],availableMediaIds:media});
if(!publication.valid)throw Error(publication.issues.slice(0,20).map(i=>`${i.entryId}: ${i.message}`).join('\n'));
const supported={sv:'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖÉ',en:'ABCDEFGHIJKLMNOPQRSTUVWXYZ',sr:'АБВГДЂЕЖЗИЈКЛЉМНЊОПРСТЋУФХЦЧЏШ'};
for(const e of entries)if(supported[e.language]){const alphabet=supported[e.inputAlphabetId];if(!alphabet||e.acceptedAnswers.some(a=>[...a].some(c=>!alphabet.includes(c)&&c!==' '&&c!=='-')))throw Error(`Unsupported input in existing alphabet game: ${e.entryId}`);}
const ids=new Set(entries.flatMap(e=>e.categoryIds));
const published={schemaVersion:1,languageVariants:bank.languageVariants,categories:bank.categories.filter(c=>ids.has(c.id)),entries};
fs.writeFileSync(path.join(root,'src/content/published.json'),JSON.stringify(published)+'\n');
fs.writeFileSync(path.join(root,'src/content/category-index.json'),JSON.stringify(published.categories)+'\n');
console.log(`Content: ${entries.length} published, ${bank.entries.length-entries.length} drafts/review`);
