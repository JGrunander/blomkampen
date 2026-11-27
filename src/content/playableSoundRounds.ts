import {finnishMemoryWords,finnishTapRounds,finnishSentenceRounds,finnishQuantityRounds} from "./finnishListeningPath";
import {norwegianSentenceRounds,norwegianSyllableRounds} from "./norwegianListeningPath";
import {danishSentenceRounds,danishSyllableRounds} from "./danishListeningPath";
import {spanishSentenceRounds,spanishSyllableRounds} from "./spanishListeningPath";
import {spanishOddOnsetRounds,spanishRemovePartRounds} from "./spanishOralChallenges";
import {frenchSentenceRounds,frenchSyllableRounds} from "./frenchListeningPath";
import {frenchOddOnsetRounds,frenchRemovePartRounds} from "./frenchOralChallenges";
import {germanSentenceRounds,germanSyllableRounds} from "./germanListeningPath";
import {germanOddOnsetRounds,germanRemovePartRounds} from "./germanOralChallenges";
import {serbianSentenceRounds,serbianSyllableRounds} from "./serbianListeningPath";
import {serbianOddOnsetRounds,serbianRemovePartRounds} from "./serbianOralChallenges";
import {chineseSentenceRounds,chineseSyllableRounds} from "./chineseListeningPath";
import {chineseOddOnsetRounds,chineseRemovePartRounds} from "./chineseOralChallenges";
import {japaneseMoraRounds} from "./japaneseListeningPath";
import {japaneseOddOnsetRounds,japaneseRemovePartRounds} from "./japaneseOralChallenges";
import {koreanSyllableRounds} from "./koreanListeningPath";
import {koreanSentenceRounds} from "./koreanSentenceListening";
import {koreanEndingRounds} from "./koreanFinalSounds";
import {koreanOddOnsetRounds,koreanRemovePartRounds} from "./koreanOralChallenges";
import {englishPictureContrastKey} from "./englishPictureContrast";
import {objectSoundRounds} from "./objectSoundPlay";
import {swedishOddOnsetRounds,swedishRemovePartRounds} from "./swedishOralChallenges";
import { approvedSoundPlayBankEntries } from "./approvedSoundPlayBanks";
import { soundPlayBankKey, soundPlayBankRounds } from "./soundPlayBankRegistry";
import { soundRoundStage } from "./soundRoundQueue";
import { shortSoundPrompt, swedishProgressiveBlendRounds } from "./soundPlayAdaptive";
import {englishOddOnsetRounds,englishRemovePartRounds} from "./englishOralChallenges";
import {finnishOddOnsetRounds,finnishRemovePartRounds} from "./finnishOralChallenges";
import {norwegianOddOnsetRounds,norwegianRemovePartRounds} from "./norwegianOralChallenges";
import {danishOddOnsetRounds,danishRemovePartRounds} from "./danishOralChallenges";
import {englishGuidedRounds, englishTapRounds} from "./englishListeningPath";
import type { ContentLanguage } from "./validation";
import { englishPictures, englishRounds, englishMemoryWords } from "./englishSoundPlay";
import { localRounds, localSoundPlay } from "./localSoundPlay";
import { soundPlayPictures, soundPictureContrastKey, soundPlayRoundMode, soundPlayRounds, soundPlayText, type SoundPlayRound } from "./swedishSoundPlayWords";
import contrastWords from "./soundPlay/variantWords.json";

import { guidedRounds, tapRounds, type PracticeMode } from "./swedishListeningPath";

const modes = ["rhyme", "onset", "blend", "first", "middle", "last"] as const;
type Mode = typeof modes[number];
const extraCount = 1000;

// Only the six core modes may reach buildMode. Challenge modes are handled
// explicitly for sv/en; unsupported locales fall through to their existing
// full practice bank without passing invalid modes to the phonology builder.
function isCoreSoundMode(mode: PracticeMode): mode is Mode {
  return modes.some(kind => kind === mode);
}

// Swapping the three buttons is still the same exercise.
function roundKey([question, answer, options]: SoundPlayRound) {
  return JSON.stringify([question, answer, [...options].sort()]);
}

