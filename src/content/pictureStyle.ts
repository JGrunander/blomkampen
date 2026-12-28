import { britishSoundRounds } from "./britishSoundWords";
import { objectSound } from "./objectSoundPlay";
import { soundRoundStage } from "./soundRoundQueue";
import { soundPlayIllustration } from "./soundPlayPictureBank";
import { soundPlayWordPictureIds } from "./soundPlayWordPictureIds";
import { soundPictureContrastKey, type SoundPlayRound } from "./swedishSoundPlayWords";
import type { ContentLanguage } from "./validation";

// The owner's decision 27 December 2026: Swedish and English players only see pictures in the decided
// style. An exercise with an older picture waits, and comes back by itself when its picture is added.

/** Our own checks open the whole bank, also what is waiting for a picture. */
const WHOLE_BANK = "blomkampen.qa.wholeBank";
const showsWholeBank = () => { try { return localStorage.getItem(WHOLE_BANK) === "1"; } catch { return false; } };

const hasNewPicture = (language: "sv" | "en", word: string) => {
  const id = soundPlayWordPictureIds[language][word];
  return id !== undefined && soundPlayIllustration(id) !== undefined;
};
const hasNewSoundPicture = (language: "sv" | "en", name: string) => {
  const sound = objectSound(language, name);
  return sound !== undefined && soundPlayIllustration(sound.clip) !== undefined;
};
export function inNewStyle(language: ContentLanguage, round: SoundPlayRound): boolean {
  if (language !== "sv" && language !== "en") return true;
  const [question, , options, meta] = round;
  if (meta?.taps) return true;
  // Ljuda ihop has recordings too, but its choices are ordinary words.
  if (meta?.clip && soundRoundStage(round) === "listen") return options.every(name => hasNewSoundPicture(language, name));
  // On the letter cards the picture belongs to the question.
  if (meta?.stage === "letter") return hasNewPicture(language, question);
  return options.every(word => hasNewPicture(language, word));
}

const MEMORY_ROUNDS = 300;
/** Lyssningsminne needs no reviewed pairs, so it is filled up with the words of the same game that have a picture. */
function moreMemory(language: ContentLanguage, bank: readonly SoundPlayRound[], shown: readonly SoundPlayRound[]): SoundPlayRound[] {
  const templates = [0, 1, 2].flatMap(position => {
    const round = bank.find(item => item[3]?.stage === "memory" && item[3].position === position && item[3].sequence);
    const prompt = round?.[0].match(/^.*?\?/u)?.[0];
    return prompt ? [{ position: position as 0 | 1 | 2, prompt }] : [];
  });
  const words = [...new Set(bank.filter(item => item[3]?.stage === "memory").flatMap(item => item[2]))]
    .filter(word => (language === "sv" || language === "en") && hasNewPicture(language, word)).sort();
  if (!templates.length || words.length < 12) return [];
  const pictureOf = (word: string) => language === "sv" && soundPictureContrastKey(word).endsWith("-family") ? soundPictureContrastKey(word) : soundPlayWordPictureIds[language as "sv" | "en"][word];
  const seen = new Set(shown.map(item => item[0])), added: SoundPlayRound[] = [];
  for (let i = 0; i < words.length * 40 && shown.length + added.length < MEMORY_ROUNDS; i++) {
    const turn = Math.floor(i / words.length), at = (step: number) => words[(i + step * (turn + 1)) % words.length];
    const sequence = [at(0), at(5), at(11)], { position, prompt } = templates[i % templates.length];
    if (new Set(sequence.map(pictureOf)).size !== 3) continue;
    const question = prompt + " " + sequence.join(" … ");
    if (seen.has(question)) continue;
    seen.add(question);
    added.push([question, sequence[position], [sequence[1], sequence[2], sequence[0]], { sequence, position, stage: "memory" }]);
  }
  return added;
}

/** What a player is offered from a bank. */
export function shownRounds(language: ContentLanguage, bank: readonly SoundPlayRound[]): SoundPlayRound[] {
  if (showsWholeBank() || (language !== "sv" && language !== "en")) return [...bank];
  const shown = bank.filter(round => inNewStyle(language, round));
  const offered = [...shown, ...moreMemory(language, bank, shown)];
  return language === "en" ? britishSoundRounds(offered) : offered;
}
