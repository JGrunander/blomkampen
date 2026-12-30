import { isPlayerHost } from "@/utils/launchEdition";

// Pages with every language. Players do not come here by themselves.
const OTHER_PAGES = /^\/(?:oversikt|docs|lander|ovningar|titel-preview)(?:\/|$)/;

/** Players choose between Swedish and English only. Everywhere else all languages are needed before the game starts. */
export const needsWholeBank = ({ hostname, pathname }: { hostname: string; pathname: string }) =>
  !isPlayerHost(hostname) || OTHER_PAGES.test(pathname);

/** Fetches the other languages and puts every entry back in its place. */
export async function loadWholeBank() {
  const [{ default: rest }, { addEntries }] = await Promise.all([import("./otherLanguages"), import("./runtime")]);
  addEntries(rest.at, rest.entries);
}