function withAnswer(others: string[], answer: string, index: number) {
  const options = [...others];
  options.splice(index % 3, 0, answer);
  return options;
}

function soundVariants(base: SoundPlayRound[], language: ContentLanguage, mode: "rhyme" | "onset" | "blend", pictures: Record<string, string>) {
  const contrast = contrastWords[language];
  const rule = mode === "blend" ? undefined : contrast[mode];
  const pool = rule?.alternatives ?? [...new Set([...contrast.rhyme.alternatives, ...contrast.onset.alternatives])];
  const approvedQuestions = new Set(base.filter(([, answer]) => rule?.answers.includes(answer)).map(([question]) => question));
  const seeds = base.filter(([question]) => !rule || approvedQuestions.has(question));
  const seen = new Set(base.map(roundKey));
  const added: SoundPlayRound[] = [];
  // Vary both the prompt and the two competing pictures. The sound pools are
  // language-specific, checked against every allowed answer sound in that pool.
  for (let gap = 1; gap < pool.length; gap++) {
    for (let step = 0; step < pool.length; step++) {
      for (const [i, [question, answer]] of seeds.entries()) {
        const left = (step + i * 7) % pool.length;
        const others = [pool[left], pool[(left + gap) % pool.length]];
        const images = [answer, ...others].map(word => pictures[word]?.replace(/\uFE0F/g, ""));
        if (images.some(image => !image) || new Set(images).size !== 3) continue;
        const round: SoundPlayRound = [question, answer, withAnswer(others, answer, added.length)];
        const key = roundKey(round);
        if (seen.has(key)) continue;
        seen.add(key);
        added.push(round);
        if (added.length === extraCount) return added;
      }
    }
  }
  throw new Error(`Insufficient distinct sound variants for ${language}/${mode}`);
}

function orderVariants(base: SoundPlayRound[], language: ContentLanguage, position: number, pictures: Record<string, string>) {
  const prompt = base[0][0].match(/^.*?[?？]/u)?.[0];
  if (!prompt) throw new Error(`Missing listening instruction for ${language}`);
  const words = language === "en" ? englishMemoryWords : language === "fi" ? finnishMemoryWords : Object.keys(pictures);
  const seen = new Set(base.map(([question]) => question));
  const added: SoundPlayRound[] = [];
  for (let i = 0; added.length < extraCount; i++) {
    const target = i * 137 % words.length;
    const answer = words[target];
    const offset = Math.floor(i / words.length);
    const others = [words[(target + 73 + offset) % words.length], words[(target + 389 + offset) % words.length]];
    const images = [answer, ...others].map(word => language === "sv" ? soundPictureContrastKey(word) : language === "en" ? englishPictureContrastKey(word) : pictures[word].replace(/\uFE0F/g, ""));
    if (new Set(images).size !== 3) continue;
    const sequence = [...others];
    sequence.splice(position, 0, answer);
    const text = prompt + " " + sequence.join(" … ");
    const question = language === "sv" ? soundPlayText(text) : text;
    if (seen.has(question)) continue;
    seen.add(question);
    added.push([question, answer, withAnswer(others.reverse(), answer, Math.floor(i / 2)), {sequence, position: position as 0 | 1 | 2, stage:"memory"}]);
  }
  return added;
}

function buildMode(language: ContentLanguage, mode: Mode, pictures: Record<string, string>) {
  const base = language === "sv" ? soundPlayRounds.filter(round => soundPlayRoundMode(round[0]) === mode)
    : language === "en" ? englishRounds(mode) : localRounds(language, mode);
  const added = mode === "rhyme" || mode === "onset" || mode === "blend"
    ? soundVariants(base, language, mode, pictures)
    : orderVariants(base, language, ["first", "middle", "last"].indexOf(mode), pictures);
  const rounds: SoundPlayRound[] = [];
  for (let i = 0; i < Math.max(base.length, added.length); i++) {
    if (i < base.length) rounds.push(base[i]);
    if (i < added.length) rounds.push(added[i]);
  }
  if (language !== "sv" && language !== "en") return rounds.map<SoundPlayRound>(round=>[round[0],round[1],round[2],{...round[3],stage:mode==="blend"?"compounds":["first","middle","last"].includes(mode)?"memory":mode}]);
  return rounds;
}

