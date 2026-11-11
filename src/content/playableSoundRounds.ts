import type { ContentLanguage } from "./validation";
import { englishPictures, englishRounds } from "./englishSoundPlay";
import { localRounds, localSoundPlay } from "./localSoundPlay";
import { soundPlayPictures, soundPlayRoundMode, soundPlayRounds, soundPlayText, type SoundPlayRound } from "./swedishSoundPlayWords";
import contrastWords from "./soundPlay/variantWords.json";

import { guidedRounds, type PracticeMode } from "./swedishListeningPath";

const modes = ["rhyme", "onset", "blend", "first", "middle", "last"] as const;
type Mode = typeof modes[number];
const extraCount = 1000;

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
  const words = Object.keys(pictures);
  const seen = new Set(base.map(([question]) => question));
  const added: SoundPlayRound[] = [];
  for (let i = 0; added.length < extraCount; i++) {
    const target = i * 137 % words.length;
    const answer = words[target];
    const offset = Math.floor(i / words.length);
    const others = [words[(target + 73 + offset) % words.length], words[(target + 389 + offset) % words.length]];
    const images = [answer, ...others].map(word => pictures[word].replace(/\uFE0F/g, ""));
    if (new Set(images).size !== 3) continue;
    const sequence = [...others];
    sequence.splice(position, 0, answer);
    const text = prompt + " " + sequence.join(" … ");
    const question = language === "sv" ? soundPlayText(text) : text;
    if (seen.has(question)) continue;
    seen.add(question);
    added.push([question, answer, withAnswer(others.reverse(), answer, Math.floor(i / 2))]);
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
  return rounds;
}

export function playableSoundRounds(language: ContentLanguage, mode: PracticeMode): SoundPlayRound[] {
  const pictures = language === "sv" ? soundPlayPictures : language === "en" ? englishPictures : localSoundPlay(language)!.pictures;
  if (language === "sv" && mode === "memory") {
    const banks = (["first", "middle", "last"] as const).map(kind => buildMode(language, kind, pictures));
    return banks[1].flatMap((_, index) => banks.flatMap(bank => bank[index] ? [bank[index]] : []));
  }
  if (mode === "listen" || mode === "syllables" || mode === "compounds" || mode === "ending") {
    if (language === "sv") return guidedRounds(mode);
    mode = "all";
  }
  if (mode === "memory") mode = "all";
  if (language === "sv" && mode === "all") {
    const rhyme = buildMode(language, "rhyme", pictures);
    const onset = buildMode(language, "onset", pictures);
    const listen = guidedRounds("listen");
    const syllables = guidedRounds("syllables");
    const compounds = guidedRounds("compounds");
    const ending = guidedRounds("ending");
    // Each short cycle takes the child from listening to individual sounds.
    return Array.from({ length: Math.max(rhyme.length, onset.length) }, (_, i) => [
      listen[i % listen.length], rhyme[i % rhyme.length], syllables[i % syllables.length],
      compounds[i % compounds.length], onset[i % onset.length], ending[i % ending.length],
    ]).flat();
  }
  if (mode !== "all") return buildMode(language, mode, pictures);
  const banks = modes.map(kind => buildMode(language, kind, pictures));
  const rounds: SoundPlayRound[] = [];
  for (let i = 0; i < Math.max(...banks.map(bank => bank.length)); i++) {
    for (const bank of banks) if (i < bank.length) rounds.push(bank[i]);
  }
  return rounds;
}
