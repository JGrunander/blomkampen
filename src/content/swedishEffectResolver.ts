import type { ContentLanguage } from "./validation";

type ClipUrls = Readonly<Partial<Record<string, string>>>;

// Private build injection. No provider MP3 bytes are committed to this source repo.
declare const __BLOMKAMPEN_APPROVED_SV_EFFECTS__: ClipUrls;
const approvedEffects: ClipUrls = Object.freeze(
  typeof __BLOMKAMPEN_APPROVED_SV_EFFECTS__ === "undefined"
    ? {} : __BLOMKAMPEN_APPROVED_SV_EFFECTS__,
);
const eligible = new Set(["dog","cat","siren","cow","horse","sheep","duck","bird","bee","engine","phone","clock","drum","flute","waves","keys","clap"]);

// Stable concept IDs are shared across languages. Only the environmental listen
// stage may use these replacements; spoken words and unrelated clips are excluded.
// Piano and guitar remain their original approved recordings.
export function resolveObjectEffect(
  _language: ContentLanguage,
  id: string,
  originals: ClipUrls,
  waves: ClipUrls,
  isListenExercise = false,
  approved: ClipUrls = approvedEffects,
): string | undefined {
  if (isListenExercise && eligible.has(id) &&
      Object.prototype.hasOwnProperty.call(approved, id) && approved[id]) {
    return approved[id];
  }
  return originals[`/src/assets/bornholmslek/ljud/${id}.mp3`]
    ?? waves[`/src/assets/bornholmslek/ljud/${id}.wav`];
}
