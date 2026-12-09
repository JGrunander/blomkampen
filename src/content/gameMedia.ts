import type { ContentLanguage } from "./validation";

export type GameMediaSection = "intro" | "word" | "beginner" | "sound" | "sign" | "teacher" | "settings";
export interface ReviewedGameMedia {
  language: ContentLanguage;
  section: GameMediaSection;
  // MP4 contains synchronised narration. Retain the separate narration master
  // and WebVTT for review; do not run two independent players.
  video: string;
  captions: string;
  narrationMaster: string;
  review: {
    sourceCommit: string;
    visual: true;
    language: true;
    narration: true;
    captions: true;
    sync: true;
  };
}

// No localised recorded film has passed all five reviews yet. Do not list
// original Swedish MP4s, device speech previews, or draft exports here.
export const reviewedGameMedia: readonly ReviewedGameMedia[] = [];
// Canonical filenames bind all three assets to the same section and language.
// This prevents an accidentally cross-linked Swedish film or caption track.
// Human review of the actual image, narration, captions and sync is still required.
const mediaStem = (section: GameMediaSection, language: ContentLanguage) =>
  `media/${section}/${language}`;

export function findReviewedGameMedia(language: ContentLanguage, section: GameMediaSection,
  entries: readonly ReviewedGameMedia[] = reviewedGameMedia): ReviewedGameMedia | undefined {
  // A missing or ambiguous match is unavailable; never choose a nearby
  // language, a different section, or an English/Swedish default.
  const matches = entries.filter(entry => entry.language === language && entry.section === section);
  if (matches.length !== 1) return undefined;
  const entry = matches[0];
  const r = entry.review;
  return r?.visual === true && r.language === true && r.narration === true &&
    r.captions === true && r.sync === true && /^[a-f0-9]{40}$/u.test(r.sourceCommit) &&
    entry.video === mediaStem(section, language) + ".mp4" &&
    entry.captions === mediaStem(section, language) + ".vtt" &&
    (entry.narrationMaster === mediaStem(section, language) + ".wav" ||
      entry.narrationMaster === mediaStem(section, language) + ".m4a") ? entry : undefined;
}

const reviewedStatus: Record<ContentLanguage, string> = {
  sv: "Lokaliserad film · berättarröst och undertexter",
  en: "Localised video · narration and captions",
  fi: "Käännetty video · kertojaääni ja tekstitys",
  nb: "Lokalisert film · fortellerstemme og undertekster",
  da: "Lokaliseret film · fortællerstemme og undertekster",
  de: "Lokalisierter Film · Sprecherstimme und Untertitel",
  fr: "Vidéo localisée · narration et sous-titres",
  es: "Vídeo localizado · narración y subtítulos",
  sr: "Локализовани видео · нарација и титлови",
  "zh-Hans": "本地化视频 · 旁白和字幕",
  ja: "翻訳版の動画 · ナレーションと字幕",
  ko: "현지화 영상 · 내레이션과 자막",
};
const captionNames: Record<ContentLanguage, string> = {
  sv:"Svenska", en:"English", fi:"Suomi", nb:"Norsk", da:"Dansk",
  de:"Deutsch", fr:"Français", es:"Español", sr:"Српски",
  "zh-Hans":"简体中文", ja:"日本語", ko:"한국어",
};
export const reviewedGameMediaStatus = (language: ContentLanguage) => reviewedStatus[language];
export const reviewedCaptionName = (language: ContentLanguage) => captionNames[language];
