import {objectSound, objectSoundRounds} from "../content/objectSoundPlay";
import { describe, expect, it } from "vitest";
import { languageOptions } from "../content/languages";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { localRounds, localSoundPlay } from "../content/localSoundPlay";
import { englishPictures, englishRounds } from "../content/englishSoundPlay";
import { soundPlayPictures, soundPlayRounds, soundPlayRoundMode, type SoundPlayRound } from "../content/swedishSoundPlayWords";

function key([question, answer, options]: SoundPlayRound) {
  return JSON.stringify([question, answer, [...options].sort()]);
}
describe("the playable sound game", () => {
  for (const { code } of languageOptions) {
    it(`preserves every base round and adds 1000 distinct variants per category in ${code}`, () => {
      const pictures = localSoundPlay(code)?.pictures ?? (code === "en" ? englishPictures : soundPlayPictures);
      const combined: string[] = [];
      for (const mode of ["rhyme", "onset", "blend", "first", "middle", "last"] as const) {
        const base = code === "sv" ? soundPlayRounds.filter(round => soundPlayRoundMode(round[0]) === mode)
          : code === "en" ? englishRounds(mode) : localRounds(code, mode);
        const rounds = playableSoundRounds(code, mode);
        const keys = rounds.map(key);
        const distinct = new Set(keys);
        const previous = new Set(base.map(key));
        expect(rounds.length - base.length).toBe(1000);
        expect(distinct.size - previous.size).toBe(1000);
        expect([...previous].every(k => distinct.has(k))).toBe(true);
        expect(rounds.every(([, answer, options]) =>
          options.length === 3 && new Set(options).size === 3 && options.includes(answer)
          && options.every(word => Boolean(pictures[word])))).toBe(true);
        combined.push(...keys);
      }
      if (code === "sv") {
        const path = playableSoundRounds(code, "all");
        const stages = ["listen", "rhyme", "sentence", "syllables", "compounds", "onset", "ending", "phonemes"] as const;
        for (const [index, stage] of stages.entries()) {
          const bank = playableSoundRounds(code, stage);
          const course = playableSoundRounds(code, "course");
          expect(course.slice(index * 3, index * 3 + 3)).toEqual(bank.slice(0, 3));
          if (stage === "sentence" || stage === "syllables") {
            expect(bank.every(([, answer, choices, activity]) => activity?.taps === Number(answer) && choices.length === 0)).toBe(true);
          } else {
            expect(new Set(bank.map(key)).size).toBeGreaterThanOrEqual(stage === "listen" ? 10 : 1000);
            expect(bank.every(([, answer, choices]) => choices.includes(answer) && choices.every(word => pictures[word] || (stage === "listen" && objectSound(code, word))))).toBe(true);
          }
          expect(path.filter((_, i) => i % stages.length === index)).toEqual(Array.from({length: path.length / stages.length}, (_, i) => bank[i % bank.length]));
        }
        expect(playableSoundRounds(code, "memory").map(key).sort()).toEqual((["first", "middle", "last"] as const).flatMap(stage => playableSoundRounds(code, stage).map(key)).sort());
        return;
      }
      if (code === "en") {
        const path = (["listen","rhyme","sentence","syllables","compounds","onset","ending"] as const).flatMap(stage => playableSoundRounds(code, stage));
        expect(playableSoundRounds(code, "all").map(key)).toEqual(path.map(key));
        return;
      }
      if(code === "nb" || code === "da") {
        const main=(["listen","rhyme","sentence","syllables","blend","onset"] as const).flatMap(stage=>playableSoundRounds(code,stage));
        expect(playableSoundRounds(code,"all").map(key)).toEqual(main.map(key));
        expect(playableSoundRounds(code,"memory").map(key)).toEqual((["first","middle","last"] as const).flatMap(stage=>playableSoundRounds(code,stage)).map(key));
        return;
      }
      if(code === "fi") {
        const path=(["listen","rhyme","sentence","syllables","quantity","blend","onset"]as const).flatMap(stage=>playableSoundRounds(code,stage));
        expect(playableSoundRounds(code,"all").map(key)).toEqual(path.map(key));
        expect(playableSoundRounds(code,"memory").map(key)).toEqual((["first","middle","last"]as const).flatMap(stage=>playableSoundRounds(code,stage)).map(key));
        return;
      }
      expect(playableSoundRounds(code, "all").map(key).sort()).toEqual([...combined, ...objectSoundRounds(code).map(key)].sort());
    });
  }
});

