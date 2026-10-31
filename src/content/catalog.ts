import {answerMatches} from "./answers";
import { mergePackage } from "./workflow";
import meta from './catalog/meta.json';
import e0 from './catalog/entries-00.json';
import e1 from './catalog/entries-01.json';
import e2 from './catalog/entries-02.json';
import e3 from './catalog/entries-03.json';
import e4 from './catalog/entries-04.json';
import e5 from './catalog/entries-05.json';
import e6 from './catalog/entries-06.json';
import e7 from './catalog/entries-07.json';
import e8 from './catalog/entries-08.json';
// Catalog is sharded to stay under the repository file limit (scripts/catalog-shards.cjs).
const {entryShards:_s,keyOrder:_k,...metaRest}=meta as Record<string,unknown>;
const source={...metaRest,entries:[...e0,...e1,...e2,...e3,...e4,...e5,...e6,...e7,...e8]};
import { normalizeAnswer, validatePackage, type ContentEntry, type ContentPackage, type ContentLanguage } from './validation';
import type { WordData } from '@/data/swedishWords';
export const catalog = source as unknown as ContentPackage;
export const languageIds = Object.keys(catalog.languageVariants) as ContentLanguage[];
export { publishedWords } from './runtime';
export const checkAnswer=(entry:ContentEntry,value:string)=>answerMatches(entry,value,catalog.languageVariants[entry.language]);
export function inspectImport(input: unknown, base: ContentPackage = catalog) { return mergePackage(input,base); }

