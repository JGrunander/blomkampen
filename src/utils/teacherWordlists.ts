import {isContentLanguage} from '@/content/languages';
import type {ContentLanguage} from '@/content/validation';
import {normalizeLetter} from './letterInput';
import type { WordData } from "@/data/swedishWords";

export type GameMode =
  | "hangman"
  | "memory"
  | "buildword"
  | "match"
  | "quiz"
  | "listenwrite";

export interface WordlistEntry {
  /** The word the pupil should guess */
  word: string;
  /** Optional hint / translation shown as clue */
  hint?: string;
}

export interface Wordlist {
  id: string;
  name: string;
  /** Language used for keyboard + UI in the game */
  lang: ContentLanguage;
  /** Which game the QR code should start (v1: always "hangman") */
  game: GameMode;
  words: WordlistEntry[];
  createdAt: number;
}

const STORAGE_KEY = "blomkampen.teacher.wordlists";

/* ---------------- local storage (Mina ordlistor) ---------------- */

export const loadWordlists = (): Wordlist[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Wordlist[]) : [];
  } catch {
    return [];
  }
};

export const saveWordlist = (list: Wordlist): Wordlist[] => {
  const all = loadWordlists();
  const idx = all.findIndex(l => l.id === list.id);
  if (idx >= 0) all[idx] = list;
  else all.unshift(list);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {/* Unavailable local storage/preview uses the saved defaults. */}
  return all;
};

export const deleteWordlist = (id: string): Wordlist[] => {
  const all = loadWordlists().filter(l => l.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {/* Unavailable local storage/preview uses the saved defaults. */}
  return all;
};

export const createId = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/* ---------------- parsing pasted lists ---------------- */

/**
 * Accepts pasted text where each line is a word, optionally with a hint:
 *   "APPLE = äpple"  |  "APPLE - äpple"  |  "APPLE, äpple"  |  "APPLE;äpple"  |  "APPLE\täpple"
 * Comma separated single-line lists also work ("apple, pear, dog").
 */
export const parseWordlistText = (text: string): WordlistEntry[] => {
  const lines = text
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);

  const source =
    lines.length === 1 && lines[0].includes(",") && !/[=\t;]/.test(lines[0])
      ? lines[0].split(",").map(s => s.trim()).filter(Boolean)
      : lines;

  const entries: WordlistEntry[] = [];
  for (const line of source) {
    const m = line.match(/^(.*?)\s*(?:=|\t|;|,|\s[-–]\s)\s*(.*)$/);
    const word = (m ? m[1] : line).trim();
    const hint = m ? m[2].trim() : "";
    if (!word) continue;
    entries.push(hint ? { word, hint } : { word });
  }
  return entries;
};

/* ---------------- URL encoding (QR payload) ---------------- */

const toBase64Url = (str: string) => {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  bytes.forEach(b => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const fromBase64Url = (str: string) => {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

/** Compact payload keeps the QR code small */
export const encodeWordlist = (list: Wordlist): string =>
  toBase64Url(
    JSON.stringify({
      n: list.name,
      l: list.lang,
      g: list.game,
      w: list.words.map(w => (w.hint ? [w.word, w.hint] : [w.word])),
    }),
  );

export const decodeWordlist = (payload: string): Wordlist | null => {
  try {
    const raw = JSON.parse(fromBase64Url(payload));
    const words: WordlistEntry[] = (raw.w || [])
      .map((w: string[]) => ({ word: w[0], hint: w[1] }))
      .filter((w: WordlistEntry) => !!w.word);
    if (!words.length) return null;
    return {
      id: "shared",
      name: raw.n || "Ordlista",
      lang: isContentLanguage(raw.l) ? raw.l : "sv",
      game: (raw.g as GameMode) || "hangman",
      words,
      createdAt: Date.now(),
    };
  } catch {
    return null;
  }
};

/** Route a pupil should land on for a given list (per game mode) */
export const studentUrl = (list: Wordlist): string => {
  const payload = encodeWordlist(list);
  return `${window.location.origin}/spela?lista=${payload}`;
};

/* ---------------- bridge to the existing game ---------------- */

export const toWordData = (list: Wordlist): WordData[] =>
  list.words.map(w => ({
    word: normalizeLetter(w.word),
    inputAlphabetId: list.lang,
    hint: w.hint || list.name,
    category: `📚 ${list.name}`,
    difficulty: "easy" as const,
  }));

