import selection from "./soundPlay/sv-ending-reviewed-selection.json";
import first from "./soundPlay/sv-ending-101-150-20261122-draft.json";
import second from "./soundPlay/sv-ending-151-200-20261122-draft.json";
import supplement from "./soundPlay/sv-ending-001-026-20261117-source.json";
import replacements from "./soundPlay/sv-ending-20261127-reviewed-replacements.json";
import rest from "./soundPlay/sv-ending-reviewed-rest.json";
import { swedishFinalSound } from "./swedishFinalSounds";
import { soundPlayPictures, soundPictureContrastKey, type SoundPlayRound } from "./swedishSoundPlayWords";

// Explicit editorial selection from #118. Source proposals remain unchanged.
// Do not auto-approve new source rows or rows with unresolved voice/phonetic review.
export const reviewedSwedishEndingIds: readonly string[] = selection;
const selected = new Set<string>(reviewedSwedishEndingIds);

export function reviewedSwedishEndingRounds(): SoundPlayRound[] {
  const sources = [...first.entries, ...second.entries, ...supplement.entries, ...replacements.entries];
  const restById = new Map(rest.entries.map(row => [row.id, row] as const));
  const seen = new Set<string>();
  const result: SoundPlayRound[] = [];
  for (const source of sources) {
    const row = restById.get(source.id) ?? source;
    if (!selected.has(row.id)) continue;
    const sound = swedishFinalSound(row.cueWord);
    if (seen.has(row.id) || row.language !== "sv" || row.mode !== "ending" ||
        row.spokenPrompt !== `Vilket ord slutar med samma ljud som ${row.cueWord}?` ||
        row.choices.length !== 3 || new Set(row.choices).size !== 3 ||
        row.choices[row.correctPosition] !== row.answer ||
        row.cueFinalPhoneme !== sound || row.answerFinalPhoneme !== sound ||
        swedishFinalSound(row.answer) !== sound ||
        row.choices.filter(word => swedishFinalSound(word) === sound).length !== 1 ||
        row.choices.some(word => !soundPlayPictures[word]) ||
        new Set(row.choices.map(soundPictureContrastKey)).size !== 3)
      throw new Error("Invalid reviewed Swedish ending row: " + row.id);
    seen.add(row.id);
    result.push([row.spokenPrompt, row.answer, [...row.choices], { stage:"ending", oralTaskId:row.id }]);
  }
  if (seen.size !== selected.size) throw new Error("Missing reviewed Swedish ending source ID");
  return result;
}
