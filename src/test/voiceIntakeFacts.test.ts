import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { englishChallengeSpokenPrompt } from "@/content/englishOralChallenges";
import { playableSoundRounds } from "@/content/playableSoundRounds";
import { shortSoundPrompt } from "@/content/soundPlayAdaptive";
import { questionForSoundRound } from "@/content/soundPlayQuestionCopy";
import { swedishChallengeSpokenPrompt } from "@/content/swedishOralChallenges";
import { speechKey } from "@/utils/privateAudio";

// Facts for scripts/voice-intake.cjs: every text that Språklekar reads aloud, in the order
// it should be recorded. In ordinary test runs it only checks that the facts can be read.
const modes = ["rhyme", "compounds", "removePart", "onset", "oddOnset", "ending", "sentence", "syllables", "phonemes", "memory", "first", "middle", "last"] as const;

/** The same choice as in SwedishSoundPlay: the counting text as it is, otherwise the short cue. */
export function spokenTexts(language: "sv" | "en"): string[] {
  const texts = new Map<string, string>();
  const add = (text: string) => text.split("…").map(part => part.trim()).filter(Boolean).forEach(part => {
    if (!texts.has(speechKey(part))) texts.set(speechKey(part), part);
  });
  for (const mode of modes) for (const round of playableSoundRounds(language, mode)) {
    const [question, , options, meta] = round;
    if (meta?.clip) continue;
    add(questionForSoundRound(language, round, mode));
    const counted = language === "sv" && meta?.oralTaskId && meta.taps && (meta.stage === "sentence" || meta.stage === "syllables");
    add(counted ? question : meta?.spokenSegments?.join(" … ") ?? shortSoundPrompt(round, language)
      ?? (language === "sv" ? swedishChallengeSpokenPrompt : englishChallengeSpokenPrompt)(round) ?? question);
    options.forEach(add);
  }
  return [...texts.values()];
}

it("gives the voice intake every spoken text", () => {
  const facts = { sv: spokenTexts("sv"), en: spokenTexts("en") };
  expect(facts.sv.length).toBeGreaterThan(2000);
  expect(facts.en.length).toBeGreaterThan(1500);
  const recorded = existsSync("content/audio/private-audio.json")
    ? new Set((JSON.parse(readFileSync("content/audio/private-audio.json", "utf8")).sources as { files: { text?: string; language?: string }[] }[])
      .flatMap(source => source.files).filter(file => file.text).map(file => file.language + ":" + speechKey(file.text!))) : new Set();
  // Most of the game already has its voice. A big drop means that the texts are read wrongly here.
  expect(facts.en.filter(text => recorded.has("en:" + speechKey(text))).length / facts.en.length).toBeGreaterThan(0.6);
  if (process.env.VOICE_FACTS) writeFileSync(process.env.VOICE_FACTS, JSON.stringify(facts));
});
