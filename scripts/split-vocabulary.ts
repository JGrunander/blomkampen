import fs from "node:fs";
import type { Plugin } from "vite";

/** Players at bkse.pages.dev can only choose these, so they are the only words fetched at the start. */
export const STARTING_LANGUAGES = ["sv", "en"];

/**
 * In a production build the word bank becomes two files: Swedish and English for everybody,
 * and all other languages in a file that src/content/wholeBank.ts fetches only where they can be chosen.
 * The development server and the tests keep the whole bank in one piece.
 */
export function splitVocabulary(): Plugin {
  const bank = (file: string) => JSON.parse(fs.readFileSync(file, "utf8"));
  const isStart = (entry: { language: string }) => STARTING_LANGUAGES.includes(entry.language);
  let published = "";
  return {
    name: "split-vocabulary",
    apply: "build",
    enforce: "pre",
    configResolved(config) { published = config.root.replace(/\\/g, "/") + "/src/content/published.json"; },
    load(id) {
      if (id === published) {
        const source = bank(published);
        return JSON.stringify({ ...source, entries: source.entries.filter(isStart) });
      }
      if (id.endsWith("/src/content/otherLanguages.ts")) {
        const rest: { at: number[]; entries: unknown[] } = { at: [], entries: [] };
        bank(published).entries.forEach((entry: { language: string }, index: number) => {
          if (isStart(entry)) return;
          rest.at.push(index);
          rest.entries.push(entry);
        });
        // Read as text at runtime, like the other large JSON files.
        return `export default JSON.parse(${JSON.stringify(JSON.stringify(rest))});`;
      }
    },
  };
}
