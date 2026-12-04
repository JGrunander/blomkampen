const fs=require('node:fs'),path=require('node:path');
const {root,readBank,writeBank,assertValid,validation}=require('./content-tools.cjs');
const sourcePath='content/source/wordclass-expansion-2026-11-01.json';
const source=JSON.parse(fs.readFileSync(path.join(root,sourcePath),'utf8'));
const crypto=require('node:crypto');
const support=JSON.parse(fs.readFileSync(path.join(root,'content/source/wordclass-support-2026-11-01.json'),'utf8'));
const languages=['sv','en','sr','de','es','zh-Hans','ja','ko','fr'];
const instructions={
 sv:['Fyll i det saknade ordet.','Läs situationen och fundera på vilket ord som passar.'],
 en:['Fill in the missing word.','Read the situation and think about which word fits.'],
 sr:['Допуни реч која недостаје.','Прочитај ситуацију и размисли која реч одговара.'],
 de:['Ergänze das fehlende Wort.','Lies die Situation und überlege, welches Wort passt.'],
 es:['Completa la palabra que falta.','Lee la situación y piensa qué palabra encaja.'],
 'zh-Hans':['填入缺少的词。','读一读这个情境，想想哪个词合适。'],
 ja:['空いているところに言葉を入れましょう。','場面を読んで、どんな言葉が合うか考えましょう。'],
 ko:['빈칸에 알맞은 말을 넣어 보세요.','상황을 읽고 어떤 말이 어울리는지 생각해 보세요.'],
 fr:['Complète le mot manquant.','Lis la situation et réfléchis au mot qui convient.'],
};
const labels=['Ordklasser i meningar','Word classes in sentences','Врсте речи у реченицама','Wortarten in Sätzen','Clases de palabras en frases','句子中的词类','文の中の品詞','문장 속 품사','Classes de mots en phrases'];
const bank=readBank();
if(!bank.categories.some(c=>c.id==='practice-wordclasses'))bank.categories.push({id:'practice-wordclasses',filterKey:'practice-wordclasses',labels:Object.fromEntries(languages.map((l,i)=>[l,labels[i]]))});
const cluesChanged=JSON.stringify(bank.clueSets)!==JSON.stringify(support.clueSets);
bank.clueSets=support.clueSets;
const generated=[];
for(const [group,text]of Object.entries(source.rows)){
 const [language,partOfSpeech]=group.split('.');
 const lines=text.trim().split('\n');
 for(const [index,line]of lines.entries()){
  const [word,difficulty,direct,indirect,reading]=line.split('|');
  if(!word||!['easy','hard'].includes(difficulty)||!direct?.includes('___')||!indirect?.includes('___'))throw Error('Malformed source: '+group+' '+index);
  const meaning=support.mappings[group+'.'+index];
  if(!meaning||meaning.word!==word||meaning.sourceHash!==crypto.createHash('sha256').update(line).digest('hex'))throw Error('Meaning link needs editorial review: '+group+' '+index);
  const pair=support.clueSets[meaning.key]?.[language];
  if(!pair)throw Error('Missing native meaning support: '+group+' '+index);
  const extras=source.extraContexts?.[group]?.[word];
  const contexts=extras?[direct,indirect,...extras]:[direct];
  for(const [variant,context]of contexts.entries()){
   const entryId=`wordclass.20261101.${language}.${partOfSpeech}.${String(index).padStart(3,'0')}.${variant}`;
   const answer=['sv','en','sr','de','es','fr'].includes(language)?validation.normalizeAnswer(word,language,bank.languageVariants[language].locale):word.normalize('NFC');
   // Changing hint difficulty must never replace the exercise with another sentence.
   let prompt=['verb','adjective'].includes(partOfSpeech)?'___':context;
   const colon=prompt.search(/[:：]/);
   if(colon>=0&&colon<prompt.indexOf('___'))prompt=prompt.slice(colon+1).trim();
   if(language==='ko'&&variant===0&&extras&&prompt.includes('. '))prompt=prompt.slice(prompt.indexOf('. ')+2);
   const append=text=>prompt==='___'?(text.includes('___')?text:text+' ___'):text+'\n'+prompt;
   const clues={hint:append(pair.hint),vagueHint:append(pair.vagueHint)};
   const entry={entryId,conceptId:entryId,language,categoryIds:['practice-wordclasses'],displayWord:answer,acceptedAnswers:[answer],...clues,difficulty,exerciseType:'grammar-completion',exerciseKey:entryId,inputAlphabetId:language,partOfSpeech,partOfSpeechReviewed:true,reviewStatus:'published',supportClueKey:meaning.key,exercisePrompt:prompt,source:sourcePath,reviewNote:'Language-specific answer and context; explicit meaning-linked direct/indirect support in nine languages. Word difficulty is independent of clue difficulty. AI editorial review, not external native-speaker certification.'};
   if(language==='zh-Hans')Object.assign(entry,{reading,inputMode:'hanzi-tiles',pronunciationSystem:'pinyin',answerUnits:Array.from(answer)});
   if(language==='ja')Object.assign(entry,{reading:answer,inputMode:'kana',pronunciationSystem:'kana',answerUnits:validation.kanaInputUnits(answer)});
   if(language==='ko')Object.assign(entry,{reading:answer,inputMode:'hangul',pronunciationSystem:'hangul',answerUnits:Array.from(answer)});
   generated.push(entry);
  }
 }
}
const previous=new Map(bank.entries.filter(e=>e.entryId.startsWith('wordclass.20261101.')).map(e=>[e.entryId,e]));
const ids=new Set(generated.map(e=>e.entryId));
if(previous.size&&[...previous.keys()].some(id=>!ids.has(id)))throw Error('Refusing to remove earlier expansion entries');
let changes=0;
for(const e of generated){const old=previous.get(e.entryId);if(old){if(JSON.stringify(old)!==JSON.stringify(e)){bank.entries[bank.entries.indexOf(old)]=e;changes++;}}else{bank.entries.push(e);changes++;}}
assertValid(bank);
if(changes||cluesChanged){bank.revision=(bank.revision??1)+1;writeBank(bank);}
console.log(JSON.stringify({entries:generated.length,changes,byGroup:Object.fromEntries(Object.keys(source.rows).map(g=>{const[l,p]=g.split('.');const es=generated.filter(e=>e.language===l&&e.partOfSpeech===p);return[g,{exercises:es.length,uniqueAnswers:new Set(es.map(e=>e.acceptedAnswers[0])).size}]}))},null,2));
