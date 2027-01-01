import { isContentLanguage } from "@/content/languages";
import type { ContentLanguage } from "@/content/validation";
import { normalizeLetter, isWordSeparator } from "./letterInput";
import { alphabetFor } from "./gameAlphabet";
import type { WordData } from "@/data/swedishWords";

export type GameMode =
  "hangman" | "memory" | "buildword" | "match" | "quiz" | "listenwrite";
/** "random": chance picks the easy or the vague clue each time the word comes up. */
export type ClueChoice = "easy" | "hard" | "random";
const isClueChoice = (value: unknown): value is ClueChoice => value === "easy" || value === "hard" || value === "random";
export interface WordlistEntry {
  word: string;
  hint?: string;
  vagueHint?: string;
  /** Which of the two clues the teacher ticked for this word. Without it the word follows the list. */
  clue?: ClueChoice;
  /** The teacher has switched off the silhouette of this word. */
  silhouette?: false;
  answer?: string;
  difficulty?: "easy" | "hard";
  sourceEntryId?: string;
}
export interface Wordlist {
  id: string;
  name: string;
  lang: ContentLanguage;
  hintLang?: ContentLanguage;
  game?: GameMode;
  maxWrongGuesses?: number;
  withoutFailure?: boolean;
  mistakeSettingsLocked?: boolean;
  allowDifficultyChange?: boolean;
  hintDifficulty?: ClueChoice;
  /** Help near the end of a round. Lists from before 28 December 2026 have none. */
  letterHelp?: boolean;
  silhouetteHelp?: boolean;
  /** Only in a shared list: the words do not all have the same kind of clue. */
  mixedClues?: boolean;
  words: WordlistEntry[];
  createdAt: number;
  updatedAt?: number;
}
/** A ready-made word has an easy and a vague clue to choose between. A word of your own has one clue. */
export const hasTwoClues = (word: WordlistEntry) =>
  !!word.hint?.trim() && !!word.vagueHint?.trim() && word.hint.trim() !== word.vagueHint.trim();
export const chosenClue = (word: WordlistEntry, list: Pick<Wordlist, "hintDifficulty">) =>
  word.clue ?? list.hintDifficulty ?? "easy";
/** The pupil can switch between clear and vague clues only when every word has both and the whole list
 *  starts with the same kind (owner's decision 1 January 2027). */
export const pupilCanSwitchClues = (list: Pick<Wordlist, "allowDifficultyChange" | "hintDifficulty" | "words">) =>
  list.allowDifficultyChange === true && list.words.length > 0 && list.words.every(hasTwoClues) &&
  new Set(list.words.map((w) => chosenClue(w, list))).size === 1 && chosenClue(list.words[0], list) !== "random";
