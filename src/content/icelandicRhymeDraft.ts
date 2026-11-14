/** Icelandic oral-rhyme SOURCE DRAFT; not part of any playable locale.
 * Native is-IS speech, TTS, semantic picture, browser and physical iPad QA remain OPEN.
 */
import type { SoundPlayRound } from "./swedishSoundPlayWords";
import draft from "./soundPlay/is-rhyme-draft.json";
export const icelandicRhymeSourceDraft = draft;
export function icelandicRhymeDraftRounds(): SoundPlayRound[] {
  return draft.tasks.map((task,index)=>{
    const options=[...task.distractors];
    options.splice(index % 3,0,task.answer);
    return [`Hvaða orð rímar við „${task.cue}“?`,task.answer,options,{stage:"rhyme"}];
  });
}
