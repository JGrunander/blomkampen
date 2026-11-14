'use strict';
// It01 – fristående källaudit för italienska Bornholmslek, inte runtimeaktivering.
const fs=require('node:fs'),path=require('node:path');
const file=path.resolve(__dirname,'../src/content/soundPlay/it-source-draft.json');
const load=()=>JSON.parse(fs.readFileSync(file,'utf8'));
function auditItalianOralSource(d){
 let checks=0;
 const assert=(pass,msg)=>{checks++;if(!pass)throw Error('Italian source QA: '+msg);};
 assert(d.language==='it'&&d.locale==='it-IT','language identity');
 assert(d.status==='source-draft-not-playable'&&d.activeInGame===false&&d.playableBaseTasks===0&&d.qa?.notPlayable===true,'draft must not be playable');
 assert(d.sentences.length===36&&d.syllables.length===58,'moment counts');
 const sentenceCounts={2:0,3:0,4:0},syllableCounts={1:0,2:0,3:0,4:0},ids=new Set(),ss=new Set(),sw=new Set();
 function inspectApproval(row){
  const a=row.acceptance;
  assert(a && Object.keys(a).length===4 && Object.values(a).every(x=>x===false),'unreviewed item must not claim acceptance '+row.id);
 }
 for(let i=0;i<d.sentences.length;i++){
  const r=d.sentences[i];
  assert(r.id==='it-sentence-'+String(i+1).padStart(3,'0')&&!ids.has(r.id),'sentence ID');
  ids.add(r.id);inspectApproval(r);
  assert(!ss.has(r.text)&&typeof r.text==='string'&&r.text.endsWith('.'),'sentence duplicate/punctuation');ss.add(r.text);
  assert(Array.isArray(r.tokens)&&r.tokens.every(x=>typeof x==='string'&&x.length>0),'sentence tokens');
  assert(r.count===r.tokens.length&&r.text===r.tokens.join(' ')+'.','explicit spoken-word count');
  assert(Object.hasOwn(sentenceCounts,r.count),'sentence count out of scope');sentenceCounts[r.count]++;
  assert(!r.text.includes("'")&&!r.text.includes('’'),'elision not yet orally accepted');
 }
 for(let i=0;i<d.syllables.length;i++){
  const r=d.syllables[i];
  assert(r.id==='it-syllables-'+String(i+1).padStart(3,'0')&&!ids.has(r.id),'syllable ID');ids.add(r.id);
  inspectApproval(r);
  assert(!sw.has(r.word)&&typeof r.word==='string','syllable duplicate');sw.add(r.word);
  assert(Array.isArray(r.segments)&&r.segments.every(x=>typeof x==='string'&&x.length>0),'missing syllable parts');
  assert(r.count===r.segments.length&&r.segments.join('')===r.word,'explicit segmentation');
  assert(Object.hasOwn(syllableCounts,r.count),'syllable count out of scope');syllableCounts[r.count]++;
 }
 const examples={gatto:'gat-to',latte:'lat-te',scuola:'scuo-la',coniglio:'co-ni-glio',fiore:'fio-re',cioccolato:'cioc-co-la-to',zucchero:'zuc-che-ro',spaghetti:'spa-ghet-ti',sciarpa:'sciar-pa'};
 for(const [word,seg] of Object.entries(examples))assert(d.syllables.find(x=>x.word===word)?.segments.join('-')===seg,'Italian geminate/digraph reference '+word);
 assert(sentenceCounts[2]===12&&sentenceCounts[3]===12&&sentenceCounts[4]===12,'sentence difficulty coverage');
 assert(syllableCounts[1]===10&&syllableCounts[2]===20&&syllableCounts[3]===16&&syllableCounts[4]===12,'syllable difficulty coverage');
 assert(ids.size===94&&d.qa.actualTTSListening===false&&d.qa.physicalIPad===false,'task total and acceptance');
 return {checks,sourceTasks:94,sentenceTasks:36,syllableTasks:58,newPlayableBaseTasks:0,acceptedTasks:0,openPerTaskChecks:376,sentenceCounts,syllableCounts,errors:0};
}
module.exports={auditItalianOralSource,load};
if(require.main===module){try{process.stdout.write(JSON.stringify(auditItalianOralSource(load()))+'\n');}catch(e){process.stderr.write(String(e)+'\n');process.exitCode=1;}}
