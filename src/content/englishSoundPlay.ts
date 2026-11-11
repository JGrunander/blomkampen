import type { SoundPlayMode, SoundPlayRound } from "./swedishSoundPlayWords";

export const englishModes = [
  { value: "all", label: "All games" },
  { value: "rhyme", label: "Rhyming words" },
  { value: "onset", label: "First sounds" },
  { value: "blend", label: "Put words together" },
] as const;

export const englishPictures: Record<string, string> = {
  cat: "🐈", bee: "🐝", boat: "⛵", star: "⭐", bear: "🐻", frog: "🐸",
  moon: "🌙", fish: "🐟", sock: "🧦", pig: "🐖", dog: "🐕", leaf: "🍃",
  snowman: "⛄", sunflower: "🌻", butterfly: "🦋", rainbow: "🌈", football: "⚽", toothbrush: "🪥",
};

const prompts = {
  rhyme: [["hat", "cat"], ["tree", "bee"], ["goat", "boat"], ["car", "star"], ["chair", "bear"], ["log", "frog"]],
  onset: [["mouse", "moon"], ["feather", "fish"], ["sun", "sock"], ["pen", "pig"], ["duck", "dog"], ["lamp", "leaf"]],
  blend: [["snow and man", "snowman"], ["sun and flower", "sunflower"], ["butter and fly", "butterfly"], ["rain and bow", "rainbow"], ["foot and ball", "football"], ["tooth and brush", "toothbrush"]],
} as const;

export function englishRounds(mode: SoundPlayMode): SoundPlayRound[] {
  const rounds: SoundPlayRound[] = [];
  for (let index = 0; index < prompts.rhyme.length; index++) {
    for (const kind of ["rhyme", "onset", "blend"] as const) {
      if (mode !== "all" && mode !== kind) continue;
      const bank = prompts[kind];
      const [cue, answer] = bank[index];
      const options: string[] = [bank[(index + 1) % bank.length][1], bank[(index + 2) % bank.length][1]];
      options.splice((index + ["rhyme", "onset", "blend"].indexOf(kind)) % 3, 0, answer);
      const question = kind === "rhyme" ? `What rhymes with ${cue}?`
        : kind === "onset" ? `Which word starts with the same sound as ${cue}?`
        : `What word do you get when you put ${cue} together?`;
      rounds.push([question, answer, options]);
    }
  }
  return rounds;
}
