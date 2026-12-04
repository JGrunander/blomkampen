import {answerMatches} from "./answers";
import { mergePackage } from "./workflow";
import meta from './catalog/meta.json';
// Read the same ordered shard list that the content build writes after editorial changes.
const shards = import.meta.glob<ContentEntry[]>('./catalog/entries-*.json', { eager: true, import: 'default' });
const { entryShards, keyOrder, ...metaRest } = meta;
const entries = entryShards.flatMap(name => {
  const shard = shards['./catalog/' + name];
  if (!shard) throw new Error('Missing catalog shard ' + name);
  return shard;
});
const source = { ...metaRest, entries };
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


