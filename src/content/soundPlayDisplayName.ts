const names: Record<string, string> = {
  "sv": "Språklekar",
  "en": "Language Play",
  "nb": "Språklek",
  "da": "Sprogleg",
  "fi": "Kielileikki",
  "is": "Málleikur",
  "de": "Sprachspiel",
  "fr": "Jeux de sons",
  "es": "Juegos sonoros",
  "it": "Giocasuoni",
  "sr": "Језичке игре",
  "uk": "Мовні ігри",
  "zh-Hans": "语言游戏",
  "ja": "ことばあそび",
  "ko": "언어 놀이"
};
export const soundPlayDisplayName = (language: string) => names[language] ?? names.en;
