const fs=require('node:fs');
const assert=require('node:assert/strict');
const reviewPath='src/content/reviews/finnish-continuation-2026-11-06.json';
const note='Finnish nominative personal pronouns reviewed in language-specific sentences. Hän is gender-neutral; te is plural here. AI editorial review, not independent native-speaker certification.';
const common={language:'fi',categoryIds:['practice-wordclasses'],exerciseType:'grammar-completion',inputAlphabetId:'fi',partOfSpeech:'pronoun',partOfSpeechReviewed:true,reviewStatus:'published',practiceKind:'sentence-completion',reviewNote:note};
const rows=[
 ['speaker','minä','MINÄ','easy','foundation.pronoun.speaker','___ olen Maija.','Henkilö, joka puhuu itsestään.','Sana, jolla aloitat itsesi esittelemisen.'],
 ['addressee','sinä','SINÄ','easy','foundation.pronoun.addressee','___ olet ystäväni.','Henkilö, jolle puhutaan.','Käänny ystävän puoleen ja puhu hänelle.'],
 ['third-person','hän','HÄN','hard','foundation.fi.pronoun.third-person','Maija lukee. ___ pitää kirjaa kädessään.','Aiemmin mainittu henkilö sukupuolesta riippumatta.','Suomen kielessä sama sana voi korvata sekä sanan han että sanan hon.'],
 ['we','me','ME','easy','foundation.pronoun.we','Maija ja minä luemme. ___ istumme yhdessä.','Puhuja ja vähintään yksi muu henkilö.','Puhuja kuuluu itse tähän ryhmään.'],
 ['addressees','te','TE','hard','foundation.fi.pronoun.addressees','___ olette ystäviäni.','Useat henkilöt, joille puhutaan.','Puhu suoraan koko ryhmälle.'],
 ['they','he','HE','hard','foundation.pronoun.they','Oskari ja Leo lukevat. ___ istuvat yhdessä.','Useita henkilöitä, joista puhuja kertoo.','Kuvailet ryhmää, johon et itse kuulu.']
];
const entries=rows.map(([suffix,display,answer,difficulty,supportClueKey,exercisePrompt,hint,vagueHint])=>({
 ...common,entryId:'wordclass.foundation.fi.pronoun.'+suffix,conceptId:'wordclass.foundation.fi.pronoun.'+suffix,displayWord:display,acceptedAnswers:[answer],difficulty,exerciseKey:'wordclass.foundation.fi.pronoun.'+suffix,supportClueKey,exercisePrompt,hint:hint+'\n'+exercisePrompt,vagueHint:vagueHint+'\n'+exercisePrompt
}));
const specialClues={
 'foundation.fi.pronoun.third-person':{
  sv:{hint:'Det könsneutrala finska pronomenet för en person som redan nämnts.',vagueHint:'På finska används samma korta ord för både han och hon.'},
  en:{hint:'The gender-neutral Finnish pronoun for one person already mentioned.',vagueHint:'Finnish uses the same short word for both he and she.'},
  sr:{hint:'Родно неутрална финска заменица за већ поменуту особу.',vagueHint:'У финском се иста кратка реч користи и за он и за она.'},
  de:{hint:'Das geschlechtsneutrale finnische Pronomen für eine bereits erwähnte Person.',vagueHint:'Im Finnischen steht dasselbe kurze Wort für er und sie.'},
  es:{hint:'El pronombre finés sin género para una persona ya mencionada.',vagueHint:'En finés se usa la misma palabra corta para él y ella.'},
  'zh-Hans':{hint:'芬兰语中指代前面提到的一个人的无性别代词。',vagueHint:'芬兰语用同一个短词表示“他”和“她”。'},
  ja:{hint:'前に出た一人を指す、性別を区別しないフィンランド語の代名詞です。',vagueHint:'フィンランド語では「彼」と「彼女」に同じ短い語を使います。'},
  ko:{hint:'앞에서 말한 한 사람을 성별 구분 없이 가리키는 핀란드어 대명사예요.',vagueHint:'핀란드어에서는 그와 그녀에 같은 짧은 말을 써요.'},
  fr:{hint:'Le pronom finnois sans genre pour une personne déjà mentionnée.',vagueHint:'En finnois, le même petit mot remplace il et elle.'},
  fi:{hint:'Aiemmin mainittu henkilö sukupuolesta riippumatta.',vagueHint:'Suomen kielessä sama sana voi korvata sekä sanan han että sanan hon.'}
 },
 'foundation.fi.pronoun.addressees':{
  sv:{hint:'Flera personer som talaren vänder sig till.',vagueHint:'Tala direkt till hela gruppen.'},
  en:{hint:'Several people being addressed.',vagueHint:'Speak directly to the whole group.'},
  sr:{hint:'Више особа којима се говорник обраћа.',vagueHint:'Обрати се директно целој групи.'},
  de:{hint:'Mehrere Personen, die angesprochen werden.',vagueHint:'Sprich die ganze Gruppe direkt an.'},
  es:{hint:'Varias personas a quienes se habla.',vagueHint:'Habla directamente con todo el grupo.'},
  'zh-Hans':{hint:'说话者正在对几个人说话。',vagueHint:'直接对整个群体说话。'},
  ja:{hint:'話しかけている複数の相手を指します。',vagueHint:'集まり全体に直接話しかけます。'},
  ko:{hint:'말을 듣는 여러 사람을 가리켜요.',vagueHint:'모임 전체에 직접 말해요.'},
  fr:{hint:'Plusieurs personnes à qui l’on parle.',vagueHint:'Parle directement à tout le groupe.'},
  fi:{hint:'Useat henkilöt, joille puhutaan.',vagueHint:'Puhu suoraan koko ryhmälle.'}
 }
};
if(process.argv[2]==='apply'){
 const review=JSON.parse(fs.readFileSync(reviewPath,'utf8'));
 const existing=new Set(review.entries.map(entry=>entry.entryId));
 for(const entry of entries)assert.ok(!existing.has(entry.entryId),'Already exists: '+entry.entryId);
 for(const [key,value] of Object.entries(specialClues)){assert.ok(!review.clueSets[key]);review.clueSets[key]=value;}
 review.entries.push(...entries);fs.writeFileSync(reviewPath,JSON.stringify(review,null,2)+'\n');console.log('Added '+entries.length+' Finnish pronoun exercises');
}else{
 const {loadTS}=require('./content-tools.cjs');const {exerciseHint}=loadTS('src/content/exercises.ts');
 const bank=JSON.parse(fs.readFileSync('src/content/published.json','utf8'));const byId=new Map(bank.entries.map(entry=>[entry.entryId,entry]));
 const languages=Object.keys(bank.languageVariants);assert.equal(new Set(entries.map(entry=>entry.acceptedAnswers[0])).size,entries.length);
 for(const expected of entries){const entry=byId.get(expected.entryId);assert.ok(entry);assert.equal(entry.acceptedAnswers[0],expected.acceptedAnswers[0]);assert.equal(entry.partOfSpeech,'pronoun');for(const language of languages){const pair=exerciseHint(bank,entry,language);assert.ok(pair?.hint);assert.ok(pair?.vagueHint);assert.notEqual(pair.hint,pair.vagueHint);}}
 const result={addedFinnishPronouns:entries.length,answers:entries.map(entry=>entry.acceptedAnswers[0]),clueLanguages:languages.length,actualLookups:entries.length*languages.length,genderNeutralThirdPerson:true,pluralAddressee:true,complete:false,review:'AI editorial review; no external native-speaker certification'};
 fs.writeFileSync('docs/content-review/finnish-grammar-foundation-01-2026-11-05.json',JSON.stringify(result,null,2)+'\n');console.log(result);
}
