import { approvedSoundPlayBankEntries } from "./approvedSoundPlayBanks";
import { mergeApprovedCountRounds } from "./soundPlayBankRegistry";
import {reviewedSwedishMemoryRounds} from "./swedishMemoryReviewed";
import {reviewedSwedishRhymeRounds} from "./swedishRhymeReviewed";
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
import {letterRounds, readWordRounds} from "./letterAndReading";
import {swedishOddOnsetRounds,swedishRemovePartRounds} from "./swedishOralChallenges";
import {swedishProgressiveBlendRounds} from "./soundPlayAdaptive";
import {englishOddOnsetRounds,englishRemovePartRounds} from "./englishOralChallenges";
import {britishSoundRounds} from "./britishSoundWords";
import {addedEnglishRounds} from "./englishSoundPlayAdditions";
import {addedSwedishRounds} from "./swedishSoundPlayAdditions";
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
  if(language === "fi" || language === "nb" || language === "da" || language === "es" || language === "fr" || language === "de" || language === "sr" || language === "zh-Hans" || language === "ja" || language === "ko") return rounds.map<SoundPlayRound>(round=>[round[0],round[1],round[2],{...round[3],stage:mode==="blend"?"compounds":["first","middle","last"].includes(mode)?"memory":mode}]);
  // Keep the original variant generator and all legacy rounds unchanged.
  if(language==="sv"){
    if(mode==="rhyme")return [...rounds,...reviewedSwedishRhymeRounds()];
    if(mode==="first"||mode==="middle"||mode==="last")return [...rounds,...reviewedSwedishMemoryRounds(mode)];
  }
  return rounds;
}

