/** Italian oral source-only intake. 245 unapproved drafts. Not imported in game routing. */
import sentences from "./soundPlay/it-source-draft.json";
import onset from "./soundPlay/it-onset-draft.json";
import rhyme from "./soundPlay/it-rhyme-draft.json";
import ending from "./soundPlay/it-ending-draft.json";
import blend from "./soundPlay/it-blend-draft.json";
import compounds from "./soundPlay/it-compounds-draft.json";
import length from "./soundPlay/it-length-contrast-draft.json";
import odd from "./soundPlay/it-odd-onset-draft.json";
import remove from "./soundPlay/it-remove-part-draft.json";

export type ItalianMoment = "sentence"|"syllables"|"onset"|"rhyme"|"ending"|"blend"|"compounds"|"length"|"oddOnset"|"removePart";
export interface ItalianDirectionTrial {
  heardWord:string;spokenReference:string;correctAnswer:string;wrongAnswer:string;
  options:{word:string;visualReference?:string}[];
  voiceAccepted:false;playable:false;
}
export interface ItalianCandidate {
  id:string;locale:"it-IT";moment:ItalianMoment;spokenReference:string;
  referenceUnits:string[];answers:string[];
  /** Source-only glyph or editorial description; NOT an approved image. */
  options:{word:string;visualReference?:string}[];
  count:number|null;
  voiceAccepted:false;pictureAccepted:false;browserAccepted:false;ipadAccepted:false;playable:false;
  /** Two individually addressed listening directions; NOT two correct choices in one trial. */
  trialVariants?:ItalianDirectionTrial[];
}
type Option=ItalianCandidate["options"][number];
function row(moment:ItalianMoment,id:string,spokenReference:string,referenceUnits:string[],
             answers:string[],options:Option[],count:number|null):ItalianCandidate {
 if(!spokenReference||!id||answers.some(a=>!a)||referenceUnits.some(s=>!s)||answers.length<1)
  throw Error(`Italian ${id} has incomplete spoken source`);
 if(count!==null && (count<1||count!==referenceUnits.length))
  throw Error(`Italian ${id} oral count mismatch`);
 const n=moment==="sentence"||moment==="syllables"?0:moment==="length"?2:3;
 if(options.length!==n||new Set(options.map(x=>x.word)).size!==n||
    answers.some(a=>n>0&&!options.some(o=>o.word===a)))
  throw Error(`Italian ${id} ambiguous visual options`);
 return {id,locale:"it-IT",moment,spokenReference,referenceUnits,answers,options,count,
    voiceAccepted:false,pictureAccepted:false,browserAccepted:false,ipadAccepted:false,playable:false};
}
function pictureMap(a:readonly {word:string;picture:string}[]) {
 return new Map(a.map(x=>[x.word,x.picture]));
}
function resolveOptions(words:string[],p:Map<string,string>):Option[] {
 return words.map(word=>{
  const visualReference=p.get(word);
  if(!visualReference)throw Error(`Italian unapproved picture source missing: ${word}`);
  return {word,visualReference};
 });
}
function pictureRounds(moment:"onset"|"rhyme"|"ending"|"blend",
  tasks:readonly {id:string;cue?:string;spokenSegments?:string[];answer:string;distractors:string[]}[],
  pictures:Map<string,string>) {
 return tasks.map(t=>{
  const units=moment==="blend"?[...(t.spokenSegments||[])]:[t.cue||""];
  return row(moment,t.id,moment==="blend"?units.join(" … "):units[0],
   units,[t.answer],resolveOptions([t.answer,...t.distractors],pictures),null);
 });
}
/** No active game imports this intake. Future approval must be per task and verified. */
export function italianOralIntake():ItalianCandidate[] {
 for(const [bank,label] of [[sentences,"source"],[onset,"onset"],[rhyme,"rhyme"],
  [ending,"ending"],[blend,"blend"],[compounds,"compounds"],[length,"length"],
  [odd,"odd"],[remove,"remove"]] as const){
  if(bank.language!=="it"||bank.locale!=="it-IT"||
     bank.status!=="source-draft-not-playable"||bank.activeInGame!==false)
    throw Error(`Italian ${label} lost source-only hold`);
 }
 const r:ItalianCandidate[]=[
  ...sentences.sentences.map(x=>row("sentence",x.id,x.text,[...x.tokens],[String(x.count)],[],x.count)),
  ...sentences.syllables.map(x=>{
   if(x.segments.join("")!==x.word)throw Error(`Italian syllables unapproved: ${x.id}`);
   return row("syllables",x.id,x.word,[...x.segments],[String(x.count)],[],x.count);
  }),
  ...pictureRounds("onset",onset.tasks,pictureMap(onset.soundGroups.flatMap(g=>g.words))),
  ...pictureRounds("rhyme",rhyme.tasks,pictureMap(rhyme.groups.flatMap(g=>g.items))),
  ...pictureRounds("ending",ending.tasks,pictureMap(ending.finalSoundGroups.flatMap(g=>g.words))),
  ...pictureRounds("blend",blend.tasks,pictureMap(blend.pictureWords)),
  ...compounds.tasks.map(x=>row("compounds",x.id,x.spokenParts.join(" … "),[...x.spokenParts],
   [x.answer],[{word:x.answer,visualReference:x.pictureDescription},
    ...x.distractors.map(word=>({word}))],null)),
  ...length.pairs.map(x=>{
   const options=[{word:x.short,visualReference:x.shortPictureDescription},
    {word:x.long,visualReference:x.longPictureDescription}];
   const trialVariants:ItalianDirectionTrial[]=x.variants.map(v=>({
    heardWord:v.heardWord,
    spokenReference:`Ascolta: ${v.heardWord}. Quale immagine corrisponde alla parola che hai sentito?`,
    correctAnswer:v.correctAnswer,wrongAnswer:v.wrongAnswer,options,
    voiceAccepted:false,playable:false
   }));
   if(trialVariants.length!==2||trialVariants[0].correctAnswer!==x.short||
      trialVariants[1].correctAnswer!==x.long||trialVariants.some(v=>
        v.heardWord!==v.correctAnswer||v.correctAnswer===v.wrongAnswer||
        !options.some(o=>o.word===v.correctAnswer)||!options.some(o=>o.word===v.wrongAnswer)))
    throw Error(`Italian contrast direction mismatch: ${x.id}`);
   const first=trialVariants[0];
   return {...row("length",x.id,first.spokenReference,[first.heardWord],
      [first.correctAnswer],options,null),trialVariants};
  }),
  ...odd.tasks.map(x=>row("oddOnset",x.id,x.spokenReference,[...x.spokenWords],[x.answer],
   x.pictures.map(p=>({word:p.word,visualReference:p.picture})),null)),
  ...remove.tasks.map(x=>row("removePart",x.id,x.spokenReference,
    [x.compoundWord,x.removedSpokenPart],[x.answer],
    x.pictures.map(p=>({word:p.word,visualReference:p.visualBrief})),null))
 ];
 if(r.length!==245||new Set(r.map(x=>x.id)).size!==245||r.some(x=>x.playable||
   x.voiceAccepted||x.pictureAccepted||x.browserAccepted||x.ipadAccepted||
   x.trialVariants?.some(v=>v.playable||v.voiceAccepted)))
  throw Error("Italian source intake cannot be marked playable");
 return r;
}
