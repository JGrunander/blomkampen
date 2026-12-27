import { isContentLanguage } from "@/content/languages";
import type { ContentLanguage } from "@/content/validation";

// The language of menus and buttons, chosen in the game or in teacher mode and remembered on the device.
const KEY = "blomkampen.menuLanguage";

export function savedMenuLanguage(): ContentLanguage | null {
  try {
    const saved = localStorage.getItem(KEY);
    return isContentLanguage(saved) ? saved : null;
  } catch { return null; }
}
export function saveMenuLanguage(language: ContentLanguage) {
  try { localStorage.setItem(KEY, language); } catch { /* the choice still holds until the page is closed */ }
}

/** Swedish in Sweden and English everywhere else (owner's decision 27 December 2026). Unknown country: the language of the words. */
export const automaticMenuLanguage = (country: string, words: ContentLanguage): ContentLanguage =>
  country ? (country === "SE" ? "sv" : "en") : words;

/** The country of the visitor, told by Cloudflare that already serves the game. No other company is asked. */
export async function visitorCountry(signal: AbortSignal): Promise<string> {
  try {
    const answer = await fetch("/cdn-cgi/trace", { signal, cache: "no-store" });
    const country = answer.ok ? /^loc=([A-Z]{2})$/m.exec(await answer.text())?.[1] ?? "" : "";
    return country === "XX" ? "" : country;
  } catch { return ""; }
}