const STORAGE_KEY = "blomkampen.teacher.wordlists";
export const MAX_WORDS = 100;
export type ListIssue = "empty" | "tooMany" | "word" | "hint" | "reading";
export function entryIssue(
  entry: WordlistEntry,
  language: ContentLanguage,
): ListIssue | null {
  if (
    typeof entry.word !== "string" ||
    !entry.word.trim() ||
    entry.word.length > 80
  )
    return "word";
  const answer = normalizeLetter(entry.answer?.trim() || entry.word.trim());
  const letters = Array.from(answer).filter((c) => !isWordSeparator(c));
  if (!letters.length || letters.length > 60) return "word";
  const valid =
    language === "ja"
      ? letters.every((c) => alphabetFor("ja").includes(c))
      : language === "zh-Hans"
        ? letters.every((c) => /^[\u3400-\u9fff]$/u.test(c))
        : language === "ko"
          ? letters.every((c) => /^[가-힣]$/u.test(c))
          : letters.every((c) => alphabetFor(language).includes(c));
  if (!valid) return language === "ja" ? "reading" : "word";
  if (
    typeof entry.hint !== "string" ||
    !entry.hint.trim() ||
    entry.hint.length > 300
  )
    return "hint";
  return null;
}
function safeList(value: unknown, requirePlayable = true): Wordlist | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Wordlist;
  if (
    !isContentLanguage(v.lang) ||
    !Array.isArray(v.words) ||
    (requirePlayable && (!v.words.length || v.words.length > MAX_WORDS)) ||
    typeof v.name !== "string" ||
    (requirePlayable && v.name.length > 120)
  )
    return null;
  if (v.hintLang !== undefined && !isContentLanguage(v.hintLang)) return null;
  if (v.withoutFailure !== undefined && typeof v.withoutFailure !== "boolean") return null;
  if (v.allowDifficultyChange !== undefined && typeof v.allowDifficultyChange !== "boolean") return null;
  if (v.mistakeSettingsLocked !== undefined && typeof v.mistakeSettingsLocked !== "boolean") return null;
  if (v.maxWrongGuesses !== undefined && (!Number.isInteger(v.maxWrongGuesses) || v.maxWrongGuesses < 1 || v.maxWrongGuesses > 12)) return null;
  if (v.hintDifficulty !== undefined && !isClueChoice(v.hintDifficulty)) return null;
  const words: WordlistEntry[] = [];
  for (const w of v.words) {
    if (
      !w ||
      typeof w.word !== "string" ||
      (w.answer !== undefined && typeof w.answer !== "string") ||
      (w.hint !== undefined && typeof w.hint !== "string")
    )
      return null;
    const clean: WordlistEntry = {
      word: w.word.trim(),
      hint: w.hint?.trim(),
      answer: w.answer?.trim(),
      vagueHint: typeof w.vagueHint === "string" ? w.vagueHint : undefined,
      ...(isClueChoice(w.clue) ? { clue: w.clue } : {}),
      ...(w.silhouette === false ? { silhouette: false as const } : {}),
      difficulty: w.difficulty === "hard" ? "hard" : "easy",
      sourceEntryId:
        typeof w.sourceEntryId === "string" ? w.sourceEntryId : undefined,
    };
    if (requirePlayable && entryIssue(clean, v.lang)) return null;
    words.push(clean);
  }
  return {
    id: typeof v.id === "string" ? v.id : createId(),
    name: v.name.trim(),
    lang: v.lang,
    hintLang: v.hintLang ?? v.lang,
    maxWrongGuesses: v.maxWrongGuesses ?? 6,
    withoutFailure: v.withoutFailure,
    mistakeSettingsLocked: v.mistakeSettingsLocked,
    allowDifficultyChange: v.allowDifficultyChange,
    hintDifficulty: v.hintDifficulty ?? "easy",
    ...(v.letterHelp === true ? { letterHelp: true } : {}),
    ...(v.silhouetteHelp === true ? { silhouetteHelp: true } : {}),
    ...(v.mixedClues === true ? { mixedClues: true } : {}),
    words,
    createdAt: Number.isFinite(v.createdAt) ? v.createdAt : Date.now(),
    updatedAt: Number.isFinite(v.updatedAt) ? v.updatedAt : undefined,
  };
}
export const createId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
export const loadWordlists = (): Wordlist[] => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(raw)
      ? raw.map((v) => safeList(v, false)).filter((v): v is Wordlist => !!v)
      : [];
  } catch {
    return [];
  }
};
// A failed write must not be reported as a saved list.
export const saveWordlist = (list: Wordlist): Wordlist[] => {
  const safe = safeList(list);
  if (!safe) throw Error("invalid-list");
  const all = loadWordlists(),
    i = all.findIndex((l) => l.id === safe.id);
  if (i < 0) all.unshift(safe);
  else all[i] = safe;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  return all;
};
export const deleteWordlist = (id: string): Wordlist[] => {
  const all = loadWordlists().filter((l) => l.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  return all;
};
/** "easy | vague": the second clue is optional. */
const clueParts = (text = ""): Pick<WordlistEntry, "hint" | "vagueHint"> => {
  const [hint, vagueHint] = text.split("|").map((part) => part.trim());
  return { ...(hint ? { hint } : {}), ...(hint && vagueHint ? { vagueHint } : {}) };
};
export function parseWordlistText(text: string): WordlistEntry[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const source =
    lines.length === 1 && lines[0].includes(",") && !/[=\t;]/.test(lines[0])
      ? lines[0]
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : lines;
  return source
    .map((line) => {
      const m = line.match(/^(.*?)\s*(?:=|\t|;|,|\s[-–]\s)\s*(.*)$/);
      return {
        word: (m ? m[1] : line).trim(),
        ...clueParts(m?.[2]),
      };
    })
    .filter((w) => w.word);
}
export function appendUnique(
  current: WordlistEntry[],
  added: WordlistEntry[],
): WordlistEntry[] {
  const seen = new Set(current.map((w) => normalizeLetter(w.word)));
  return [
    ...current,
    ...added.filter((w) => {
      const k = normalizeLetter(w.word);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    }),
  ];
}
const toBase64Url = (str: string) => {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromBase64Url = (str: string) => {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder("utf-8", { fatal: true }).decode(
    Uint8Array.from(bin, (c) => c.charCodeAt(0)),
  );
};
// A self-contained, versioned snapshot has no expiry or dependency on the teacher's device.
// Preserve decoding of the existing query-string links (n/l/g/w).
export const encodeWordlist = (list: Wordlist): string => {
  if (!safeList(list)) throw Error("invalid-list");
  // The same choice for every word is a setting of the list, as before. When the teacher has mixed
  // the choices, each word brings only the clue that was ticked, or both with a mark when chance decides. Older links are unchanged.
  const choices = new Set(list.words.filter(hasTwoClues).map((w) => chosenClue(w, list)));
  const mixed = choices.size > 1;
  const same = [...choices][0] ?? list.hintDifficulty ?? "easy";
  const difficulty = mixed ? "easy" : same === "random" ? "easy" : same;
  const clues = (w: WordlistEntry) => {
    if (!hasTwoClues(w)) return [w.hint, mixed ? "" : w.vagueHint || ""];
    const choice = chosenClue(w, list);
    return !mixed || choice === "random" ? [w.hint, w.vagueHint] : [choice === "hard" ? w.vagueHint : w.hint, ""];
  };
  // Only written when needed, so that the link stays short: chance decides, no silhouette.
  const marks = (w: WordlistEntry) => {
    const random = hasTwoClues(w) && chosenClue(w, list) === "random" ? 1 : 0;
    return w.silhouette === false ? [random, 1] : random ? [1] : [];
  };
  return toBase64Url(
    JSON.stringify({
      v: 2,
      n: list.name,
      l: list.lang,
      h: list.hintLang ?? list.lang,
      m: list.maxWrongGuesses ?? 6,
      f: list.withoutFailure,
      k: list.mistakeSettingsLocked,
      a: list.allowDifficultyChange,
      d: difficulty,
      ...(mixed || same === "random" ? { x: 1 } : {}),
      ...(list.letterHelp ? { b: 1 } : {}),
      ...(list.silhouetteHelp ? { s: 1 } : {}),
      w: list.words.map((w) => [
        w.word,
        ...clues(w),
        w.answer || "",
        w.difficulty === "hard" ? 1 : 0,
        ...marks(w),
      ]),
    }),
  );
};
export const decodeWordlist = (payload: string): Wordlist | null => {
  try {
    if (payload.length > 160000) return null;
    const raw = JSON.parse(fromBase64Url(payload));
    if (
      !raw ||
      (raw.v !== undefined && raw.v !== 2) ||
      !Array.isArray(raw.w) ||
      !raw.w.every(
        (w: unknown) =>
          Array.isArray(w) &&
          typeof w[0] === "string" &&
          (w[1] === undefined || typeof w[1] === "string"),
      )
    )
      return null;
    const legacy = raw.v !== 2;
    const words = raw.w.map((w: unknown[]) => ({
      word: w[0],
      hint: legacy ? w[1] || raw.n || "Word" : w[1],
      vagueHint: w[2],
      answer: w[3],
      difficulty: w[4] === 1 ? "hard" : "easy",
      ...(w[5] === 1 ? { clue: "random" } : {}),
      ...(w[6] === 1 ? { silhouette: false } : {}),
    }));
    return safeList({
      id: "shared",
      name: typeof raw.n === "string" ? raw.n : "Word list",
      lang: raw.l,
      hintLang: raw.h ?? raw.l,
      maxWrongGuesses: raw.m,
      withoutFailure: raw.f,
      mistakeSettingsLocked: raw.k,
      allowDifficultyChange: raw.a,
      hintDifficulty: raw.d,
      mixedClues: raw.x === 1,
      letterHelp: raw.b === 1,
      silhouetteHelp: raw.s === 1,
      words,
      createdAt: Date.now(),
    });
  } catch {
    return null;
  }
};
export const studentUrl = (list: Wordlist): string =>
  `${window.location.origin}/spela?lang=${list.lang}#lista=${encodeWordlist(list)}`;
export const toWordData = (list: Wordlist): WordData[] =>
  list.words.map((w) => ({
    word: normalizeLetter(w.answer || w.word),
    inputAlphabetId: list.lang,
    hint: w.hint || list.name,
    vagueHint: w.vagueHint || w.hint,
    ...(w.clue === "random" && hasTwoClues(w) ? { randomClue: true } : {}),
    clueLanguage: list.hintLang ?? list.lang,
    category: `📚 ${list.name}`,
    difficulty: w.difficulty === "hard" ? "hard" : "easy",
  }));

const bytesPayload = (bytes: Uint8Array) => {
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
/** With the same choice for every word the pupil never sees the other clue, so it stays out of the link,
 *  unless the pupil may switch between them. */
const onlyChosenClue = (list: Wordlist): Wordlist => {
  if (pupilCanSwitchClues(list)) return list.words.some((w) => w.clue)
    ? { ...list, hintDifficulty: chosenClue(list.words[0], list), words: list.words.map((w) => ({ ...w, clue: undefined })) }
    : list;
  const [choice, ...others] = new Set(list.words.filter(hasTwoClues).map((w) => chosenClue(w, list)));
  if (!choice || choice === "random" || others.length) return list;
  // A clue has room for 300 characters; a longer vague clue travels beside the easy one, as before.
  if (choice === "hard" && list.words.some((w) => (w.vagueHint?.length ?? 0) > 300)) return list;
  return {
    ...list,
    hintDifficulty: choice,
    words: list.words.map((w) => hasTwoClues(w)
      ? { ...w, hint: choice === "hard" ? w.vagueHint : w.hint, vagueHint: undefined }
      : w),
  };
};
/** `tight` is for a QR code that is otherwise too large. A game saved on the device before 31 December 2026 cannot open it. */
export async function sharedStudentUrl(list: Wordlist, tight = false): Promise<string> {
  const plain = encodeWordlist(onlyChosenClue(list));
  let payload = plain;
  if (
    typeof CompressionStream !== "undefined" &&
    typeof Blob.prototype.stream === "function"
  ) {
    try {
      const compressed = await new Response(
        new Blob([tight ? fromBase64Url(plain) : plain]).stream().pipeThrough(new CompressionStream("gzip")),
      ).arrayBuffer();
      const packed = (tight ? "j." : "z.") + bytesPayload(new Uint8Array(compressed));
      if (packed.length < plain.length) payload = packed;
    } catch {
      /* Plain snapshots also work when compression is unavailable. */
    }
  }
  return `${window.location.origin}/spela?lang=${list.lang}#lista=${payload}`;
}
export async function decodeSharedWordlist(
  payload: string,
): Promise<Wordlist | null> {
  const tight = payload.startsWith("j.");
  if (!tight && !payload.startsWith("z.")) return decodeWordlist(payload);
  const read = (text: string) => decodeWordlist(tight ? toBase64Url(text) : text);
  try {
    if (payload.length > 160000) return null;
    const b64 = payload.slice(2).replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
    const packed = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    if (typeof DecompressionStream === "undefined") {
      const { gunzip } = await import("./gunzip");
      return read(new TextDecoder().decode(gunzip(packed, 160000)));
    }
    const stream = new Blob([packed])
      .stream()
      .pipeThrough(new DecompressionStream("gzip"));
    const reader = stream.getReader();
    let text = "",
      bytes = 0;
    const decoder = new TextDecoder();
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.length;
      if (bytes > 160000) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return read(text);
  } catch {
    return null;
  }
}
export function importWordlistBackup(value: unknown): Wordlist[] {
  const raw = Array.isArray(value)
    ? value
    : value && typeof value === "object"
      ? (value as { lists?: unknown }).lists
      : null;
  if (!Array.isArray(raw) || raw.length > 100) return [];
  return raw
    .map((l) => safeList(l, false))
    .filter((l): l is Wordlist => !!l)
    .map((l) => ({ ...l, id: createId() }));
}