function existingSoundPlayRounds(language: ContentLanguage, mode: PracticeMode): SoundPlayRound[] {
  if (language === "sv" && mode === "compounds") return [...guidedRounds("compounds"),...swedishProgressiveBlendRounds()];
  // Letters on the cards: chosen on their own, never part of the mixed listening practice.
  if (mode === "letter") return language === "sv" || language === "en" ? letterRounds(language) : [];
  if (mode === "readWord") return language === "sv" || language === "en" ? readWordRounds(language) : [];
  if (language === "sv" && mode === "oddOnset") return swedishOddOnsetRounds;
  if (language === "sv" && mode === "removePart") return swedishRemovePartRounds;
  if (language === "en" && mode === "oddOnset") return englishOddOnsetRounds;
  if (language === "en" && mode === "removePart") return englishRemovePartRounds;
  if (language === "fi" && mode === "oddOnset") return finnishOddOnsetRounds;
  if (language === "fi" && mode === "removePart") return finnishRemovePartRounds;
  if (language === "nb" && mode === "oddOnset") return norwegianOddOnsetRounds;
  if (language === "nb" && mode === "removePart") return norwegianRemovePartRounds;
  if (language === "da" && mode === "oddOnset") return danishOddOnsetRounds;
  if (language === "da" && mode === "removePart") return danishRemovePartRounds;
  if (language === "es" && mode === "oddOnset") return spanishOddOnsetRounds;
  if (language === "es" && mode === "removePart") return spanishRemovePartRounds;
  if (language === "fr" && mode === "oddOnset") return frenchOddOnsetRounds;
  if (language === "fr" && mode === "removePart") return frenchRemovePartRounds;
  if (language === "de" && mode === "oddOnset") return germanOddOnsetRounds;
  if (language === "de" && mode === "removePart") return germanRemovePartRounds;
  if (language === "sr" && mode === "oddOnset") return serbianOddOnsetRounds;
  if (language === "sr" && mode === "removePart") return serbianRemovePartRounds;
  if (language === "zh-Hans" && mode === "oddOnset") return chineseOddOnsetRounds;
  if (language === "zh-Hans" && mode === "removePart") return chineseRemovePartRounds;
  if (language === "ja" && mode === "oddOnset") return japaneseOddOnsetRounds;
  if (language === "ja" && mode === "removePart") return japaneseRemovePartRounds;
  if (language === "ko" && mode === "oddOnset") return koreanOddOnsetRounds;
  if (language === "ko" && mode === "removePart") return koreanRemovePartRounds;
  if (mode === "listen") return objectSoundRounds(language);
  if (mode === "quantity") return language === "fi" ? finnishQuantityRounds() : playableSoundRounds(language,"all");
  const pictures = language === "sv" ? soundPlayPictures : language === "en" ? englishPictures : localSoundPlay(language)!.pictures;
  if(language === "fi") {
    if(mode === "syllables") return finnishTapRounds();
    if(mode === "sentence") return finnishSentenceRounds();
    if(mode === "compounds") return buildMode(language,"blend",pictures);
    if(mode === "memory") return (["first","middle","last"]as const).flatMap(kind=>buildMode(language,kind,pictures));
    if(mode === "all" || mode === "course") return [objectSoundRounds(language),buildMode(language,"rhyme",pictures),finnishSentenceRounds(),finnishTapRounds(),finnishQuantityRounds(),buildMode(language,"blend",pictures),finnishRemovePartRounds,buildMode(language,"onset",pictures),finnishOddOnsetRounds].flat();
  }
  if (language === "nb") {
    if (mode === "sentence") return norwegianSentenceRounds();
    if (mode === "syllables") return norwegianSyllableRounds();
    if (mode === "memory") return (["first","middle","last"] as const).flatMap(kind=>buildMode(language,kind,pictures));
    if (mode === "all" || mode === "course") return [
      objectSoundRounds(language),buildMode(language,"rhyme",pictures),
      norwegianSentenceRounds(),norwegianSyllableRounds(),
      buildMode(language,"blend",pictures),norwegianRemovePartRounds,buildMode(language,"onset",pictures),norwegianOddOnsetRounds,
    ].flat();
  }
  if (language === "da") {
    if (mode === "sentence") return danishSentenceRounds();
    if (mode === "syllables") return danishSyllableRounds();
    if (mode === "memory") return (["first","middle","last"] as const).flatMap(kind=>buildMode(language,kind,pictures));
    if (mode === "all" || mode === "course") return [
      objectSoundRounds(language),buildMode(language,"rhyme",pictures),
      danishSentenceRounds(),danishSyllableRounds(),
      buildMode(language,"blend",pictures),danishRemovePartRounds,
       buildMode(language,"onset",pictures),danishOddOnsetRounds
    ].flat();
  }
  if (language === "es") {
    if (mode === "sentence") return spanishSentenceRounds();
    if (mode === "syllables") return spanishSyllableRounds();
    if (mode === "memory") return (["first","middle","last"] as const).flatMap(kind=>buildMode(language,kind,pictures));
    if (mode === "all" || mode === "course") return [
      objectSoundRounds(language),buildMode(language,"rhyme",pictures),
      spanishSentenceRounds(),spanishSyllableRounds(),
      buildMode(language,"blend",pictures),spanishRemovePartRounds,
      buildMode(language,"onset",pictures),spanishOddOnsetRounds
    ].flat();
  }
  if (language === "fr") {
    if (mode === "sentence") return frenchSentenceRounds();
    if (mode === "syllables") return frenchSyllableRounds();
    if (mode === "memory") return (["first","middle","last"] as const).flatMap(kind=>buildMode(language,kind,pictures));
    if (mode === "all" || mode === "course") return [
      objectSoundRounds(language),buildMode(language,"rhyme",pictures),
      frenchSentenceRounds(),frenchSyllableRounds(),
      buildMode(language,"blend",pictures),frenchRemovePartRounds,
      buildMode(language,"onset",pictures),frenchOddOnsetRounds
    ].flat();
  }
  if (language === "de") {
    if (mode === "sentence") return germanSentenceRounds();
    if (mode === "syllables") return germanSyllableRounds();
    if (mode === "memory") return (["first","middle","last"] as const).flatMap(kind=>buildMode(language,kind,pictures));
    if (mode === "all" || mode === "course") return [
      objectSoundRounds(language),buildMode(language,"rhyme",pictures),
      germanSentenceRounds(),germanSyllableRounds(),
      buildMode(language,"blend",pictures),germanRemovePartRounds,
      buildMode(language,"onset",pictures),germanOddOnsetRounds
    ].flat();
  }
  if (language === "sr") {
    if (mode === "sentence") return serbianSentenceRounds();
    if (mode === "syllables") return serbianSyllableRounds();
    if (mode === "memory") return (["first","middle","last"] as const).flatMap(kind=>buildMode(language,kind,pictures));
    if (mode === "all" || mode === "course") return [
      objectSoundRounds(language),buildMode(language,"rhyme",pictures),
      serbianSentenceRounds(),serbianSyllableRounds(),
      buildMode(language,"blend",pictures),serbianRemovePartRounds,
      buildMode(language,"onset",pictures),serbianOddOnsetRounds
    ].flat();
  }
  // Mandarin keeps its positional listening memory separate from the
  // everyday oral game; picture-option permutations are not new base tasks.
  // Tone-sensitive rhyme/onset facit still require actual zh-CN TTS listening.
  if (language === "zh-Hans") {
    if (mode === "sentence") return chineseSentenceRounds();
    if (mode === "syllables") return chineseSyllableRounds();
    if (mode === "memory") return (["first","middle","last"] as const)
      .flatMap(kind => buildMode(language,kind,pictures));
    if (mode === "all" || mode === "course") return [
      objectSoundRounds(language), buildMode(language,"rhyme",pictures),
      chineseSentenceRounds(), chineseSyllableRounds(),
      buildMode(language,"blend",pictures), chineseRemovePartRounds,
      buildMode(language,"onset",pictures), chineseOddOnsetRounds,
    ].flat();
  }
  // Japanese morae are not kanji, kana or syllable counts.
  // Positional memory stays available only in its separate mode.
  if (language === "ja") {
    if (mode === "syllables") return japaneseMoraRounds();
    if (mode === "memory") return (["first","middle","last"] as const)
      .flatMap(kind=>buildMode(language,kind,pictures));
    if (mode === "all" || mode === "course") return [
      objectSoundRounds(language),buildMode(language,"rhyme",pictures),
      japaneseMoraRounds(),buildMode(language,"blend",pictures),
      japaneseRemovePartRounds,buildMode(language,"onset",pictures),
      japaneseOddOnsetRounds,
    ].flat();
  }
  // In Korean, count spoken Hangul syllables rather than Latin letters or
  // word tokens. Assimilation/tensification requires real ko-KR listening QA.
  // Positional listening memory belongs only to its separate training mode.
  if (language === "ko") {
    if (mode === "ending") return koreanEndingRounds();
    if (mode === "sentence") return koreanSentenceRounds();
    if (mode === "syllables") return koreanSyllableRounds();
    if (mode === "memory") return (["first","middle","last"] as const)
      .flatMap(kind=>buildMode(language,kind,pictures));
    if (mode === "all" || mode === "course") return [
      objectSoundRounds(language),buildMode(language,"rhyme",pictures),
      koreanSentenceRounds(),koreanSyllableRounds(),buildMode(language,"blend",pictures),
      koreanRemovePartRounds,buildMode(language,"onset",pictures),koreanOddOnsetRounds,koreanEndingRounds(),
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
    return Array.from({length:Math.max(...banks.map(bank=>bank.length))},(_,index)=>banks.flatMap(bank=>bank[index]?[bank[index]]:[])).flat();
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


export function playableSoundRounds(language:ContentLanguage,mode:PracticeMode,categoryId?:string):SoundPlayRound[]{
  // English: every exercise with its reviewed additions, in the same order in mixed practice.
  const english = (kind: PracticeMode) => britishSoundRounds([...existingSoundPlayRounds("en",kind),...addedEnglishRounds(kind)]);
  const rounds = language === "sv" ? [...existingSoundPlayRounds("sv",mode),...addedSwedishRounds(mode)] : language !== "en" ? existingSoundPlayRounds(language,mode) : mode === "all" || mode === "course"
    ? (["listen","rhyme","sentence","syllables","compounds","removePart","onset","oddOnset","ending"] as const).flatMap(english) : english(mode);
  return mergeApprovedCountRounds(rounds,approvedSoundPlayBankEntries,language,mode,categoryId);
}
