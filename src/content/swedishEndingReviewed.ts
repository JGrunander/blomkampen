import first from "./soundPlay/sv-ending-101-150-20261122-draft.json";
import second from "./soundPlay/sv-ending-151-200-20261122-draft.json";
import { swedishFinalSound } from "./swedishFinalSounds";
import { soundPlayPictures, soundPictureContrastKey, type SoundPlayRound } from "./swedishSoundPlayWords";

// Explicit editorial selection from #118. Source proposals remain unchanged.
// Do not auto-approve new source rows or rows with unresolved voice/phonetic review.
export const reviewedSwedishEndingIds = [
  "sv-ending-20261122-101",
  "sv-ending-20261122-102",
  "sv-ending-20261122-103",
  "sv-ending-20261122-104",
  "sv-ending-20261122-105",
  "sv-ending-20261122-106",
  "sv-ending-20261122-107",
  "sv-ending-20261122-108",
  "sv-ending-20261122-109",
  "sv-ending-20261122-110",
  "sv-ending-20261122-111",
  "sv-ending-20261122-112",
  "sv-ending-20261122-113",
  "sv-ending-20261122-114",
  "sv-ending-20261122-115",
  "sv-ending-20261122-116",
  "sv-ending-20261122-117",
  "sv-ending-20261122-118",
  "sv-ending-20261122-119",
  "sv-ending-20261122-120",
  "sv-ending-20261122-121",
  "sv-ending-20261122-122",
  "sv-ending-20261122-123",
  "sv-ending-20261122-124",
  "sv-ending-20261122-125",
  "sv-ending-20261122-126",
  "sv-ending-20261122-127",
  "sv-ending-20261122-128",
  "sv-ending-20261122-129",
  "sv-ending-20261122-130",
  "sv-ending-20261122-131",
  "sv-ending-20261122-132",
  "sv-ending-20261122-139",
  "sv-ending-20261122-140",
  "sv-ending-20261122-141",
  "sv-ending-20261122-142",
  "sv-ending-20261122-143",
  "sv-ending-20261122-144",
  "sv-ending-20261122-145",
  "sv-ending-20261122-146",
  "sv-ending-20261122-147",
  "sv-ending-20261122-148",
  "sv-ending-20261122-151",
  "sv-ending-20261122-152",
  "sv-ending-20261122-153",
  "sv-ending-20261122-155",
  "sv-ending-20261122-156",
  "sv-ending-20261122-158",
  "sv-ending-20261122-160",
  "sv-ending-20261122-161",
  "sv-ending-20261122-162",
  "sv-ending-20261122-163",
  "sv-ending-20261122-165",
  "sv-ending-20261122-166",
  "sv-ending-20261122-168",
  "sv-ending-20261122-170",
  "sv-ending-20261122-171",
  "sv-ending-20261122-172",
  "sv-ending-20261122-173",
  "sv-ending-20261122-174",
  "sv-ending-20261122-175",
  "sv-ending-20261122-178",
  "sv-ending-20261122-180",
  "sv-ending-20261122-181",
  "sv-ending-20261122-182",
  "sv-ending-20261122-183",
  "sv-ending-20261122-184",
  "sv-ending-20261122-185",
  "sv-ending-20261122-186",
  "sv-ending-20261122-188",
  "sv-ending-20261122-190",
  "sv-ending-20261122-191",
  "sv-ending-20261122-192",
  "sv-ending-20261122-193",
  "sv-ending-20261122-194",
  "sv-ending-20261122-195",
  "sv-ending-20261122-196",
  "sv-ending-20261122-198",
  "sv-ending-20261122-200"
] as const;
const selected = new Set<string>(reviewedSwedishEndingIds);

export function reviewedSwedishEndingRounds(): SoundPlayRound[] {
  const sources = [...first.entries, ...second.entries];
  const seen = new Set<string>();
  const result: SoundPlayRound[] = [];
  for (const row of sources) {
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
