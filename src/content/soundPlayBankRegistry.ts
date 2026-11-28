import { soundMemoryPosition } from "./soundMemoryPosition";
import { englishPictures } from "./englishSoundPlay";
import { englishPictureContrastKey } from "./englishPictureContrast";
import { localSoundPlay } from "./localSoundPlay";
import { objectSound } from "./objectSoundPlay";
import { hasExactPartRemovalBoundary } from "./soundPartRemoval";
import { soundPlayModesFor } from "./soundPlayModes";
import { soundPictureContrastKey, soundPlayPictures, type SoundPlayRound } from "./swedishSoundPlayWords";
import { isContentLanguage } from "./languages";
import type { ContentLanguage } from "./validation";
import type { PracticeMode } from "./swedishListeningPath";

const standalone = ["memory", "first", "middle", "last"] as const;
const memoryModes = new Set<string>(standalone);


function normalizeSoundPlayText(value: string) {
  return value.normalize("NFC").trim().replace(/\s+/gu, " ").replace(/[.!?。！？]+$/u, "").trimEnd();
}

function key(value: string) {
  return normalizeSoundPlayText(value).toLowerCase();
}

function soundPlayCountMatches(
  language: ContentLanguage, mode: string, spokenText: string, units: string[],
) {
  // In the Swedish and Finnish count banks each explicit unit is one word or
  // one syllable, never a whitespace-separated group or padded fragment.
  // Reconstruction alone would accept e.g. ["Räven springer", "fort"] as two words.
  if ((language === "sv" || language === "fi") && units.some(unit => /\s/u.test(unit))) return false;
  const joiner = mode === "sentence" && language !== "zh-Hans" ? " " : "";
  return normalizeSoundPlayText(units.join(joiner)) === normalizeSoundPlayText(spokenText);
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function nonempty(value: unknown): value is string {
  return typeof value === "string" && normalizeSoundPlayText(value).length > 0;
}

// Stable source IDs are opaque and case-sensitive, but must have a single
// Unicode spelling and cannot contain invisible separators/control characters.
function validRegistryId(value: unknown): value is string {
  return typeof value === "string" && nonempty(value) && value === value.normalize("NFC") &&
    !/[\s\p{Cc}\p{Cf}]/u.test(value);
}

function texts(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(nonempty);
}

function uniqueTexts(value: string[]) {
  return new Set(value.map(key)).size === value.length;
}

function pictureKey(language: ContentLanguage, mode: string, word: string) {
  if (mode === "listen") return objectSound(language, word)?.picture;
  const pictures = language === "sv" ? soundPlayPictures :
    language === "en" ? englishPictures : localSoundPlay(language)?.pictures;
  return pictures?.[word]?.replace(/\uFE0F/gu, "");
}

export interface RegisteredSoundPlayRound {
  language: ContentLanguage;
  mode: PracticeMode;
  category?: { id: string; label: string };
  round: SoundPlayRound;
}

type ClipExists = (id: string) => boolean;

export function readApprovedSoundPlayBanks(
  files: Record<string, unknown>, clipExists: ClipExists,
): RegisteredSoundPlayRound[] {
  const bankIds = new Set<string>();
  const categories = new Map<string, { label: string; mode: string }>();
  const taskIds = new Set<string>();
  const taskKeys = new Set<string>();
  const result: RegisteredSoundPlayRound[] = [];

  for (const [file, bank] of Object.entries(files).sort(([a], [b]) => a.localeCompare(b))) {
    const fail = (reason: string): never => { throw new Error(`Sound play bank ${file}: ${reason}`); };
    if (!object(bank)) throw fail("Expected a JSON object");
    const { schemaVersion, status, id, language, mode, tasks } = bank;
    if (schemaVersion !== 1 || status !== "approved") throw fail("Only schema version 1 and approved status are accepted");
    if (!validRegistryId(id) || bankIds.has(id)) throw fail("Missing or duplicate bank ID");
    if (!nonempty(language) || !isContentLanguage(language) ||
        (language !== "sv" && language !== "en" && !localSoundPlay(language))) {
      throw fail("Language has no activated game profile");
    }
    if (!nonempty(mode) || ["all", "course", "beginner"].includes(mode) ||
        !soundPlayModesFor(language).some(option => option.value === mode)) {
      throw fail("Mode is unavailable in this language's exercise menu");
    }
    if (!Array.isArray(tasks) || !tasks.length) throw fail("Bank has no tasks");
    let category: RegisteredSoundPlayRound["category"];
    if (bank.category !== undefined) {
      const data = bank.category;
      if (!object(data) || !nonempty(data.id) || !nonempty(data.label)) throw fail("Invalid category ID or label");
      category = { id: data.id.trim(), label: data.label.trim() };
      const categoryKey = JSON.stringify([language, category.id]);
      const prior = categories.get(categoryKey);
      if (prior && (prior.label !== category.label || prior.mode !== mode)) throw fail("Conflicting category label or exercise mode");
      categories.set(categoryKey, { label: category.label, mode });
    }
    bankIds.add(id);
    for (const task of tasks as unknown[]) {
      if (!object(task)) throw fail("Expected a task object");
      const taskId = task.id;
      if (!validRegistryId(taskId) || taskIds.has(taskId)) throw fail("Missing or duplicate task ID");
      const round = toRound(language, mode, task, taskId, clipExists, fail);
      const fingerprint = JSON.stringify([language, soundPlayBankKey(round)]);
      if (taskKeys.has(fingerprint)) throw fail(`Duplicate exercise: ${taskId}`);
      taskIds.add(taskId);
      taskKeys.add(fingerprint);
      result.push({ language, mode: mode as PracticeMode, category, round });
    }
  }
  return result;
}

function toRound(
  language: ContentLanguage, mode: string, task: Record<string, unknown>,
  id: string, clipExists: ClipExists, fail: (reason: string) => never,
): SoundPlayRound {
  const { spokenPrompt, answer, options, answerUnits, sequence, position, clip, blendLevel,
    answerExplanation, compoundWord, removedPart } = task;
  const countMode = mode === "sentence" || mode === "syllables";
  const stage = mode === "blend" ? "compounds" : memoryModes.has(mode) ? "memory" : mode;
  const metadata: NonNullable<SoundPlayRound[3]> = { oralTaskId: id, stage };
  if (countMode) {
    if (!nonempty(spokenPrompt) || typeof answer !== "number" || !Number.isInteger(answer) || answer < 1 ||
        !texts(answerUnits) || answerUnits.length !== answer ||
        !soundPlayCountMatches(language, mode, spokenPrompt, answerUnits)) {
      throw fail(`Invalid count answer or boundaries: ${id}`);
    }
    if ([options, sequence, position, clip, blendLevel, answerExplanation, compoundWord, removedPart]
      .some(value => value !== undefined)) {
      throw fail(`Unexpected choice, sequence or clip in count task: ${id}`);
    }
    return [normalizeSoundPlayText(spokenPrompt) + ".", String(answer), [], {
      ...metadata, taps: answer, unit: language === "sv" ? (mode === "sentence" ? "ord" : "stavelser") : mode === "sentence" ? "words" : language === "ja" ? "mora" : "syllables",
      answerUnits, oralPrompt: spokenPrompt.trim(),
    }];
  }

  if (!nonempty(answer) || !texts(options) || options.length !== 3 || !uniqueTexts(options) || !options.includes(answer)) {
    throw fail(`Expected three distinct choices and an exact answer: ${id}`);
  }
  const pictures = options.map(word => pictureKey(language, mode, word));
  // Preserve the existing Swedish and English semantic picture-family guards.
  // Distinct rendered symbols alone do not guarantee unambiguous choices.
  const contrastKeys = mode === "listen" ? pictures : language === "sv" ? options.map(soundPictureContrastKey) :
    language === "en" ? options.map(englishPictureContrastKey) : pictures;
  if (pictures.some(picture => !picture) || new Set(pictures).size !== options.length ||
      new Set(contrastKeys).size !== options.length) {
    throw fail(`Missing or ambiguous option images: ${id}`);
  }
  // Do not reintroduce acoustically confusable phone/alarm/siren alternatives.
  if (mode === "listen" && options.filter(word =>
    ["phone", "clock", "siren"].some(clipId => objectSound(language, word)?.clip === clipId),
  ).length > 1) {
    throw fail(`Confusable listening sounds: ${id}`);
  }
  if (answerUnits !== undefined) throw fail(`Count boundaries in a picture task: ${id}`);
  if (mode === "oddOnset" || mode === "removePart" || answerExplanation !== undefined) {
    if (!nonempty(answerExplanation)) throw fail(`Missing answer explanation: ${id}`);
    metadata.answerExplanation = answerExplanation;
  }
  if (mode === "removePart") {
    if (!nonempty(compoundWord) || !nonempty(removedPart) ||
        !hasExactPartRemovalBoundary(compoundWord, removedPart, answer)) {
      throw fail(`Invalid part removal: ${id}`);
    }
    metadata.compoundWord = compoundWord;
    metadata.removedPart = removedPart;
  } else if (compoundWord !== undefined || removedPart !== undefined) {
    throw fail(`Unexpected part removal: ${id}`);
  }
  if (mode === "listen" || mode === "phonemes" || clip !== undefined) {
    if ((mode !== "listen" && mode !== "phonemes") || !nonempty(clip) ||
        !/^[A-Za-z0-9_-]+$/u.test(clip) || !clipExists(clip) ||
        (mode === "listen" && (objectSound(language, answer)?.clip !== clip ||
          options.some(word => !clipExists(objectSound(language, word)!.clip))))) {
      throw fail(`Missing, unsupported or mismatched audio clip: ${id}`);
    }
    metadata.clip = clip;
  }
  if (memoryModes.has(mode)) {
    if (!texts(sequence) || !uniqueTexts(sequence) ||
        (position !== 0 && position !== 1 && position !== 2) ||
        !soundMemoryPosition(sequence.length, position) || sequence[position] !== answer ||
        sequence.some(word => !options.includes(word)) ||
        (mode !== "memory" && soundMemoryPosition(sequence.length, position) !== mode)) {
      throw fail(`Invalid memory sequence or position: ${id}`);
    }
    metadata.sequence = sequence;
    metadata.position = position;
  } else if (sequence !== undefined || position !== undefined) {
    throw fail(`Unexpected memory sequence: ${id}`);
  }
  if (blendLevel !== undefined) {
    if (stage !== "compounds" || (blendLevel !== "easy" && blendLevel !== "medium" && blendLevel !== "hard")) {
      throw fail(`Invalid blend difficulty: ${id}`);
    }
    metadata.blendLevel = blendLevel;
  }
  const cue = metadata.sequence?.join(" … ") ??
    (mode === "oddOnset" ? options.join(" … ") : mode === "removePart" ? compoundWord : spokenPrompt);
  if (!nonempty(cue) && !metadata.clip) throw fail(`Missing spoken cue: ${id}`);
  if (nonempty(cue) && !["oddOnset", "memory", "removePart"].includes(stage)) metadata.oralPrompt = cue.trim();
  return [nonempty(cue) ? cue.trim() : "", answer, options, metadata];
}

export function soundPlayBankKey(round: SoundPlayRound, fallbackCue = round[0], fallbackStage?: string) {
  const [question, answer, options, metadata] = round;
  const originalStage = metadata?.stage ?? fallbackStage;
  const stage = originalStage === "blend" ? "compounds" : originalStage;
  if (metadata?.taps) return JSON.stringify([stage, key(question)]);
  if (stage === "removePart" && metadata?.compoundWord && metadata.removedPart) {
    return JSON.stringify([stage, key(metadata.compoundWord), key(metadata.removedPart), key(answer)]);
  }
  const cue = metadata?.clip ?? (stage === "oddOnset" ? "" : metadata?.oralPrompt ?? fallbackCue);
  // The same three spoken choices define one odd-onset question. Including the
  // answer in its identity allowed a contradictory facit to evade deduplication.
  if (stage === "oddOnset") return JSON.stringify([stage, options.map(key).sort()]);
  return JSON.stringify([stage, key(cue), key(answer), undefined, metadata?.position]);
}

export function soundPlayBankRounds(
  entries: RegisteredSoundPlayRound[], language: ContentLanguage, mode: PracticeMode,
) {
  return entries.filter(entry => {
    if (entry.language !== language) return false;
    if (mode === "all" || mode === "course") return !memoryModes.has(entry.mode);
    if (mode === "memory") return memoryModes.has(entry.mode);
    if (mode === "compounds" || mode === "blend") return entry.mode === "compounds" || entry.mode === "blend";
    if (entry.mode === "memory" && memoryModes.has(mode)) {
      const activity = entry.round[3];
      return soundMemoryPosition(activity?.sequence?.length ?? 0, activity?.position) === mode;
    }
    return entry.mode === mode;
  }).map(entry => entry.round);
}
