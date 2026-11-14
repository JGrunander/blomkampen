'use strict';
// Is07 – dependency-free, source-only Icelandic Bornholmslek QA.
// This does not authorize gameplay, TTS, image licences or physical-device acceptance.
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const relativePaths=[
  "src/content/soundPlay/is-source.json",
  "src/content/soundPlay/is-onset-draft.json",
  "src/content/soundPlay/is-blend-draft.json",
  "src/content/soundPlay/is-rhyme-draft.json",
  "src/content/soundPlay/is-ending-draft.json"
];
const load=()=>relativePaths.map(p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")));
const auditIcelandicSource=function auditIcelandicSource(bank) {
  let checks=0;
  const assert=(condition, reason)=>{checks++;if(!condition)throw Error(`Icelandic source audit: ${reason}`)};
  const [oral,onset,blend,rhyme,ending]=bank;
  const momentCounts={sentence:36,syllables:47,onset:25,blend:20,rhyme:14,ending:21};
  for(const [index,source] of bank.entries()){
    assert(source.language==="is",`language mismatch at source ${index}`);
    assert(source.status==="source-draft-not-playable",`source ${index} was unexpectedly enabled`);
  }
  assert(oral.sentences.length===momentCounts.sentence,"sentence count");
  assert(oral.syllables.length===momentCounts.syllables,"syllable count");
  assert(new Set(oral.sentences.map(x=>x.text)).size===oral.sentences.length,"duplicate sentences");
  assert(new Set(oral.syllables.map(x=>x.word)).size===oral.syllables.length,"duplicate syllable words");
  for(const row of oral.sentences){
    assert(row.count===row.tokens.length,"spoken sentence count: "+row.text);
    assert(row.tokens.every(w=>typeof w==="string"&&w.length>0),"empty sentence token");
    assert(row.tokens.join(" ")+ "."===row.text,"sentence tokens mismatch: "+row.text);
  }
  for(const row of oral.syllables){
    assert(row.count===row.segments.length,"syllable count: "+row.word);
    assert(row.segments.join("")===row.word,"syllable spelling segments: "+row.word);
    assert(row.segments.every(x=>x.length>0),"empty syllable segment: "+row.word);
  }
  const allPictures=new Map();
  const collect=(word,picture,kind)=>{
    assert(typeof word==="string"&&word.trim().length>0,kind+" empty word");
    assert(typeof picture==="string"&&picture.trim().length>0,kind+" empty picture "+word);
    const prior=allPictures.get(word);
    assert(!prior||prior.picture===picture,`cross-moment image mismatch ${word}: ${prior?.picture} vs ${picture} (${kind})`);
    if(!prior)allPictures.set(word,{picture,source:kind});
  };
  const inspectPictureChoices=(answer,others,lookup,kind)=>{
    assert(others.length===2,kind+": needs exactly two distractors for "+answer);
    const words=[answer,...others];
    assert(new Set(words).size===3,kind+": duplicate answer/distractor "+answer);
    const items=words.map(word=>lookup.get(word));
    assert(items.every(Boolean),kind+": unresolved picture option "+answer);
    assert(new Set(items.map(it=>it.picture)).size===3,kind+": ambiguous picture options "+answer);
  };
  const onsetMap=new Map();
  for(const group of onset.soundGroups)for(const item of group.words){
    assert(!onsetMap.has(item.word),"duplicate onset lexeme "+item.word);
    onsetMap.set(item.word,{...item,group:group.initial});
    collect(item.word,item.picture,"onset");
  }
  assert(onset.tasks.length===momentCounts.onset,"onset task count");
  assert(new Set(onset.tasks.map(t=>t.answer)).size===onset.tasks.length,"duplicate onset targets");
  for(const task of onset.tasks){
    const a=onsetMap.get(task.answer), cue=onsetMap.get(task.cue);
    assert(Boolean(a&&cue),"unlisted onset cue/target "+task.answer);
    assert(a.group===cue.group&&task.initial===a.group,"onset class mismatch "+task.answer);
    inspectPictureChoices(task.answer,task.distractors,onsetMap,"onset");
    for(const wrong of task.distractors)assert(onsetMap.get(wrong).group!==a.group,"onset false distractor "+wrong);
  }
  const blendMap=new Map();
  for(const item of blend.items){
    assert(!blendMap.has(item.word),"duplicate blend lexeme "+item.word);
    blendMap.set(item.word,item);collect(item.word,item.picture,"blend");
    assert(item.parts.join("")===item.word,"blend segmentation differs from word "+item.word);
    assert(item.parts.length===item.syllableCount,"blend syllable count mismatch "+item.word);
  }
  assert(blend.tasks.length===momentCounts.blend,"blend task count");
  assert(new Set(blend.tasks.map(t=>t.answer)).size===blend.tasks.length,"duplicate blend targets");
  for(const task of blend.tasks){
    const a=blendMap.get(task.answer);
    assert(Boolean(a),"missing blend target "+task.answer);
    assert(JSON.stringify(task.parts)===JSON.stringify(a.parts),"blend parts mismatch "+task.answer);
    inspectPictureChoices(task.answer,task.distractors,blendMap,"blend");
  }
  const inspectPhonology=(src,groups,field,kind,expected)=>{
    const lookup=new Map();
    for(const group of groups)for(const item of group.items){
      assert(!lookup.has(item.word),kind+" duplicate word "+item.word);
      lookup.set(item.word,{...item,group:group[field]});
      collect(item.word,item.picture,kind);
    }
    assert(src.tasks.length===expected,kind+" task count");
    assert(new Set(src.tasks.map(t=>t.answer)).size===src.tasks.length,kind+" duplicate targets");
    for(const task of src.tasks){
      const a=lookup.get(task.answer), cue=lookup.get(task.cue);
      assert(Boolean(a&&cue),kind+" unknown answer/cue "+task.answer);
      assert(a.group===cue.group&&task[field]===a.group,kind+" cue sound class "+task.answer);
      inspectPictureChoices(task.answer,task.distractors,lookup,kind);
      for(const wrong of task.distractors){
        assert(lookup.get(wrong).group!==a.group,kind+" ambiguous class "+wrong);
      }
    }
  };
  inspectPhonology(rhyme,rhyme.groups,"rime","rhyme",momentCounts.rhyme);
  inspectPhonology(ending,ending.endingGroups,"endingClass","ending",momentCounts.ending);

  // Is08: Noun forms may share imagery only in explicitly authored alias
  // families; no two such forms may compete as different image answers.
  const aliases=oral.pictureAliasFamilies;
  assert(Array.isArray(aliases)&&aliases.length===3,"missing Icelandic semantic alias policy");
  const aliasIndex=new Map();
  for(const [i,family] of aliases.entries()){
    assert(Array.isArray(family)&&family.length>1,"invalid picture alias family");
    for(const word of family){
      assert(!aliasIndex.has(word),"duplicate alias member "+word);
      assert(allPictures.has(word),"unknown alias "+word);
      aliasIndex.set(word,i);
    }
    assert(new Set(family.map(word=>allPictures.get(word).picture)).size===1,"semantic alias pictures diverged "+family.join("/"));
  }
  const iconWords=new Map();let allowedAliasPairs=0;
  for(const [word,{picture}] of allPictures){
    const prior=iconWords.get(picture)||[];
    for(const old of prior){
      assert(aliasIndex.has(old)&&aliasIndex.get(old)===aliasIndex.get(word),"cross-lexeme pictogram ambiguity "+old+"/"+word+" "+picture);
      allowedAliasPairs++;
    }
    prior.push(word);iconWords.set(picture,prior);
  }
  for(const [kind,source] of [["onset",onset],["blend",blend],["rhyme",rhyme],["ending",ending]]){
    for(const task of source.tasks){
      const choices=[task.answer,...task.distractors];
      const keys=choices.map(w=>aliasIndex.has(w)?"alias-"+aliasIndex.get(w):"word-"+w);
      assert(new Set(keys).size===choices.length,"semantically indistinguishable answer images "+kind+"/"+task.answer);
    }
  }
  const draftTotal=Object.values(momentCounts).reduce((a,b)=>a+b,0);
  assert(draftTotal===163,"draft total");
  return {checks,uniquePicturedWords:allPictures.size,draftTotal,momentCounts,playableBaseTasks:0,semanticAliasFamilies:aliases.length,allowedAliasPairs,failedChecks:0};
};
module.exports={auditIcelandicSource,load};
if(require.main===module){try{const result=auditIcelandicSource(load());process.stdout.write(JSON.stringify(result)+"\n");}catch(error){process.stderr.write(String(error)+"\n");process.exitCode=1;}}