type LocalRoundBank = {
  oddOnset: SoundPlayRound[];
  removePart: SoundPlayRound[];
  sentence?: () => SoundPlayRound[];
  syllables: () => SoundPlayRound[];
  quantity?: () => SoundPlayRound[];
  ending?: () => SoundPlayRound[];
  directCompounds?: boolean;
};

// Existing local banks retain their authored units (including Japanese mora)
// and keep positional memory separate from mixed and step-by-step practice.
const localRoundBanks: Record<Exclude<ContentLanguage, "sv" | "en">, LocalRoundBank> = {
  fi: { oddOnset: finnishOddOnsetRounds, removePart: finnishRemovePartRounds,
    sentence: finnishSentenceRounds, syllables: finnishTapRounds, quantity: finnishQuantityRounds, directCompounds: true },
  nb: { oddOnset: norwegianOddOnsetRounds, removePart: norwegianRemovePartRounds,
    sentence: norwegianSentenceRounds, syllables: norwegianSyllableRounds },
  da: { oddOnset: danishOddOnsetRounds, removePart: danishRemovePartRounds,
    sentence: danishSentenceRounds, syllables: danishSyllableRounds },
  es: { oddOnset: spanishOddOnsetRounds, removePart: spanishRemovePartRounds,
    sentence: spanishSentenceRounds, syllables: spanishSyllableRounds },
  fr: { oddOnset: frenchOddOnsetRounds, removePart: frenchRemovePartRounds,
    sentence: frenchSentenceRounds, syllables: frenchSyllableRounds },
  de: { oddOnset: germanOddOnsetRounds, removePart: germanRemovePartRounds,
    sentence: germanSentenceRounds, syllables: germanSyllableRounds },
  sr: { oddOnset: serbianOddOnsetRounds, removePart: serbianRemovePartRounds,
    sentence: serbianSentenceRounds, syllables: serbianSyllableRounds },
  "zh-Hans": { oddOnset: chineseOddOnsetRounds, removePart: chineseRemovePartRounds,
    sentence: chineseSentenceRounds, syllables: chineseSyllableRounds },
  ja: { oddOnset: japaneseOddOnsetRounds, removePart: japaneseRemovePartRounds,
    syllables: japaneseMoraRounds },
  ko: { oddOnset: koreanOddOnsetRounds, removePart: koreanRemovePartRounds,
    sentence: koreanSentenceRounds, syllables: koreanSyllableRounds, ending: koreanEndingRounds },
};

