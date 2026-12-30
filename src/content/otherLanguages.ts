import type { ContentEntry } from "./validation";

/** Filled by scripts/split-vocabulary.ts in a production build. Elsewhere published.json already has every language. */
const otherLanguages: { at: number[]; entries: ContentEntry[] } = { at: [], entries: [] };
export default otherLanguages;
