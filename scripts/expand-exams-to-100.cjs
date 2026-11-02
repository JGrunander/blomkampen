// Reproducible import of original clue pairs and verified printed word forms.
// Source PDFs/OCR are external QA intermediates, not copied into the game.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'content/source');
const file=path.join(dir,'exam-vocabulary-2026-11-02.json');
const bundle=JSON.parse(fs.readFileSync(file,'utf8'));
const profiles=JSON.parse(fs.readFileSync(path.join(root,'src/content/examProfiles.json'),'utf8'));
const evidenceFile=path.join(dir,'exam-100-evidence-2026-11-02.json');
const evidence=JSON.parse(fs.readFileSync(evidenceFile,'utf8'));
const old=new Map(bundle.entries.map(e=>[e.entryId,e]));
const pos={n:'noun',v:'verb',a:'adjective',r:'adverb',o:'other'};
const easy={
 en:['intense','temporarily','delicate','dense','environment','determine','contrast','indicate','vegetation','trigger','inherit','acquire','extinct','obstacle','habitat'],
 es:['cotidiano','anhelo','núcleo','prójimo','tolerancia','perspectiva','fatiga','aliento','laberinto','estante','protagonista','miniatura'],
 fr:['haie','troupeau','sentier','brave','prudent','imagination','mensonge','dialogue','avocat','deviner','barrière','poésie'],
 de:['Minderheit','Mehrheit','Behörde','Zustimmung','Hintergrund','Harmonie','Annahme','Rücksicht','Anrede','zögern','hilflos','Furcht'],
 sr:['дечак','пуж','средишњи','јучерашњи','горњи','последњи','преписати','зубар','главобоља','прабаба','невреме','прекјуче','клип'],
 ja:['対象','伝統','現実','役割','魅力','価値','観客','体験','交流','疑問','確保'],
 ko:['저장','활용','삭제','흐름','고려','기호','기준','판단','문명','비극','별개','풍요'],
 'zh-Hans':['气候','农业','高原','成熟','区域','影响','生产','基础','证明','放弃','资源','依赖','复杂','维持','交换','寒冷','来源','传统','系统','因素','熟练']
};
let added=0;
for(const language of Object.keys(easy)){
 const rows=fs.readFileSync(path.join(dir,`exam-100-${language}.tsv`),'utf8').trim().split('\n');
 if(rows.length!==70)throw Error('Expected 70 new rows: '+language);
 const category=Object.keys(profiles).find(id=>profiles[id].language===language);
 rows.forEach((row,index)=>{
  const [head,code,hint,vagueHint,reading]=row.split('|'),[displayWord]=head.split('~');
  const entryId=`exam.${language}.${String(index+31).padStart(3,'0')}`;
  const proof=evidence.entries.find(e=>e.entryId===entryId);
  if(!proof)throw Error('Missing evidence '+entryId);
  const answer=language==='ja'?reading:['en','es','fr','de','sr'].includes(language)?displayWord.replace(/ß/g,'ẞ').toUpperCase():displayWord;
  const e={entryId,conceptId:entryId,language,categoryIds:[category],displayWord,acceptedAnswers:[answer],hint,vagueHint,difficulty:easy[language].includes(displayWord)?'easy':'hard',exerciseType:'vocabulary',reviewStatus:'published',inputAlphabetId:language,partOfSpeech:pos[code],practiceKind:'word-recall',exerciseKey:category,source:bundle.manifest.sources[proof.occurrences[0].sourceId].url,reviewNote:'Original native direct and indirect clues; printed form, source type and page verified in exam-100-evidence-2026-11-02.json. AI editorial review, not external native-speaker certification. Source presence is not a prediction or proof of a tested correct answer.'};
  if(['ja','ko','zh-Hans'].includes(language))Object.assign(e,{reading:language==='ko'?displayWord:reading,inputMode:language==='ja'?'kana':language==='ko'?'hangul':'hanzi-tiles',pronunciationSystem:language==='ja'?'kana':language==='ko'?'hangul':'pinyin',answerUnits:Array.from(answer)});
  if(old.has(entryId)){if(JSON.stringify(old.get(entryId))!==JSON.stringify(e))throw Error('Conflicting existing entry '+entryId);}
  else{bundle.entries.push(e);bundle.manifest.entries.push(proof);added++;}
 });
}
bundle.manifest.expectedEntriesPerLanguage=100;
bundle.manifest.scope='100 independently selected native words per non-Swedish country exam category: 800 words, 1600 original native clues. A vocabulary training collection, not an exhaustive archive, full exam simulator or forecast.';
Object.assign(bundle.manifest.sources['zh-2024-adapt'],evidence.sourceUpdates['zh-2024-adapt']);
fs.writeFileSync(file,JSON.stringify(bundle,null,2)+'\n');
console.log('Added '+added+' words; international exam bank now '+bundle.entries.length+'.');
