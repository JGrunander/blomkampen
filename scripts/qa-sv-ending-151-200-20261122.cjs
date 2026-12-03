// Only source-structure regression checks. NOT a phonetic/TTS/child/device/playability approval.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const bank=JSON.parse(fs.readFileSync(path.resolve(__dirname,"../src/content/soundPlay/sv-ending-151-200-20261122-draft.json"),"utf8"));
const priorCues=new Set(["pil","vas","vit","sol","hus","hatt","tak","ram","natt","slut","buss","ljus","smal","hjul","skal","lek","sak","fin","ben","vän","kniv","brev","jacka","mössa","bil","stol","skål","cykel","gris","ris","mus","fot","ost","katt","fisk","mask","bok","duva","päron","citron","melon","lejon","räv","löv","groda","myra","panda","sko","svan","banan","raket","tomat","morot","paket","elefant","trumpet","potatis","ros","sax","sjukhus","kaktus","kamel","krokodil","fiol","spegel","nyckel","gaffel","stövel","spindel","kanin","delfin","pingvin","telefon","glasögon","vulkan","flygplan","flaska","skola","lampa","paprika","anka","kaka","tårta","strumpa","nyckelpiga","tiger","gitarr","helikopter","byxor","skidor","hand","tand","bröd","ring","ballong","säng","skunk","tallrik","fabrik","halsduk","robot","komet","tält","palett","mat","salt","glass","is","dans","kalas","ananas","blus","boll","pall","val","mål","kål","fågel","sten","gran","vatten","månen","vanten","katten","rum","hem","kök","mjölk","säck","lock","park","hök","morfar","syster","papper","socker","vinter","hummer","karta","tavla","gunga","häxa","soppa","pizza","hav","halv","oliv","stav","väg","skog"]);
const expectedCues={
  "båt": "t",
  "filt": "t",
  "gröt": "t",
  "nöt": "t",
  "pirat": "t",
  "klass": "s",
  "kompass": "s",
  "sås": "s",
  "prins": "s",
  "adress": "s",
  "tvål": "l",
  "nål": "l",
  "ål": "l",
  "fil": "l",
  "sjal": "l",
  "horn": "n",
  "korn": "n",
  "apan": "n",
  "trumman": "n",
  "korven": "n",
  "lim": "m",
  "kam": "m",
  "damm": "m",
  "skum": "m",
  "kräm": "m",
  "spik": "k",
  "kork": "k",
  "bläck": "k",
  "folk": "k",
  "bank": "k",
  "dörr": "r",
  "bur": "r",
  "tur": "r",
  "fyr": "r",
  "sår": "r",
  "skruv": "v",
  "vev": "v",
  "lov": "v",
  "liv": "v",
  "tjuv": "v",
  "såg": "g",
  "plog": "g",
  "steg": "g",
  "ägg": "g",
  "rygg": "g",
  "soffa": "a",
  "kanna": "a",
  "krona": "a",
  "fika": "a",
  "lista": "a"
};
const canonicalPictureKeys={
  "katt": "🐈",
  "banan": "🍌",
  "traktor": "🚜",
  "lamm": "🐑",
  "löv": "🍁",
  "mask": "🪱",
  "tiger": "🐅",
  "ren": "🦌❄️",
  "kniv": "🔪",
  "dator": "💻",
  "tåg": "🚆",
  "hus": "🏠",
  "bok": "📕",
  "räv": "🦊",
  "stol": "🪑",
  "apa": "🐒",
  "fisk": "🐟",
  "groda": "🐸",
  "fluga": "🪰",
  "fot": "🦶",
  "panda": "🐼",
  "hatt": "🎩",
  "ris": "🍚",
  "häst": "🐎",
  "mus": "🐭",
  "buss": "🚌",
  "skål": "🥣",
  "myra": "🐜",
  "ljus": "🕯️",
  "sol": "☀️",
  "bil": "🚗",
  "gris": "🐖",
  "cykel": "🚲",
  "duva": "🕊️",
  "kanin": "🐇",
  "val": "🐋",
  "svan": "🦢"
};
const independentlyCheckedAnswerEndings={
  "katt": "t",
  "hatt": "t",
  "fot": "t",
  "häst": "t",
  "mus": "s",
  "hus": "s",
  "gris": "s",
  "buss": "s",
  "ris": "s",
  "ljus": "s",
  "sol": "l",
  "bil": "l",
  "stol": "l",
  "cykel": "l",
  "skål": "l",
  "val": "l",
  "banan": "n",
  "svan": "n",
  "kanin": "n",
  "ren": "n",
  "lamm": "m",
  "fisk": "k",
  "bok": "k",
  "mask": "k",
  "tiger": "r",
  "traktor": "r",
  "dator": "r",
  "räv": "v",
  "kniv": "v",
  "löv": "v",
  "tåg": "g",
  "apa": "a",
  "panda": "a",
  "groda": "a",
  "duva": "a",
  "myra": "a",
  "fluga": "a"
};
const ids=new Set(),cues=new Set();let assertions=0;
const ok=(value,reason)=>{assertions++;assert.ok(value,reason);};
ok(bank.meta.status==="isolated-unplayable-draft","source only");
ok(bank.meta.newPlayableBaseTasks===0,"zero new playable");
ok(bank.entries.length===50,"50 individual cues");
ok(priorCues.size===150,"150 prior cues");
for(const [i,e] of bank.entries.entries()){
 ok(i===0||bank.entries[i-1].answer!==e.answer,"no adjacent repeated picture answer "+e.id);
 ok(!ids.has(e.id),"unique id "+e.id);ids.add(e.id);
 ok(!cues.has(e.cueWord),"unique cue "+e.cueWord);cues.add(e.cueWord);
 ok(!priorCues.has(e.cueWord),"no overlap "+e.cueWord);
 ok(expectedCues[e.cueWord]===e.cueFinalPhoneme,"independent cue sound "+e.cueWord);
 ok(e.language==="sv"&&e.mode==="ending","mode "+e.id);
 ok(["easy","medium","hard"].includes(e.difficulty),"level "+e.id);
 ok(e.answerFinalPhoneme===e.cueFinalPhoneme&&independentlyCheckedAnswerEndings[e.answer]===e.answerFinalPhoneme,"target sound "+e.id);
 ok(e.visibleQuestion==="Vilket ord slutar med samma ljud?"&&!e.visibleQuestion.includes(e.cueWord),"no visual answer "+e.id);
 ok(e.spokenPrompt.includes(e.cueWord),"spoken prompt "+e.id);
 ok(e.choices.length===3&&new Set(e.choices).size===3,"3 answers "+e.id);
 ok(e.choices[e.correctPosition]===e.answer,"answer position "+e.id);
 ok(e.pictureChoices.length===3&&e.pictureChoices.every((p,i)=>p.word===e.choices[i]&&canonicalPictureKeys[p.word]===p.picture),"picture semantics "+e.id);
 ok(e.distractorReview.length===2&&e.distractorReview.every(d=>e.choices.includes(d.word)&&d.word!==e.answer&&independentlyCheckedAnswerEndings[d.word]===d.finalPhoneme&&d.finalPhoneme!==e.answerFinalPhoneme),"contrast "+e.id);
 ok(e.playable===false&&e.nativeSpeechApproved===false&&e.childPictureApproved===false&&e.audioClip===null,"release gate "+e.id);
 ok(e.editorialFocus?.length>18,"individual focus "+e.id);
}
ok(ids.size===50&&cues.size===50,"complete");
console.log(JSON.stringify({sources:50,checked:assertions,errors:0,stage:"source-proposal-only",nativeTtsTested:false,runtimeTested:false}));
