const fs=require('node:fs'), path=require('node:path');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const root=path.join(__dirname,'..');
const ps=read(process.argv[2]||path.join(root,'src/content/soundPlay/uk-UA-sentence-source-20261125-1146.json')),pc=read(process.argv[3]||path.join(root,'src/content/soundPlay/uk-UA-syllable-source-20261125-1146.json'));
const s=read(path.join(root,'src/content/soundPlay/uk-UA-sentence-source-20261125-1446.json')),c=read(path.join(root,'src/content/soundPlay/uk-UA-syllable-source-20261125-1446.json'));
const key=t=>t.normalize('NFC').toLocaleLowerCase('uk').replace(/[’']/g,'ʼ');
function verify(s,c){
 let checks=0;const ok=(v,m)=>{checks++;if(!v)throw Error(m)};const counts={},ids=new Set();
 for(const [b,p,mode,field,unit,stem,expected] of [[s,ps,'sentence','sentence','spoken-word','sentence',{3:10,4:15,5:15,6:10}],[c,pc,'syllables','word','syllable','clap',{1:10,2:20,3:15,4:5}]]){
 ok(b.locale==='uk-UA'&&b.mode===mode&&b.workstream==='sound-play','mode');ok(p.locale==='uk-UA'&&p.mode===mode&&p.rows.length===50,'prior mode');ok(b.rows.length===50,'size');ok(['playable','nativeSpeechApproved','actualAudioVerified','physicalIPadVerified','priorUk01Compared'].every(k=>b.acceptance[k]===false),'acceptance');
 const seen=new Set(p.rows.map(r=>key(r[field])));ok(seen.size===50,'prior unique');const n={};
 for(const [i,r] of b.rows.entries()){
 ok(r.id==='uk-ua-'+stem+'-20261125b-'+String(i+51).padStart(3,'0')&&!ids.has(r.id),'id');ids.add(r.id);const k=key(r[field]);ok(!seen.has(k),'duplicate '+k);seen.add(k);ok(r[field]===r[field].normalize('NFC'),'NFC');ok(r.unit===unit&&r.playable===false&&r.nativeSpeechApproved===false,'gate');const a=mode==='sentence'?r.spokenWords:r.clapParts;ok(Array.isArray(a)&&a.length===r.expectedCount,'count');
 if(mode==='sentence'){
 ok(a.every(w=>/^[А-Яа-яІіЇїЄєҐґ]+(?:’[А-Яа-яІіЇїЄєҐґ]+)?$/u.test(w)),'shape '+r.sentence);ok(a.join(' ')+'.'===r.sentence,'reconstruct');ok(r.difficulty===(a.length===3?'easy':a.length<=5?'medium':'hard'),'level');
 }else{ok(/^[а-яіїєґ]+$/u.test(r.word)&&a.join('')===r.word,'reconstruct '+r.word);ok(a.every(p=>(p.match(/[аеєиіїоуюя]/gu)||[]).length===1),'vowel sanity '+r.word);ok(r.difficulty===(a.length<=2?'easy':a.length===3?'medium':'hard'),'level');ok(typeof r.meaningSv==='string'&&r.meaningSv.length>0,'meaning');}
 n[a.length]=(n[a.length]||0)+1;
 }ok(JSON.stringify(n)===JSON.stringify(expected),'distribution '+mode+JSON.stringify(n));ok(seen.size===100,'union');counts[mode]={distribution:n,uniqueCompared:seen.size};}
 return {checks,counts};
}
const result=verify(s,c);const mutations=[(a,b)=>a.rows[0].expectedCount++,(a,b)=>a.rows[0].id=a.rows[1].id,(a,b)=>{a.rows[0].sentence=ps.rows[0].sentence;a.rows[0].spokenWords=ps.rows[0].spokenWords},(a,b)=>a.rows[0].playable=true,(a,b)=>a.rows[0].spokenWords.push('!'),(a,b)=>b.rows[0].word=pc.rows[0].word,(a,b)=>b.rows[0].clapParts=['д','ах'],(a,b)=>b.acceptance.nativeSpeechApproved=true,(a,b)=>b.rows[0].meaningSv='',(a,b)=>b.rows[0].difficulty='hard',(a,b)=>a.acceptance.priorUk01Compared=true];
let rejected=0;for(const m of mutations){const a=JSON.parse(JSON.stringify(s)),b=JSON.parse(JSON.stringify(c));m(a,b);try{verify(a,b)}catch{rejected++}}if(rejected!==mutations.length)throw Error('mutation accepted');console.log(JSON.stringify({...result,rejected}));
