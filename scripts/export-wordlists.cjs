const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..');
const {loadTS}=require('./content-tools.cjs');
const {applyGrammarReview}=loadTS('src/content/grammarReview.ts');
const bank=applyGrammarReview(require('./catalog-shards.cjs').readBank(),JSON.parse(fs.readFileSync(path.join(root,'src/content/reviews/grammar-foundation.json'),'utf8')));
const escape=v=>String(v??'').replace(/\|/g,'\\|').replace(/\r?\n/g,' ');
for(const [lang,file] of [['sv','ORDLISTA_SVENSKA.md'],['en','WORDLIST_ENGLISH.md'],['sr','RECNIK_SRPSKI.md']]) {
 const words=bank.entries.filter(e=>e.language===lang&&e.reviewStatus==='published'&&e.exerciseType!=='swedish-sign');
 const lines=[`# Blomkampen – ${bank.languageVariants[lang].name}`,'',`${words.length} publicerade poster. Källa: src/content/catalog/.`,'','| Ord | Kategori | Nivå | Ledtråd | Vag ledtråd |','|---|---|---|---|---|',...words.map(e=>`| ${[e.acceptedAnswers[0],bank.categories.find(c=>c.id===e.categoryIds[0])?.labels[lang]??e.categoryLabel,e.difficulty,e.hint,e.vagueHint].map(escape).join(' | ')} |`),''];
 fs.writeFileSync(path.join(root,'public/docs',file),lines.join('\n'));
 console.log(file+': '+words.length);
}