function existingSoundPlayRounds(language: ContentLanguage, mode: PracticeMode): SoundPlayRound[] {
  const localBank = language === "sv" || language === "en" ? undefined : localRoundBanks[language];
  if (language === "sv" && mode === "compounds") return [...guidedRounds("compounds"), ...swedishProgressiveBlendRounds()];
  if (mode === "oddOnset") return localBank?.oddOnset ?? (language === "sv" ? swedishOddOnsetRounds : englishOddOnsetRounds);
  if (mode === "removePart") return localBank?.removePart ?? (language === "sv" ? swedishRemovePartRounds : englishRemovePartRounds);
  if (mode === "listen") return objectSoundRounds(language);
  if (mode === "quantity") return localBank?.quantity?.() ?? existingSoundPlayRounds(language, "all");
  const pictures = language === "sv" ? soundPlayPictures : language === "en" ? englishPictures : localSoundPlay(language)!.pictures;
  if (localBank) {
    if (mode === "sentence" && localBank.sentence) return localBank.sentence();
    if (mode === "syllables") return localBank.syllables();
    if (mode === "ending" && localBank.ending) return localBank.ending();
    if (mode === "compounds" && localBank.directCompounds) return buildMode(language, "blend", pictures);
    if (mode === "memory") return (["first", "middle", "last"] as const).flatMap(kind => buildMode(language, kind, pictures));
    if (mode === "all" || mode === "course") return [
      objectSoundRounds(language), buildMode(language, "rhyme", pictures),
      localBank.sentence?.() ?? [], localBank.syllables(), localBank.quantity?.() ?? [],
      buildMode(language, "blend", pictures), localBank.removePart,
      buildMode(language, "onset", pictures), localBank.oddOnset, localBank.ending?.() ?? [],
    ].flat();
  }
  if (language === "en") {
    if (mode === "sentence" || mode === "syllables") return englishTapRounds(mode);
    if (mode === "compounds" || mode === "ending") return englishGuidedRounds(mode);
    if (mode === "memory") return (["first", "middle", "last"] as const).flatMap(kind => buildMode(language, kind, pictures));
    if (mode === "all" || mode === "course") {
      // Positional listening memory is a separate game. Phoneme synthesis needs English recordings.
      const banks = [objectSoundRounds(language), buildMode(language, "rhyme", pictures),
        englishTapRounds("sentence"), englishTapRounds("syllables"), englishGuidedRounds("compounds"),
        englishRemovePartRounds, buildMode(language, "onset", pictures), englishOddOnsetRounds,
        englishGuidedRounds("ending")];
      return banks.flat();
    }
  }
  if (language === "sv" && mode === "memory") {
    const banks = (["first", "middle", "last"] as const).map(kind => buildMode(language, kind, pictures));
    return banks[1].flatMap((_, index) => banks.flatMap(bank => bank[index] ? [bank[index]] : []));
  }
  if (mode === "sentence" || mode === "syllables") {
    if (language === "sv") return tapRounds(mode);
    mode = "all";
  }
  if (mode === "phonemes" || mode === "compounds" || mode === "ending") {
    if (language === "sv") return guidedRounds(mode);
    mode = "all";
  }
  if (mode === "memory") mode = "all";
  if (language === "sv" && (mode === "all" || mode === "course")) {
    const banks = [objectSoundRounds(language), buildMode(language, "rhyme", pictures),
      tapRounds("sentence"), tapRounds("syllables"), [...guidedRounds("compounds"),...swedishProgressiveBlendRounds()],
      swedishRemovePartRounds, buildMode(language, "onset", pictures), swedishOddOnsetRounds,
      guidedRounds("ending"), guidedRounds("phonemes")];
    const block = mode === "course" ? 3 : 1;
    const rounds: SoundPlayRound[] = [];
    for (let start = 0; start < Math.max(...banks.map(bank => bank.length)); start += block) {
      for (const bank of banks) {
        for (let offset = 0; offset < block; offset++) rounds.push(bank[(start + offset) % bank.length]);
      }
    }
    return rounds;
  }
  if (mode === "course") mode = "all";
  // Other supported modes have returned above or were normalized to "all".
  // Never pass oddOnset/removePart to buildMode (which only accepts Mode).
  if (isCoreSoundMode(mode)) return buildMode(language, mode, pictures);
  const banks = [objectSoundRounds(language), ...modes.map(kind => buildMode(language, kind, pictures))];
  const rounds: SoundPlayRound[] = [];
  for (let i = 0; i < Math.max(...banks.map(bank => bank.length)); i++) {
    for (const bank of banks) if (i < bank.length) rounds.push(bank[i]);
  }
  return rounds;
}



export function playableSoundRounds(language: ContentLanguage, mode: PracticeMode, categoryId?: string): SoundPlayRound[] {
  if (categoryId !== undefined) {
    return approvedSoundPlayBankEntries.filter(entry =>
      entry.language === language && entry.mode === mode && entry.category?.id === categoryId
    ).map(entry => entry.round);
  }
  const existing = existingSoundPlayRounds(language, mode);
  const approved = soundPlayBankRounds(approvedSoundPlayBankEntries, language, mode);
  if (approved.length === 0) return existing;

  const existingKeys = new Set(existing.map(round =>
    soundPlayBankKey(round, shortSoundPrompt(round, language), soundRoundStage(round))));
  const existingIds = new Set(existing.map(round => round[3]?.oralTaskId));
  return [...existing, ...approved.filter(round =>
    !existingIds.has(round[3]?.oralTaskId) && !existingKeys.has(soundPlayBankKey(round)))];
}
