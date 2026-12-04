'use strict';
// Is11: rehearsal of unapproved Icelandic oral sources, NEVER a public game route.
const {auditIcelandicSource}=require('./audit-icelandic-source.cjs');
const {auditLedger,expected}=require('./audit-icelandic-review-queue.cjs');
function hash(input){let h=2166136261;for(let i=0;i<input.length;i++){h^=input.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function createIcelandicRehearsal(bank,ledger,seed=1){
 if(!Number.isSafeInteger(seed))throw Error('Seed must be an integer');
 auditIcelandicSource(bank);auditLedger(bank,ledger);
 const cards=expected(bank).map(task=>{
  const pictured=task.source.pictures.length>0;
  const words=pictured?task.source.pictures:['1','2','3','4'];
  const sorted=words.map((word,i)=>({word,i,score:hash(task.id+':'+seed+':'+word)}))
    .sort((a,b)=>a.score-b.score||a.i-b.i);
  const right=sorted.findIndex(x=>x.word===task.source.answer);
  if(right<0)throw Error('Missing Icelandic answer '+task.id);
  return {id:task.id,moment:task.moment,right:'choice-'+(right+1),
    options:sorted.map((x,i)=>({key:'choice-'+(i+1),type:pictured?'unapproved-picture-placeholder':'number',
      label:pictured?'Bildplats '+(i+1):x.word}))};
 });
 let position=0,attempts=0,solved=false;
 function current(){
  if(position>=cards.length)return {done:true,canNext:false,autoplay:false,audioApproved:false};
  const c=cards[position];
  return {id:c.id,moment:c.moment,options:c.options.map(x=>({...x})),
    prompt:'Lyssna och välj',cueTextVisible:false,autoplay:false,audioApproved:false,
    realAudioPlayed:false,pictureRightsAccepted:false,playable:false,canReplay:false,
    canNext:true,attempts,solved,feedback:solved?'rätt':attempts?'försök igen':null};
 }
 function answer(key){
  if(position>=cards.length)return {accepted:false,reason:'finished'};
  if(solved)return {accepted:false,reason:'already-solved'};
  const c=cards[position];
  if(!c.options.some(x=>x.key===key))return {accepted:false,reason:'invalid-option'};
  attempts++;solved=key===c.right;
  return {accepted:true,correct:solved,attempts,canNext:true,answeredId:c.id};
 }
 function requestReplay(){return {played:false,reason:'is-IS-audio-not-approved',canNext:position<cards.length};}
 function next(){if(position<cards.length){position++;attempts=0;solved=false;}return current();}
 return {current,answer,requestReplay,next,sourceTaskCount:cards.length};
}
module.exports={createIcelandicRehearsal};
