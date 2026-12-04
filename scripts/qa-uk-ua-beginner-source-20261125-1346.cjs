const fs=require('node:fs'),path=require('node:path');
const file=path.join(__dirname,'../src/content/soundPlay/uk-UA-beginner-source-20261125-1346.json');
const close=new Set(['бп','пб','дт','тд','зс','сз','жш','шж','гх','хг','кґ','ґк']);
function verify(b){
 let n=0;const ok=(x,m)=>{n++;if(!x)throw Error(m);};
 ok(b.locale==='uk-UA'&&b.mode==='beginner','locale/mode');ok(Object.values(b.acceptance).every(x=>x===false),'inactive');
 ok(b.alphabet.join('')==='абвгґдеєжзиіїйклмнопрстуфхцчшщьюя','alphabet');
 ok(b.words.length===75,'word count');
 const byId=new Map(),all=new Set(),clues=new Set(),ids=new Set(),used=new Set();
 for(const w of b.words){
  const chars=Array.from(w.word);
  ok(chars.length===3&&new Set(chars).size===3,'three distinct letters '+w.word);
  ok(chars.every(c=>b.alphabet.includes(c)),'alphabet word');
  ok(!byId.has(w.id)&&!all.has(w.word),'duplicate word');byId.set(w.id,w);all.add(w.word);
  ok(w.word===w.word.normalize('NFC'),'NFC');
  ok(w.hintUk.endsWith('.')||w.hintUk.endsWith('?'),'punctuation');
  ok(!w.hintUk.toLowerCase().includes(w.word),'answer leak '+w.word+' '+w.hintUk);
  ok(!clues.has(w.hintUk),'duplicate clue');clues.add(w.hintUk);
  ok(Boolean(w.meaningSv),'sense');
  ok(w.obvious.length===2&&new Set(w.obvious).size===2,'distractors');
  ok(w.obvious.every(x=>b.alphabet.includes(x)&&!chars.includes(x)),'obvious letters '+w.word);
  ok(w.near.index>=0&&chars[w.near.index]===w.near.from,'close position');
  ok(b.alphabet.includes(w.near.to)&&!chars.includes(w.near.to)&&!w.obvious.includes(w.near.to),'close false choice '+w.word);
  ok(w.near.nativeAcceptance===false,'native status');
 }
 for(const level of ['easy','medium','hard']){
  const rows=b.levels[level];ok(rows.length===50,'level count');const answers=new Set();
  for(const r of rows){const w=byId.get(r.wordId);
   ok(w&&r.answer===w.word,'word reference');ok(!ids.has(r.id)&&!answers.has(r.answer),'duplicate level item');ids.add(r.id);answers.add(r.answer);used.add(r.answer);
   ok(JSON.stringify(r.preFilled)===JSON.stringify(level==='easy'?[w.word[0],null,null]:[null,null,null]),'prefill');
   ok(r.wrongLetters.length===2&&new Set(r.wrongLetters).size===2,'wrong count');
   ok(r.wrongLetters.every(x=>b.alphabet.includes(x)&&!w.word.includes(x)),'wrong letters');
   ok(r.visibleLetters.length===5&&new Set(r.visibleLetters).size===5,'five buttons');
   ok(r.visibleLetters.join('')===b.alphabet.filter(x=>w.word.includes(x)||r.wrongLetters.includes(x)).join(''),'ABC layout');
   ok(level==='hard'?(close.has(w.near.from+w.near.to)&&r.wrongLetters.includes(w.near.to)&&r.wrongLetters.includes(w.obvious[0])):JSON.stringify(r.wrongLetters)===JSON.stringify(w.obvious),'difficulty contrast');
  }
 }
 ok(ids.size===150,'slot count');ok(used.size===75,'all distinct targets covered');
 return {assertions:n,words:all.size,slots:ids.size,hardPairs:[...new Set(b.levels.hard.map(r=>{const w=byId.get(r.wordId);return w.near.from+w.near.to}))]};
}
function run(b){const q=verify(b);let rejected=0;
 for(const mutate of [x=>x.acceptance.playable=true,x=>x.words[0].word='ккі',x=>x.words[1].word=x.words[0].word,x=>x.words[0].hintUk='кіт.',x=>x.words[0].obvious[0]='к',x=>x.levels.easy[0].preFilled=[null,null,null],x=>x.levels.hard[0].wrongLetters=x.words[0].obvious,x=>x.levels.medium[0].visibleLetters.reverse(),x=>x.levels.medium.pop(),x=>x.levels.easy[1].id=x.levels.easy[0].id]){const c=JSON.parse(JSON.stringify(b));mutate(c);try{verify(c)}catch(e){rejected++;continue}throw Error('mutation accepted')}
 return {...q,rejected};
}
if(require.main===module)console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(file,'utf8')))));
module.exports={verify,run};
