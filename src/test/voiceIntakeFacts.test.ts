import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { reviewedEnglishBeginnerBanks } from "@/content/beginnerEnglishReviewed";
import { reviewedSwedishBeginnerBanks } from "@/content/beginnerSwedishReviewed";
import { commonExpressions } from "@/content/commonExpressions";
import { englishChallengeSpokenPrompt } from "@/content/englishOralChallenges";
import { playableSoundRounds } from "@/content/playableSoundRounds";
import { shortSoundPrompt } from "@/content/soundPlayAdaptive";
import { questionForSoundRound } from "@/content/soundPlayQuestionCopy";
import { swedishChallengeSpokenPrompt } from "@/content/swedishOralChallenges";
import { publishedWords } from "@/content/runtime";
import { explanationTitle, spokenWordClassCard, wordClassCard, wordClassesWithCard } from "@/content/wordClassCards";
import { playTopics } from "@/content/playTopicCards";
import { getWordClassLabel } from "@/utils/wordClassHelper";
import { getHintInLanguage } from "@/utils/hintLanguageHelper";
import { transformHintData } from "@/utils/hintTransformer";
import { speechKey } from "@/utils/privateAudio";
import { spokenCategories, spokenClueParts } from "@/utils/spokenClue";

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
  // Vad är det som låter? plays an effect, but its question and the words on its pictures are read aloud.
  for (const round of playableSoundRounds(language, "listen")) { add(questionForSoundRound(language, round, "listen")); round[2].forEach(add); }
  // On the letter cards the sounds have their own order, because a voice reads a single letter as its name.
  for (const mode of ["letter", "readWord"] as const) for (const round of playableSoundRounds(language, mode)) {
    add(questionForSoundRound(language, round, mode));
    add(round[0]);
  }
  // The explanation cards of the word classes, part by part. A few examples are in the other language.
  for (const own of ["sv", "en"] as const) for (const wordClass of wordClassesWithCard(own))
    for (const part of spokenWordClassCard(getWordClassLabel(wordClass, own), wordClassCard(wordClass, own)!, own)) if (part.language === language) add(part.text);
  for (const topic of playTopics) for (const part of spokenWordClassCard(explanationTitle(topic, language), wordClassCard(topic, language)!, language)) add(part.text);
  // The answers to Vanliga tecken are read aloud when they are solved.
  if (language === "sv") for (const word of publishedWords("sv")) if (word.category === "Teckenspråk Vanliga") add(word.word.toLocaleLowerCase("sv"));
  // The answer in Blomkampen is read aloud when the round is over. Small letters, so that a short word is not spelled out.
  // Single letters and the hand alphabet keep the voice of the device (owner's decisions 29 December 2026 and 1 January 2027).
  for (const word of publishedWords(language)) if (!word.category.includes("Teckenspråk") && [...word.word].length > 1) add(word.word.toLocaleLowerCase(language));
  // Vanliga uttryck is recorded before its pictures are finished.
  commonExpressions.forEach(phrase => add(phrase[language]));
  // Blomkampen för nybörjare: the clue and the word. Small letters, so that a short word is not spelled out.
  const beginner = language === "sv" ? reviewedSwedishBeginnerBanks : reviewedEnglishBeginnerBanks;
  for (const level of ["easy", "medium", "hard"] as const) for (const row of beginner[level]) { add(row.word.toLocaleLowerCase(language)); spokenClueParts(row.clue, language, language).forEach(part => add(part.text)); }
  return [...texts.values()];
}

/** Every clue that Blomkampen shows for Swedish and English words, part by part, after the category names. */
export function clueTexts(): Record<"sv" | "en", string[]> {
  const texts = { sv: new Set(spokenCategories("sv")), en: new Set(spokenCategories("en")) };
  for (const clueLanguage of ["sv", "en"] as const) for (const wordLanguage of ["sv", "en"] as const) for (const word of publishedWords(wordLanguage)) {
    const clue = getHintInLanguage(word, wordLanguage, clueLanguage);
    if (!clue.translationAvailable) continue;
    for (const level of ["easy", "hard"] as const) {
      const shown = transformHintData(clue.hint, clue.category, word.word, level, clueLanguage, clue.vagueHint).hint;
      for (const part of spokenClueParts(shown, clueLanguage, wordLanguage)) texts[part.language as "sv" | "en"].add(part.text);
    }
  }
  // The clues of Blomkampen för nybörjare follow the same rule, so that numbers and quotation marks are read too.
  for (const language of ["sv", "en"] as const) for (const level of ["easy", "medium", "hard"] as const)
    for (const row of (language === "sv" ? reviewedSwedishBeginnerBanks : reviewedEnglishBeginnerBanks)[level]) spokenClueParts(row.clue, language, language).forEach(part => texts[language].add(part.text));
  return { sv: [...texts.sv], en: [...texts.en] };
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
  // Everything that is heard has to be here, otherwise it is never ordered (MONDAY and the question of the sounds were missed until 1 January 2027).
  for (const text of ["What is making that sound?", "Clapping", "Monday"]) expect(facts.en.map(speechKey)).toContain(speechKey(text));
  for (const text of ["Vad är det som låter?", "Handklappning", "Måndag"]) expect(facts.sv.map(speechKey)).toContain(speechKey(text));
  const clues = clueTexts();
  expect(clues.sv.length).toBeGreaterThan(3500);
  expect(clues.en.length).toBeGreaterThan(3500);
  expect([...clues.sv, ...clues.en].filter(text => /[_\n·—]/.test(text))).toEqual([]);
  if (process.env.VOICE_FACTS) writeFileSync(process.env.VOICE_FACTS, JSON.stringify({ ...facts, clues }));
});
