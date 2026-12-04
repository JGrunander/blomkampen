/** Icelandic Bornholmslek onset SOURCE DRAFT; never register in normal ContentLanguage.
 * The spoken-sound labels are human-authored proposals, not automatic grapheme rules.
 * Native is-IS audio/TTS, browser/iPad and independent language review remain OPEN.
 */
import type { SoundPlayRound } from "./swedishSoundPlayWords";
import draft from "./soundPlay/is-onset-draft.json";

export const icelandicOnsetSourceDraft = draft;
export function icelandicOnsetDraftRounds(): SoundPlayRound[] {
  return draft.tasks.map((task,index) => {
    const options = [...task.distractors];
    options.splice(index % 3,0,task.answer);
    return [
      `Hvaða orð byrjar á sama hljóði og „${task.cue}“?`,
      task.answer,
      options,
      {stage:"onset"}
    ];
  });
}
