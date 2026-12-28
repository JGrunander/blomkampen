import { afterEach, beforeEach, expect, it } from "vitest";
import { pictureWord } from "@/content/britishSoundWords";
import { inNewStyle, shownRounds } from "@/content/pictureStyle";
import { playableSoundRounds } from "@/content/playableSoundRounds";
import { soundRoundStage } from "@/content/soundRoundQueue";
import { soundPlayIllustration } from "@/content/soundPlayPictureBank";
import { soundPlayWordPictureIds } from "@/content/soundPlayWordPictureIds";

const KEY = "blomkampen.qa.wholeBank";
beforeEach(() => localStorage.removeItem(KEY));
afterEach(() => localStorage.setItem(KEY, "1"));

for (const language of ["sv", "en"] as const) {
  it(`${language}: players only see pictures in the decided style, and no exercise is empty`, () => {
    for (const mode of ["rhyme", "compounds", "removePart", "onset", "oddOnset", "ending", "phonemes", "memory", "letter", "readWord", "course", "all"] as const) {
      const shown = shownRounds(language, playableSoundRounds(language, mode));
      expect(shown.length, mode).toBeGreaterThan(8);
      for (const [question, answer, options, meta] of shown) {
        if (meta?.taps || soundRoundStage([question, answer, options, meta]) === "listen") continue;
        expect(options).toContain(answer);
        for (const word of meta?.stage === "letter" ? [question] : options) {
          const id = soundPlayWordPictureIds[language][pictureWord(language, word)];
          expect(id && soundPlayIllustration(id), `${mode}: ${word}`).toBeTruthy();
        }
      }
    }
  });

  it(`${language}: Lyssningsminne has plenty of exercises with three different pictures`, () => {
    const shown = shownRounds(language, playableSoundRounds(language, "memory"));
    expect(shown.length).toBeGreaterThanOrEqual(150);
    expect(new Set(shown.map(round => round[0])).size).toBe(shown.length);
    for (const [, answer, options, meta] of shown) {
      expect(new Set(options.map(word => soundPlayWordPictureIds[language][pictureWord(language, word)])).size).toBe(3);
      if (meta?.sequence) expect(meta.sequence[meta.position!]).toBe(answer);
    }
  });
}

it("keeps every exercise for counting, for other languages and for our own checks", () => {
  const counting = playableSoundRounds("sv", "syllables");
  expect(shownRounds("sv", counting)).toHaveLength(counting.length);
  const finnish = playableSoundRounds("fi", "rhyme");
  expect(shownRounds("fi", finnish)).toHaveLength(finnish.length);
  const rhymes = playableSoundRounds("sv", "rhyme");
  expect(rhymes.some(round => !inNewStyle("sv", round))).toBe(true);
  localStorage.setItem(KEY, "1");
  expect(shownRounds("sv", rhymes)).toHaveLength(rhymes.length);
});
