import type { ContentLanguage } from "./validation";

type ClipUrls = Readonly<Partial<Record<string, string>>>;

// Intentionally empty until an approved, commercially cleared recording has
// a verified integrated delivery path. Do not populate with public raw MP3s.
const approvedSwedishEffects: ClipUrls = Object.freeze({});
const preserved = new Set(["dog", "piano", "guitar"]);

// Both the question and its picture-replay use this resolver. No effect from
// another language (or another exercise stage) may pick a Swedish override.
export function resolveObjectEffect(
  language: ContentLanguage,
  id: string,
  originals: ClipUrls,
  waves: ClipUrls,
  isListenExercise = true,
  approved: ClipUrls = approvedSwedishEffects,
): string | undefined {
  if (language === "sv" && isListenExercise && !preserved.has(id) &&
      Object.prototype.hasOwnProperty.call(approved, id) && approved[id]) {
    return approved[id];
  }
  return originals[`/src/assets/bornholmslek/ljud/${id}.mp3`]
    ?? waves[`/src/assets/bornholmslek/ljud/${id}.wav`];
}
