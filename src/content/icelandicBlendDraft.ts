/** Source-only Icelandic syllable-blending bank, not part of ContentLanguage.
 * Audio of each segment must be reviewed in is-IS before round activation.
 */
import draft from "./soundPlay/is-blend-draft.json";

export const icelandicBlendSourceDraft = draft;
/** Semantic candidates only: not playable rounds, because segment audio is not supplied. */
export function icelandicBlendSemanticCandidates() {
  const words = new Map(draft.items.map(item=>[item.word,item] as const));
  return draft.tasks.map(task=>({
    spokenParts:task.parts,
    answer:task.answer,
    choices:[task.answer,...task.distractors].map(word=>({
      word,
      picture:words.get(word)!.picture
    })),
    stage:"compounds" as const,
    audioApproved:false as const,
  }));
}
