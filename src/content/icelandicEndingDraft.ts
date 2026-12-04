/** Is06 Icelandic final-sound SOURCE DRAFT. Not an active locale or approved audio bank.
 * Final /r/, /l/ and vowel realization must be validated in real is-IS speech.
 */
import type {SoundPlayRound} from "./swedishSoundPlayWords";
import source from "./soundPlay/is-ending-draft.json";
export const icelandicEndingSourceDraft = source;
export function icelandicEndingDraftRounds(): SoundPlayRound[] {
  return source.tasks.map((task,index)=>{
    const options=[...task.distractors];
    options.splice(index % 3,0,task.answer);
    return [`Hvaða orð endar á sama hljóði og „${task.cue}“?`,task.answer,options,{stage:"ending"}];
  });
}
