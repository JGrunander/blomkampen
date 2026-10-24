import {answerMatches} from "./answers";
import { mergePackage } from "./workflow";
import source from './catalog.json';
import { normalizeAnswer, validatePackage, type ContentEntry, type ContentPackage, type ContentLanguage } from './validation';
import type { WordData } from '@/data/swedishWords';
export const catalog = source as ContentPackage;
export const languageIds = Object.keys(catalog.languageVariants) as ContentLanguage[];
export { publishedWords } from './runtime';
export const checkAnswer=(entry:ContentEntry,value:string)=>answerMatches(entry,value,catalog.languageVariants[entry.language]);
export function inspectImport(input: unknown, base: ContentPackage = catalog) { return mergePackage(input,base); }
