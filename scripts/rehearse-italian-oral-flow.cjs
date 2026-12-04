'use strict';
// It07: offline, source-only rehearsal of Italian oral exercises.
// Not imported by the application: never unlocks audio, pictures or publishing.
const {load} = require('./audit-italian-intake.cjs');

function sourceRounds(d) {
  const wrap=(moment,rows,mapper)=>rows.map(x=>({id:x.id,moment,...mapper(x)}));
  const tri=x=>[x.answer,...x.distractors];
  const count=x=>({answer:String(x.count),options:['1','2','3','4','5'],spokenUnits:[...(x.tokens||x.segments)],
    explanation:'Conteggio: '+x.count+'.',sourcePlayable:x.playable===true});
  return [
    ...wrap('sentence',d.source.sentences,count),
    ...wrap('syllables',d.source.syllables,count),
    ...wrap('onset',d.onset.tasks,x=>({answer:x.answer,options:tri(x),spokenUnits:[x.cue],explanation:'Risposta: '+x.answer+'.',sourcePlayable:x.playable===true})),
    ...wrap('rhyme',d.rhyme.tasks,x=>({answer:x.answer,options:tri(x),spokenUnits:[x.cue],explanation:'Risposta: '+x.answer+'.',sourcePlayable:x.playable===true})),
    ...wrap('ending',d.ending.tasks,x=>({answer:x.answer,options:tri(x),spokenUnits:[x.cue],explanation:'Risposta: '+x.answer+'.',sourcePlayable:x.playable===true})),
    ...wrap('blend',d.blend.tasks,x=>({answer:x.answer,options:tri(x),spokenUnits:[...x.spokenSegments],explanation:'Risposta: '+x.answer+'.',sourcePlayable:x.playable===true})),
    ...wrap('compounds',d.compounds.tasks,x=>({answer:x.answer,options:tri(x),spokenUnits:[...x.spokenParts],explanation:'Risposta: '+x.answer+'.',sourcePlayable:x.playable===true})),
    ...wrap('length',d['length-contrast'].pairs,x=>({answer:x.short,options:[x.short,x.long],spokenUnits:[x.short],explanation:'Risposta: '+x.short+'.',sourcePlayable:x.playable===true,alternateAnswer:x.long})),
    ...wrap('oddOnset',d['odd-onset'].tasks,x=>({answer:x.answer,options:x.pictures.map(p=>p.word),spokenUnits:[...x.spokenWords],explanation:x.answerExplanation,sourcePlayable:x.playable===true})),
    ...wrap('removePart',d['remove-part'].tasks,x=>({answer:x.answer,options:x.pictures.map(p=>p.word),spokenUnits:[x.compoundWord,x.removedSpokenPart],explanation:x.answerExplanation,sourcePlayable:x.playable===true})),
  ];
}
/** Directional length trials are 20 practice variants from 10 existing bases. */
function lengthTrialRounds(d){
  const pairs=d['length-contrast'].pairs;
  const result=[];
  for(const p of pairs){
    ensure(p.variants?.length===2,p.id+' must have two trial directions');
    for(let i=0;i<p.variants.length;i++){
      const v=p.variants[i];
      const target=i===0?p.short:p.long;
      const other=i===0?p.long:p.short;
      ensure(v.heardWord===target&&v.correctAnswer===target&&v.wrongAnswer===other,
        p.id+' reversed/invalid direction');
      result.push({id:p.id+'-direction-'+(i+1),baseId:p.id,moment:'lengthTrial',
        answer:v.correctAnswer,options:[p.short,p.long],spokenUnits:[v.heardWord],
        explanation:'Hai sentito «'+v.heardWord+'».',sourcePlayable:p.playable===true});
    }
  }
  return result;
}
function ensure(condition,message){if(!condition)throw Error('It07: '+message)}
function rotate(items,offset){const n=items.length;return [...items.slice(offset%n),...items.slice(0,offset%n)];}
function rehearsal(round,offset=0){
  ensure(!round.sourcePlayable,round.id+' source incorrectly enabled');
  ensure(round.options.includes(round.answer),round.id+' lacks answer');
  ensure(round.options.length>=2&&new Set(round.options).size===round.options.length,round.id+' duplicate options');
  ensure(round.spokenUnits.length>0&&round.spokenUnits.every(Boolean),round.id+' missing spoken source');
  const visible=rotate(round.options,offset);let attempts=0,solved=false,advanced=false;
  function listen(){return {played:false,reason:'voice-not-accepted'};}
  function view(){return {id:round.id,moment:round.moment,options:[...visible],
    attempts,solved,nextVisible:true,advanced,playable:false,audioAccepted:false,
    explanation:solved?round.explanation:null};}
  function choose(choice){
    ensure(!advanced,round.id+' answered after next');
    ensure(visible.includes(choice),round.id+' answer outside picture choices');
    if(!solved)attempts++;
    if(choice===round.answer)solved=true;
    return {correct:choice===round.answer,canTryAgain:!solved,solved};
  }
  function next(){advanced=true;return {advanced:true,withoutAnswer:!solved};}
  return {view,listen,choose,next};
}
function verifyAll(d){
  const rounds=sourceRounds(d);const counts={};let checks=0,wrongRetries=0,skips=0;
  const ok=(cond,msg)=>{checks++;ensure(cond,msg)};
  ok(rounds.length===245,'base total');
  ok(new Set(rounds.map(x=>x.id)).size===245,'task ID duplicates');
  for(const round of rounds){
    counts[round.moment]=(counts[round.moment]||0)+1;
    const flow=rehearsal(round,2);const initial=flow.view();
    ok(initial.nextVisible===true&&!initial.solved&&!initial.playable,round.id+' initial display');
    ok(flow.listen().played===false,round.id+' audio hold');
    let wrong=initial.options.find(x=>x!==round.answer);
    ok(Boolean(wrong),round.id+' lacks wrong choice');
    let correction=flow.choose(wrong);
    ok(!correction.correct&&correction.canTryAgain,round.id+' retry');wrongRetries++;
    ok(JSON.stringify(initial.options)===JSON.stringify(flow.view().options),round.id+' reshuffled on retry');
    ok(flow.view().explanation===null,round.id+' leaked answer');
    ok(flow.choose(round.answer).correct&&flow.view().solved,round.id+' correct answer');
    ok(flow.view().explanation!==null,round.id+' missing explanation');
    ok(flow.next().advanced,round.id+' next after answer');
    const skip=rehearsal(round,1);
    ok(skip.next().withoutAnswer&&skip.view().nextVisible,round.id+' next without answer');skips++;
    if(round.moment==='oddOnset'){
      ok(new Set(round.spokenUnits).size===3&&
        round.spokenUnits.every(x=>round.options.includes(x)),round.id+' sound/picture order');
    }
    if(round.moment==='length'){
      ok(round.alternateAnswer&&round.options.includes(round.alternateAnswer),round.id+' reverse variant');
    }
  }
  const directionTrials=lengthTrialRounds(d);
  ok(directionTrials.length===20,'20 individual length listening variants');
  ok(new Set(directionTrials.map(x=>x.baseId)).size===10,'length variants still 10 bases');
  for(const t of directionTrials){
    const f=rehearsal(t,1);
    const before=f.view().options;
    ok(f.listen().played===false,t.id+' must not play unaccepted TTS');
    ok(f.choose(t.options.find(x=>x!==t.answer)).canTryAgain,t.id+' wrong retry');
    ok(JSON.stringify(f.view().options)===JSON.stringify(before),t.id+' unchanged choices');
    ok(f.choose(t.answer).correct&&f.view().explanation.includes(t.answer),t.id+' specific correct word');
    ok(f.next().advanced,t.id+' next after answer');
    ok(rehearsal(t,0).next().withoutAnswer,t.id+' next before answer');
  }
  const expected={sentence:36,syllables:58,onset:20,rhyme:18,ending:24,blend:27,
    compounds:18,length:10,oddOnset:20,removePart:14};
  for(const [kind,n] of Object.entries(expected))ok(counts[kind]===n,kind+' count');
  return {baseTasks:rounds.length,counts,checks,wrongRetries,unansweredNext:skips,
    playable:0,acceptedVoices:0,distinctLengthPairs:10,lengthDirectionTrialsRehearsed:20,language:'it-IT'};
}
if(require.main===module)process.stdout.write(JSON.stringify(verifyAll(load()))+'\n');
module.exports={sourceRounds,lengthTrialRounds,rehearsal,verifyAll};
