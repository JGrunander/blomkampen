import source from './catalog.json';
import { normalizeAnswer, validatePackage, type ContentEntry, type ContentPackage, type ContentLanguage } from './validation';
import type { WordData } from '@/data/swedishWords';
export const catalog = source as ContentPackage;
export const languageIds = Object.keys(catalog.languageVariants) as ContentLanguage[];
export function publishedWords(language: ContentLanguage): WordData[] {
  return catalog.entries.filter(e => e.language === language && e.reviewStatus === 'published' && e.exerciseType !== 'swedish-sign').map(e => ({
    word: e.acceptedAnswers[0], hint: e.hint, vagueHint: e.vagueHint,
    category: e.categoryLabel ?? catalog.categories.find(c => c.id === e.categoryIds[0])?.labels[language] ?? e.categoryIds[0], difficulty: e.difficulty,
  }));
}
export function checkAnswer(entry: ContentEntry, value: string): boolean {
  const locale = catalog.languageVariants[entry.language].locale;
  const normalize = (s: string) => normalizeAnswer(s, entry.language, locale);
  return entry.acceptedAnswers.some(answer => normalize(answer) === normalize(value));
}
export function inspectImport(input: unknown, base: ContentPackage = catalog) {
  const result = validatePackage(input);
  if (!result.valid) return result;
  const pkg = input as ContentPackage;
  if (pkg.entries.length > 20000) return {valid:false,issues:[{field:'entries',message:'Högst 20 000 poster per import.'}]};
  // A package is an explicit update: IDs present in the package replace those entries only.
  const merged: ContentPackage = {...base, languageVariants: {...base.languageVariants,...pkg.languageVariants}, categories: [...base.categories.filter(c => !pkg.categories.some(n => n.id === c.id)), ...pkg.categories], entries:[...base.entries.filter(e => !pkg.entries.some(n => n.entryId === e.entryId)), ...pkg.entries]};
  const mergedCheck = validatePackage(merged);
  return {...mergedCheck, merged};
}
