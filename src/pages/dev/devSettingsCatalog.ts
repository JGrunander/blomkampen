export type CatalogSection = "design" | "sprak" | "spelregler" | "test";
export type CatalogKind = "localStorage" | "url" | "css";

export type CatalogEntry = {
  id: string;
  section: CatalogSection;
  kind: CatalogKind;
  key: string;
  /** Verified source file(s) where the setting is implemented. */
  source: string;
  label: { sv: string; en: string; sr: string };
  description: string;
};

// Read-only documentation of settings that already exist in the code.
export const devSettingsCatalog: CatalogEntry[] = [
  { id: "mute", section: "spelregler", kind: "localStorage", key: "blomkampen.audioMuted", source: "src/utils/audioMute.ts",
    label: { sv: "Ljud av/på", en: "Sound on/off", sr: "Звук укључен/искључен" },
    description: "Sparar om ljudet är avstängt på enheten. Delas av alla förhandsvisningar." },
  { id: "audio-intro", section: "spelregler", kind: "localStorage", key: "blomkampen.audioIntroSeen", source: "src/hooks/useAudioFirstVisit.ts",
    label: { sv: "Ljudintroduktion", en: "Audio introduction", sr: "Увод у звук" },
    description: "Stort blinkläge och ljudtext visas bara första gången på enheten." },
  { id: "word-class-seen", section: "spelregler", kind: "localStorage", key: "blomkampen.wordClassSeen", source: "src/content/wordClassCards.ts",
    label: { sv: "Visade ordklassförklaringar", en: "Word class cards already shown", sr: "Приказана објашњења врста речи" },
    description: "Förklaringen till en ordklass visas bara första gången på enheten." },
  { id: "size-text", section: "design", kind: "localStorage", key: "blomkampen.hideSizeText", source: "src/hooks/useSizeTextPreference.ts",
    label: { sv: "Dölj storlekstext", en: "Hide size text", sr: "Сакриј текст величине" },
    description: "Döljer bara påminnelsetexten; storleksinställningarna finns kvar." },
  { id: "lang-param", section: "sprak", kind: "url", key: "lang", source: "src/components/HangmanGame.tsx",
    label: { sv: "Språk via adress", en: "Language via URL", sr: "Језик преко адресе" },
    description: "?lang=sv|en|sr låser språket och hoppar över platsbaserat språkval." },
  { id: "preview-param", section: "test", kind: "url", key: "preview", source: "src/pages/dev/previewUrl.ts",
    label: { sv: "Förhandsvisning", en: "Preview", sr: "Преглед" },
    description: "?preview=1 visar spelet i stället för översikten i editorn." },
  { id: "title-menu-group", section: "design", kind: "css", key: "title-menu-group", source: "src/index.css, src/components/HangmanGame.tsx",
    label: { sv: "Rubrik och meny", en: "Title and menu", sr: "Наслов и мени" },
    description: "Håller rubrik och inställningsrad tätt ihop även vid jämn höjdfördelning." },
  { id: "game-content", section: "design", kind: "css", key: "game-content", source: "src/index.css, src/components/HangmanGame.tsx",
    label: { sv: "Spelets layout", en: "Game layout", sr: "Распоред игре" },
    description: "Fördelar spelets delar över höjden på liggande skärmar ≥1024 px." },
  { id: "flower-scale", section: "design", kind: "css", key: "game-flower-scale", source: "src/index.css, src/components/HangmanGame.tsx",
    label: { sv: "Blommans storlek", en: "Flower size", sr: "Величина цвета" },
    description: "Skalar blomman per skärmstorlek, kompakt på iPad liggande." },
  { id: "teacher-corner", section: "design", kind: "css", key: "teacher-mode-corner", source: "src/index.css, src/components/HangmanGame.tsx",
    label: { sv: "Lärarlägesknapp", en: "Teacher mode button", sr: "Дугме наставника" },
    description: "Placerar L-knappen i hörnet med säkerhetsmarginal." },
];

export const searchCatalog = (query: string, entries = devSettingsCatalog): CatalogEntry[] => {
  const q = query.trim().toLowerCase();
  if (!q) return entries;
  return entries.filter((e) =>
    [e.key, e.label.sv, e.label.en, e.label.sr, e.description].some((t) => t.toLowerCase().includes(q)),
  );
};

const refLabel = (e: CatalogEntry) =>
  e.kind === "css" ? `CSS-klass .${e.key}` : e.kind === "url" ? `URL-parameter ?${e.key}=` : `localStorage-nyckel "${e.key}"`;

export const changeInstruction = (e: CatalogEntry): string =>
  [
    `Önskad ändring i Blomkampen: ${e.label.sv}`,
    `Källreferens: ${refLabel(e)} i ${e.source}`,
    `Befintligt beteende: ${e.description}`,
    "Önskad ändring: [beskriv här vad som ska ändras]",
    "Krav: bevara responsiv layout (mobil, iPad stående/liggande, dator), alla tre språk (svenska, engelska, serbiska) och alla befintliga spelfunktioner. Ändra inget annat.",
  ].join("\n");
