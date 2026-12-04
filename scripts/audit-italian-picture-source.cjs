'use strict';
// It02 – kontroll av italienska första-ljud/rim som OAKTIVERADE källutkast.
const fs=require('node:fs'),path=require('node:path');
const load=()=>['it-onset-draft','it-rhyme-draft'].map(name=>JSON.parse(fs.readFileSync(path.resolve(__dirname,'../src/content/soundPlay/'+name+'.json'),'utf8')));
function auditItalianPictures([onset,rhyme]){
 let assertions=0;
 const ok=(cond,msg)=>{assertions++;if(!cond)throw Error('Italian picture/source QA: '+msg)};
 const configs=[
 {source:onset,moment:'onset',groups:onset.soundGroups,field:'initial',rowsField:'words',count:20},
 {source:rhyme,moment:'rhyme',groups:rhyme.groups,field:'rime',rowsField:'items',count:18}
 ];
 const pictureMap=new Map(),iconMap=new Map(),totals={onset:0,rhyme:0};
 for(const cfg of configs){
  const {source,moment,groups,field,rowsField,count}=cfg;
  ok(source.language==='it'&&source.locale==='it-IT'&&source.status==='source-draft-not-playable'&&source.activeInGame===false,'source must be unapproved '+moment);
  ok(source.tasks.length===count,'source task total '+moment);
  const words=new Map(),seenAnswers=new Set(),seenIds=new Set();
  for(const group of groups){
   ok(typeof group[field]==='string'&&group[field].length>0,'sound class missing '+moment);
   for(const word of group[rowsField]){
    ok(!words.has(word.word),'duplicate word in class '+word.word);
    words.set(word.word,{...word,group:group[field]});
    const old=pictureMap.get(word.word);
    ok(!old||old===word.picture,'cross-moment lexical picture mismatch '+word.word);
    pictureMap.set(word.word,word.picture);
    const oldWord=iconMap.get(word.picture);
    ok(!oldWord||oldWord===word.word,'ambiguous shared image across distinct Italian words '+word.word+'/'+oldWord);
    iconMap.set(word.picture,word.word);
   }
  }
  for(let i=0;i<source.tasks.length;i++){
   const task=source.tasks[i],a=words.get(task.answer),c=words.get(task.cue);
   ok(task.id==='it-'+moment+'-'+String(i+1).padStart(3,'0')&&!seenIds.has(task.id),'unique task ID '+moment);
   seenIds.add(task.id);
   ok(a&&c&&a.group===c.group&&task[field]===a.group,'wrong cue/answer phonology class '+task.answer);
   ok(!seenAnswers.has(task.answer),'duplicate authored target '+task.answer);seenAnswers.add(task.answer);
   ok(task.distractors.length===2&&new Set([task.answer,...task.distractors]).size===3,'not three distinct answer words '+task.answer);
   const options=[task.answer,...task.distractors].map(x=>words.get(x));
   ok(options.every(Boolean),'unknown distractor '+task.answer);
   ok(options.slice(1).every(x=>x.group!==a.group),'phonologically ambiguous distractor '+task.answer);
   ok(new Set(options.map(x=>x.picture)).size===3,'indistinct candidate pictures '+task.answer);
   ok(task.voiceApproved===false&&task.picturesApproved===false&&task.playable===false,'unapproved source accidentally activated '+task.answer);
   totals[moment]++;
  }
 }
 ok(totals.onset===20&&totals.rhyme===18,'audited task totals');
 return {assertions,sourceTasks:38,onsetBaseDrafts:20,rhymeBaseDrafts:18,distinctPictures:iconMap.size,newPlayableBaseTasks:0,errors:0};
}
module.exports={load,auditItalianPictures};
if(require.main===module){try{process.stdout.write(JSON.stringify(auditItalianPictures(load()))+'\n')}catch(e){process.stderr.write(String(e)+'\n');process.exitCode=1;}}
