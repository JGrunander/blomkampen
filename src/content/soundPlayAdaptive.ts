import {soundPictureContrastKey,soundPlayPictures,soundPlayWords,type SoundPlayRound} from "./swedishSoundPlayWords";
import type {ContentLanguage} from "./validation";
import localizedActivities from "./soundPlay/activities.json";

export type BlendLevel="easy"|"medium"|"hard";
export type BlendProgress={level:BlendLevel;streak:number;misses:number};
export const initialBlendProgress:BlendProgress={level:"easy",streak:0,misses:0};
const levels:readonly BlendLevel[]=["easy","medium","hard"];
// Count only the FIRST answer to a question; retrying does not earn promotion.
export function advanceBlendProgress(s:BlendProgress,result:"right"|"wrong"|"skip"):BlendProgress{
 if(result==="right"){
  const streak=s.streak+1;
  return streak>=3?{level:levels[Math.min(2,levels.indexOf(s.level)+1)],streak:0,misses:0}:{...s,streak,misses:0};
 }
 if(result==="wrong"){
  const misses=s.misses+1;
  return misses>=2?{level:levels[Math.max(0,levels.indexOf(s.level)-1)],streak:0,misses:0}:{...s,streak:0,misses};
 }
 return {...s,streak:0};
}
export function blendLevelForRound(round:SoundPlayRound):BlendLevel{
 return round[3]?.blendLevel??"easy";
}
// Each item is a distinct spoken task. Syllabification is explicit and
// checked against the existing Swedish sound-play source, not inferred from
// letters. Individual phoneme recordings await separate real-audio acceptance.
const syllableTasks:readonly (readonly [BlendLevel,string,string,string,string])[]=[
 ["medium","kanin","ka|nin","banan","katt"],
 ["medium","banan","ba|nan","kanin","sol"],
 ["medium","raket","ra|ket","bil","häst"],
 ["medium","tiger","ti|ger","hund","ko"],
 ["medium","panda","pan|da","fisk","katt"],
 ["medium","kamel","ka|mel","fisk","bil"],
 ["medium","lejon","le|jon","häst","sol"],
 ["medium","giraff","gi|raff","bil","groda"],
 ["medium","delfin","del|fin","hund","bil"],
 ["hard","elefant","e|le|fant","tiger","hund"],
 ["hard","krokodil","kro|ko|dil","häst","katt"],
 ["hard","papegoja","pa|pe|go|ja","hund","katt"],
 ["hard","gorilla","go|ril|la","häst","fisk"],
 ["hard","koala","ko|a|la","fisk","bil"],
 ["hard","skorpion","skor|pi|on","hund","häst"],
 ["hard","orangutang","o|rang|u|tang","katt","hund"],
 ["hard","dinosaurie","di|no|sau|ri|e","hund","bil"],
 ["hard","ekorre","e|kor|re","hund","bil"]
];
export function swedishProgressiveBlendRounds():SoundPlayRound[]{
 const source=new Map<string,string|undefined>(soundPlayWords.map(([word,,parts])=>[word,parts] as const));
 return syllableTasks.map(([level,answer,parts,other,third],i)=>{
  if(source.get(answer)!==parts)throw Error("Unreviewed syllables: "+answer);
  const words=[answer,other,third];
  if(new Set(words).size!==3||words.some(w=>!soundPlayPictures[w])||
    new Set(words.map(soundPictureContrastKey)).size!==3)throw Error("Ambiguous picture options: "+answer);
  const segments=parts.split("|");
  if(level==="medium"&&segments.length!==2||level==="hard"&&segments.length<3)throw Error("Invalid level: "+answer);
  const displayed=[other,third];displayed.splice(i%3,0,answer);
  return ["Sätt ihop stavelserna.",answer,displayed,{
   stage:"compounds",blendLevel:level,spokenSegments:segments,
   answerExplanation:segments.join(" och ")+" bildar "+answer+"."
  }];
 });
}
/** Extract the audible word using the exact source-language question template.
 * Preserve initial-sound contrasts in each language; do not guess from spelling. */
