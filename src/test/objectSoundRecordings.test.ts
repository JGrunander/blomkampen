import { beforeAll, describe, expect, it, vi } from "vitest";
import { existsSync } from "node:fs";
import additions from "../content/objectSoundAdditions.json";
import privateAudio from "../../content/audio/private-audio.json";
import type { ContentLanguage } from "../content/validation";

const effects = new Set(privateAudio.sources.flatMap(source => source.files as { effect?: string }[]).flatMap(file => file.effect ?? []));
vi.mock("@/utils/privateAudio", async importOriginal => ({
  ...await importOriginal<typeof import("../utils/privateAudio")>(),
  recordedEffect: (id: string) => effects.has(id) ? `/ljud/${id}.mp3` : undefined,
}));
let play: typeof import("../content/objectSoundPlay");
beforeAll(async () => { play = await import("../content/objectSoundPlay"); });

// Sounds a child could mistake for each other never share a question.
const alike = [
  ["bird", "duck", "goose", "hen", "rooster", "pigeon", "owl", "crow", "cuckoo", "seagull"], ["sheep", "goat", "cow"],
  ["engine", "bus", "train", "airplane", "helicopter", "siren"], ["waves", "shower", "toilet", "water-drops", "drinking", "rain", "washing-hands", "kettle", "coffee-maker", "pouring-milk"],
  ["violin", "guitar", "piano", "accordion", "trumpet", "xylophone", "harmonica", "ukulele", "saxophone"], ["bicycle-bell", "doorbell", "phone", "clock", "church-bell"], ["wolf", "dog"], ["car-horn", "car-pass", "truck", "siren"], ["baby-crying", "cat"], ["vacuum", "hairdryer", "tractor", "wind"], ["pencil-writing", "chalkboard", "toothbrush", "book-pages"],
];

// Ordered in docs/BILDLISTA.md; the game shows a symbol until the picture is in the bank.
const symbolUntilPicture = ["saxophone", "sneeze", "snoring", "baby-crying", "church-bell"];

describe("sounds from the private archive", () => {
  for (const language of ["sv", "en"] as ContentLanguage[]) it(`${language}: every recording has a name, a picture and distinct answers`, () => {
    const names = play.objectSoundRounds(language).map(round => round[1]);
    expect(names).toHaveLength(81 + additions.length);
    expect(new Set(names).size).toBe(81 + additions.length);
    const clips = new Set(play.objectSoundRounds(language).map(round => round[3]?.clip));
    for (const effect of effects) {
      expect(clips.has(effect), effect).toBe(true);
      if (!symbolUntilPicture.includes(effect)) expect(existsSync(`src/assets/bornholmslek/bildbank/spraklekar-${effect}.webp`), effect).toBe(true);
    }
    for (const hard of ["fridge", "kettle", "cutlery", "pencil-writing"]) expect(clips.has(hard as never), hard).toBe(false);
    let seed = 41;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (const rounds of [play.objectSoundRounds(language), ...Array.from({ length: 40 }, () => play.objectSoundRounds(language, random))]) {
      for (const [, answer, choices] of rounds) {
        expect(new Set(choices).size).toBe(3);
        expect(choices).toContain(answer);
        const ids = choices.map(word => play.objectSound(language, word)!.clip as string);
        for (const group of alike) expect(ids.filter(id => group.includes(id)).length, ids.join()).toBeLessThanOrEqual(1);
      }
    }
  });
  it("other languages keep their nineteen named sounds", () => {
    for (const language of ["da", "fi", "ko"] as ContentLanguage[]) expect(play.objectSoundRounds(language)).toHaveLength(19);
  });
});
