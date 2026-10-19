export type PreviewLang = "sv" | "en" | "sr";
export const PREVIEW_LANGS: PreviewLang[] = ["sv", "en", "sr"];
export const PUBLISHED_HOSTS = ["blomkampen.lovable.app"];

/** Every dev-panel iframe must carry lang (skips geo lookup) and preview=1 (prevents recursion). */
export const previewUrl = (lang: string): string => {
  if (!PREVIEW_LANGS.includes(lang as PreviewLang)) {
    throw new Error(`Unknown preview language: ${lang}`);
  }
  return `/?lang=${lang}&preview=1`;
};

export type IndexView = "game" | "game-preview" | "dev-panel";

/** Decides what `/` renders. Published host and non-iframe always get the plain game. */
export const resolveIndexView = (inIframe: boolean, hostname: string, search: string): IndexView => {
  const params = new URLSearchParams(search);
  const devForced = params.get("dev") === "1";
  if (PUBLISHED_HOSTS.includes(hostname) && !devForced) return "game";
  if (!inIframe && !devForced) return "game";
  if (params.get("preview") === "1") return "game-preview";
  return "dev-panel";
};