function oralCueFromQuestion(question:string,language:ContentLanguage,kind:"rhyme"|"onset"):string|undefined{
 const template=language==="sv"?(kind==="rhyme"?"Vad rimmar på %?":"Vilket ord börjar med samma ljud som %?")
  :language==="en"?(kind==="rhyme"?"What rhymes with %?":"Which word starts with the same sound as %?")
  :localizedActivities[language].questions[kind==="rhyme"?0:1];
 const marker=template.indexOf("%");
 if(marker<0||template.indexOf("%",marker+1)!==-1)return undefined;
 const prefix=template.slice(0,marker),suffix=template.slice(marker+1);
 if(!question.startsWith(prefix)||!question.endsWith(suffix))return undefined;
 return question.slice(prefix.length,question.length-suffix.length).trim()||undefined;
}

/** Only the actual final-sound cue is replayed. Never derive it from an
 * answer, a distractor, written ending letters, or an unrecognised template.
 * The three supported public ending modes have individually authored sources. */
function endingCueFromQuestion(question: string, language: ContentLanguage): string | undefined {
  const match = language === "sv"
    ? question.match(/^Vilket ord slutar med samma ljud som (.+)\?$/u)
    : language === "en"
      ? question.match(/^Which word ends with the same sound as (.+)\?$/u)
      : language === "ko"
        ? question.match(/^‘([^’]+)’와 끝 받침 소리가 같은 낱말은 무엇일까요\?$/u)
        : null;
  return match?.[1]?.trim() || undefined;
}

/** A category is introduced once; on later replays say only a safe, short cue.
 * When a language-specific cue is uncertain, retain the complete question. */
export function shortSoundPrompt(round:SoundPlayRound,language:ContentLanguage):string|undefined{
 const [question,answer,choices,activity]=round;
 if(activity?.spokenSegments?.length)return activity.spokenSegments.join(" … ");
 if(activity?.stage==="oddOnset"){
  // Always use the actual shuffled picture order, not a stale source sequence.
  // If choices are malformed, the caller falls back to its full spoken prompt.
  if(choices.length!==3||new Set(choices).size!==3)return undefined;
  return choices.join(" … ");
 }
 // Remember two or three spoken words in their original order, independent of
 // shuffled picture buttons. Inconsistent target/position must not be guessed.
 if(activity?.sequence){
  const sequence=activity.sequence;
  if((sequence.length!==3&&(language!=="sv"||sequence.length!==2))||activity.position===undefined||
    !Number.isInteger(activity.position)||activity.position<0||activity.position>=sequence.length||
    sequence[activity.position]!==answer||new Set(sequence).size!==sequence.length)return undefined;
  return sequence.join(" … ");
 }
 if(!activity?.stage||activity.stage==="rhyme"||activity.stage==="onset"){
  const cue=oralCueFromQuestion(question,language,"rhyme")
   ??oralCueFromQuestion(question,language,"onset");
  if(cue!==undefined)return cue;
 }
 // Last-sound exercises must also be genuine listening tasks: repeat only
 // the spoken source word, never the whole question or the printed answer.
 const endingCue = endingCueFromQuestion(question, language);
 if (endingCue !== undefined) return endingCue;
 if(activity?.stage==="removePart"&&activity.compoundWord&&activity.removedPart){
  const without:Record<ContentLanguage,string>={sv:"utan",en:"without",fi:"ilman",nb:"uten",da:"uden",de:"ohne",es:"sin",fr:"sans",sr:"без","zh-Hans":"去掉",ja:"から",ko:"빼고"};
  return activity.compoundWord+" … "+without[language]+" … "+activity.removedPart;
 }
 if(language==="sv"){
  const compound=question.match(/^Vilket ord får du av (.+) och (.+)\?$/u);
  if(compound)return compound[1]+" … "+compound[2];
  const cue=question.match(/^(?:Vad rimmar på|Vilket ord börjar med samma ljud som|Vilket ord slutar med samma ljud som) (.+)\?$/u);
  if(cue)return cue[1];
 }
 if(language==="en"){
  const parts=question.match(/^What word do you get when you put (.+) and (.+) together\?$/u);
  if(parts)return parts[1]+" … "+parts[2];
 }
 if(language!=="sv" && language!=="en" && activity?.stage==="compounds"){
  const [prefix,suffix]=localizedActivities[language].questions[2].split("%");
  if(suffix!==undefined && question.startsWith(prefix) && question.endsWith(suffix)){
   const parts=question.slice(prefix.length,question.length-suffix.length).trim();
   if(parts)return parts.replace(/\s*\+\s*/gu," … ");
  }
 }
 const plus=question.match(/[?？]\s*(.+\s\+\s.+)$/u);
 if(plus)return plus[1].replace(/\s\+\s/gu," … ");
 return undefined;
}
