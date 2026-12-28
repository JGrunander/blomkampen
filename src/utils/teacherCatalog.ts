import { publishedCatalog } from "@/content/runtime";
import { silhouetteForEntry } from "@/content/silhouettes";
import { exerciseHint } from "@/content/exercises";
import type { ContentLanguage, ContentEntry } from "@/content/validation";
import type { WordlistEntry } from "./teacherWordlists";
import { normalizeLetter } from "./letterInput";
const types = new Set([
  "vocabulary",
  "character-vocabulary",
  "kana-reading",
  "hangul-vocabulary",
]);
export const teacherCatalogEntries = (lang: ContentLanguage) =>
  publishedCatalog.entries.filter(
    (e) =>
      e.language === lang &&
      types.has(e.exerciseType) &&
      !e.exerciseKey &&
      e.reviewStatus === "published",
  );
export function findTeacherWords(
  word: string,
  lang: ContentLanguage,
): ContentEntry[] {
  const key = normalizeLetter(word.trim());
  return teacherCatalogEntries(lang).filter(
    (e) =>
      normalizeLetter(e.displayWord) === key ||
      e.acceptedAnswers.some((a) => normalizeLetter(a) === key),
  );
}
export function catalogWord(
  entry: ContentEntry,
  hintLang: ContentLanguage,
): WordlistEntry {
  const clue = exerciseHint(publishedCatalog, entry, hintLang);
  return {
    word: entry.displayWord,
    answer: entry.acceptedAnswers[0],
    hint: clue?.hint,
    vagueHint: clue?.vagueHint,
    difficulty: entry.difficulty,
    sourceEntryId: entry.entryId,
  };
}
/** A ready-made word still has the clues of the word bank. With other clues it is the teacher's own. */
export function isReadyMade(word: WordlistEntry, hintLang: ContentLanguage) {
  const entry = word.sourceEntryId && publishedCatalog.entries.find((e) => e.entryId === word.sourceEntryId);
  if (!entry) return false;
  const found = catalogWord(entry, hintLang);
  return found.hint === word.hint && found.vagueHint === word.vagueHint;
}
/** The picture of a word that has only one meaning in the word bank. */
export const silhouetteForWord = (word: string, lang: ContentLanguage) => {
  const matches = findTeacherWords(word, lang);
  return matches.length === 1 ? silhouetteForEntry(matches[0]) : undefined;
};
// Never guess between homonyms; the editor lets the teacher choose the definition.
export function completeTeacherWord(
  word: WordlistEntry,
  lang: ContentLanguage,
  hintLang: ContentLanguage,
): WordlistEntry {
  const matches = findTeacherWords(word.word, lang),
    linked = matches.find((e) => e.entryId === word.sourceEntryId);
  const source = linked ?? (matches.length === 1 ? matches[0] : null);
  if (!source) return word;
  const found = catalogWord(source, hintLang);
  return {
    ...found,
    ...word,
    answer: word.answer || found.answer,
    hint: word.hint || found.hint,
    vagueHint: word.hint ? word.vagueHint : found.vagueHint,
    sourceEntryId: source.entryId,
  };
}
