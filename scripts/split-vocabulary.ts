import fs from "node:fs";
import type { Plugin } from "vite";

/** Players at bkse.pages.dev can only choose these, so they are the only words fetched there. */
export const STARTING_LANGUAGES = ["sv", "en"];

type Bank = { entries: { language: string }[] };
const isStart = (entry: { language: string }) => STARTING_LANGUAGES.includes(entry.language);

export const startingBank = (bank: Bank) => ({ ...bank, entries: bank.entries.filter(isStart) });
/** The other languages and the place of each entry in the whole bank. */
export const otherLanguages = (bank: Bank) => {
  const at = bank.entries.flatMap((entry, index) => isStart(entry) ? [] : [index]);
  return { at, entries: at.map(index => bank.entries[index]) };
};

/**
 * Runs in the page before the game. Everywhere except on the players' address, and on the pages
 * there that show every language, the other languages are fetched too. src/content/runtime.ts adds them.
 */
export const needsOtherLanguages = (hostname: string, pathname: string) =>
  hostname !== "bkse.pages.dev" || /^\/(oversikt|docs|lander|ovningar|titel-preview)(\/|$)/.test(pathname);

/**
 * In a production build the word bank becomes two files: Swedish and English for everybody, and the rest.
 * The development server and the tests keep the whole bank in one piece.
 */
export function splitVocabulary(): Plugin {
  let published = "", reference = "";
  const bank = () => JSON.parse(fs.readFileSync(published, "utf8")) as Bank;
  return {
    name: "split-vocabulary",
    apply: "build",
    enforce: "pre",
    configResolved(config) { published = config.root.replace(/\\/g, "/") + "/src/content/published.json"; },
    buildStart() {
      const text = JSON.stringify(JSON.stringify(otherLanguages(bank())));
      reference = this.emitFile({ type: "asset", name: "other-languages.js", source: `window.blomkampenOtherLanguages=JSON.parse(${text});` });
    },
    load(id) { return id === published ? JSON.stringify(startingBank(bank())) : undefined; },
    transformIndexHtml: {
      order: "post",
      handler(html, context) {
        const file = Object.values(context.bundle ?? {}).find(item => /(^|\/)other-languages-[^/]+\.js$/.test(item.fileName))?.fileName;
        if (!file || !reference) throw new Error("The other languages are missing from the build");
        // A deferred script keeps its place before the game itself, which is a module script.
        const script = `if((${needsOtherLanguages.toString()})(location.hostname,location.pathname))document.write('<script defer src="/${file}"><\\/script>')`;
        return html.replace("<head>", () => `<head>\n    <script>${script}</script>`);
      },
    },
  };
}
