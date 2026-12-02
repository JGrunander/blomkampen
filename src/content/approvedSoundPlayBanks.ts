import { readApprovedSoundPlayBanks } from "./soundPlayBankRegistry";

const banks = import.meta.glob<unknown>("./soundPlay/approved-banks/*.json", {
  eager: true,
  import: "default",
});
// Use the same paths as the player without importing another copy of the audio.
const clips = import.meta.glob("/src/assets/bornholmslek/ljud/*.{mp3,wav}");

export const approvedSoundPlayBankEntries = readApprovedSoundPlayBanks(banks, id => (
  `/src/assets/bornholmslek/ljud/${id}.mp3` in clips ||
  `/src/assets/bornholmslek/ljud/${id}.wav` in clips
));

export function approvedCategoriesFor(language: import("./validation").ContentLanguage) {
  const options = new Map<string, { id: string; label: string; mode: import("./swedishListeningPath").PracticeMode }>();
  for (const { language: locale, category, mode } of approvedSoundPlayBankEntries) {
    if (locale === language && category) options.set(category.id, { ...category, mode });
  }
  return [...options.values()];
}
