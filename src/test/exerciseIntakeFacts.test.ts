import { writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { englishPictureContrastKey } from "@/content/englishPictureContrast";
import { englishPictures } from "@/content/englishSoundPlay";
import { playableSoundRounds } from "@/content/playableSoundRounds";
import { addedPictureWords } from "@/content/soundPlayWordPictureIds";
import { soundPictureContrastKey, soundPlayPictures, soundPlayWords } from "@/content/swedishSoundPlayWords";

// Facts for scripts/exercise-intake.cjs: which words have pictures, and which tasks the
// game already has. In ordinary test runs it only checks that the facts can be read.
const cue = /^(?:Vad rimmar på|Vilket ord börjar med samma ljud som|Vilket ord slutar med samma ljud som|What rhymes with|Which word starts with the same sound as|Which word ends with the same sound as) (.+)\?$/;
const pair = /^(?:Vilket ord får du av (.+) och (.+)\?|What word do you get when you put (.+) and (.+) together\?)$/;
const known = (language: "sv" | "en") => [...new Set((["rhyme", "onset", "ending", "oddOnset", "removePart", "compounds"] as const).flatMap(mode =>
  playableSoundRounds(language, mode).flatMap(([question, answer, options, meta]) => {
    const words = question.match(pair);
    const about = mode === "oddOnset" ? [...options].sort().join("+") : mode === "removePart" ? `${meta?.compoundWord}-${meta?.removedPart}`
      : words ? `${words[1] ?? words[3]}+${words[2] ?? words[4]}` : meta?.spokenSegments ? meta.spokenSegments.join("+") : question.match(cue)?.[1];
    return about ? [[meta?.spokenSegments ? "syllableBlends" : mode, about, answer].join("|").toLocaleLowerCase("sv")] : [];
  })))];

it("gives the exercise intake its facts", () => {
  const facts = {
    sv: { pictures: Object.fromEntries([...Object.keys(soundPlayPictures), ...Object.keys(addedPictureWords.sv)].map(word => [word, soundPictureContrastKey(word)])),
      syllables: Object.fromEntries(soundPlayWords.flatMap(([word, , parts]) => parts ? [[word, parts]] : [])), known: known("sv") },
    en: { pictures: Object.fromEntries([...Object.keys(englishPictures), ...Object.keys(addedPictureWords.en)].map(word => [word, englishPictureContrastKey(word)])), syllables: {}, known: known("en") },
  };
  expect(facts.sv.known.length).toBeGreaterThan(2000);
  expect(facts.en.known.length).toBeGreaterThan(500);
  if (process.env.EXERCISE_FACTS) writeFileSync(process.env.EXERCISE_FACTS, JSON.stringify(facts));
});
