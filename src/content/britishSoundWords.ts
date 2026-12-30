import {soundPlayWordPictureIds} from "./soundPlayWordPictureIds";
import type {SoundPlayRound} from "./swedishSoundPlayWords";

/** American picture names and the British names shown and spoken instead.
 * The left side is kept for a possible American version later. */
export const britishSoundWords: Readonly<Record<string,string>> = {
  airplane:"aeroplane", "airplane arrival":"aeroplane landing", "airplane departure":"aeroplane taking off", "small airplane":"small aeroplane",
  bathtub:"bath", "bell pepper":"pepper", candy:"sweet", cookie:"biscuit", "couch and lamp":"sofa and lamp", eggplant:"aubergine", elevator:"lift",
  "delivery truck":"delivery lorry", "ear of corn":"sweetcorn", "face savoring food":"face savouring food", "file cabinet":"filing cabinet",
  "fishing pole":"fishing rod", flashlight:"torch", "french fries":"chips", ladybug:"ladybird",
  "man in tuxedo":"man in dinner jacket", "woman in tuxedo":"woman in dinner jacket", "person in tuxedo":"person in dinner jacket",
  "oven mitt":"oven glove", "motorized wheelchair":"motorised wheelchair", "movie camera":"film camera", necktie:"tie", rooster:"cockerel", "shopping cart":"shopping trolley",
  sled:"sledge", "takeout box":"takeaway box", "thong sandal":"flip-flop", wastebasket:"bin", wrench:"spanner", "hammer and wrench":"hammer and spanner",
  "zipper-mouth face":"zip-mouth face",
};
// Words that only work as American English. Their sounds, syllables or parts are the exercise itself.
const americanOnly = ["backyard","mailbox","math","recess","sunscreen","truck","gumboot","birdhouse","rowboat","automobile","kickstand","leash",
  // Rare words that a seven-year-old does not know.
  "pail","ranch","rasp","mallet"];
const names = Object.keys(britishSoundWords).sort((a,b)=>b.length-a.length);
// Written without lookbehind: iPads before iOS 16.4 cannot read it, and then nothing in the game starts.
const nameIn = new RegExp("(^|[^\\p{L}-])("+names.join("|")+")(?![\\p{L}-])","giu");
const onlyAmerican = new RegExp("(?:^|[^\\p{L}-])("+americanOnly.join("|")+")(?![\\p{L}-])","iu");
const british = (text:string) => text.replace(nameIn,(_all,before:string,name:string)=>{
  const word=britishSoundWords[name.toLowerCase()];
  return before+(name[0]===name[0].toUpperCase()?word[0].toUpperCase()+word.slice(1):word);
});
const american = (text:string|undefined) => Boolean(text) && british(text!)!==text;

/** A picture name that British children do not use: candy, tow truck. */
export const isAmericanSoundWord = (word:string) => american(word)||onlyAmerican.test(word);

/** One exercise in British English, or null when the exercise only works with the American word. */
export function britishSoundRound(round:SoundPlayRound):SoundPlayRound|null {
  const [question,answer,options,details]=round;
  // In a memory exercise the word is only the name of a picture.
  if(details?.stage!=="memory") {
    const spoken=[question,answer,details?.compoundWord,details?.answerExplanation];
    if([...spoken,...options].some(text=>text&&onlyAmerican.test(text)))return null;
    // "Airplane" and "aeroplane" begin and end with the same sounds.
    const changed=(text:string|undefined)=>american(text?.replace(/airplane/giu,""));
    const optionsMatter=details?.stage!=="compounds"&&details?.stage!=="removePart";
    if(spoken.some(changed)||(optionsMatter&&options.some(changed)))return null;
  }
  const next:SoundPlayRound=details
    ? [british(question),british(answer),options.map(british),details.sequence?{...details,sequence:details.sequence.map(british)}:details]
    : [british(question),british(answer),options.map(british)];
  return new Set(next[2]).size===options.length?next:null;
}
export const britishSoundRounds=(rounds:readonly SoundPlayRound[])=>rounds.flatMap(round=>{const next=britishSoundRound(round);return next?[next]:[];});

const americanNames=new Map(Object.entries(britishSoundWords).map(([word,name])=>[name,word]));
/** The picture banks are keyed by the original names, unless a picture was made for the British word itself. */
export const pictureWord=(language:string,word:string)=>language==="en"&&!soundPlayWordPictureIds.en[word]?americanNames.get(word)??word:word;
