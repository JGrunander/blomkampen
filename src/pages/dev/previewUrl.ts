import type {ContentLanguage} from '@/content/validation';
import {SUPPORTED_LANGUAGES} from '@/content/workflow';
export type PreviewLang = ContentLanguage;
export const PREVIEW_LANGS: PreviewLang[] = SUPPORTED_LANGUAGES;

/** Every dev-panel iframe must carry lang (skips geo lookup) and preview=1 (prevents recursion). */
export const previewUrl = (lang: string): string => {
  if (!PREVIEW_LANGS.includes(lang as PreviewLang)) {
    throw new Error(`Unknown preview language: ${lang}`);
  }
  return `/?lang=${lang}&preview=1${['sv','en','sr'].includes(lang)?'':'&mode=words'}`;
};

/**
 * Allowlist of editor-only hosts. Anything else (published *.lovable.app,
 * custom domains, unknown hosts) always gets the plain game. No URL flag can
 * unlock the panel.
 */
export const isEditorHost = (hostname: string): boolean =>
  hostname === "localhost" ||
  hostname === "127.0.0.1" ||
  /^id-preview--[a-z0-9-]+\.lovable\.app$/.test(hostname) ||
  /^[a-z0-9-]+\.lovableproject\.com$/.test(hostname);

export type IndexView = "game" | "game-preview" | "dev-panel";

/** Decides what `/` renders. Only an editor iframe can show the panel. */
export const resolveIndexView = (inIframe: boolean, hostname: string, search: string): IndexView => {
  if (!inIframe || !isEditorHost(hostname)) return "game";
  if (new URLSearchParams(search).get("preview") === "1") return "game-preview";
  return "dev-panel";
};

export type PreviewMessage = { type: "preview-back" } | { type: "toggle-lock" };

/** Accept only same-origin messages sent by one of our own preview iframes. */
export const isTrustedPreviewMessage = (
  e: Pick<MessageEvent, "origin" | "source" | "data">,
  ownOrigin: string,
  frames: Array<Window | null>,
): e is MessageEvent<PreviewMessage> =>
  e.origin === ownOrigin &&
  !!e.source &&
  frames.includes(e.source as Window) &&
  (e.data?.type === "preview-back" || e.data?.type === "toggle-lock");

