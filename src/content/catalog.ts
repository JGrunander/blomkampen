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
import e9 from './catalog/entries-09.json';
import e10 from './catalog/entries-10.json';
import e11 from './catalog/entries-11.json';
import e12 from './catalog/entries-12.json';
import e13 from './catalog/entries-13.json';
import e14 from './catalog/entries-14.json';
import e15 from './catalog/entries-15.json';
import e16 from './catalog/entries-16.json';
import e17 from './catalog/entries-17.json';
// Catalog is sharded to stay under the repository file limit (scripts/catalog-shards.cjs).
const {entryShards:_s,keyOrder:_k,...metaRest}=meta as Record<string,unknown>;
const source={...metaRest,entries:[...e0,...e1,...e2,...e3,...e4,...e5,...e6,...e7,...e8,...e9,...e10,...e11,...e12,...e13,...e14,...e15,...e16,...e17]};
import { normalizeAnswer, validatePackage, type ContentEntry, type ContentPackage, type ContentLanguage } from './validation';
import type { WordData } from '@/data/swedishWords';
import {applyGrammarReview, type GrammarReview} from './grammarReview';
import grammarReview from './reviews/grammar-foundation.json';
import finnishContinuation from './reviews/finnish-continuation-2026-11-06.json';
import finnishContinuation02 from './reviews/finnish-continuation-02-2026-11-06.json';
import finnishContinuation03 from './reviews/finnish-continuation-03-2026-11-06.json';
import finnishContinuation04 from './reviews/finnish-continuation-04-2026-11-06.json';
export const catalog = applyGrammarReview(applyGrammarReview(applyGrammarReview(applyGrammarReview(applyGrammarReview(source as unknown as ContentPackage, grammarReview as GrammarReview), finnishContinuation as GrammarReview), finnishContinuation02 as GrammarReview), finnishContinuation03 as GrammarReview), finnishContinuation04 as GrammarReview);
export const languageIds = Object.keys(catalog.languageVariants) as ContentLanguage[];
export { publishedWords } from './runtime';
export const checkAnswer=(entry:ContentEntry,value:string)=>answerMatches(entry,value,catalog.languageVariants[entry.language]);
export function inspectImport(input: unknown, base: ContentPackage = catalog) { return mergePackage(input,base); }


