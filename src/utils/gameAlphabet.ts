import type { ContentLanguage } from '@/content/validation';

export const alphabetFor = (language: ContentLanguage): string => ({
  // Š and Ž belong to the extended Finnish alphabet. The remaining letters
  // keep reviewed foreign place names (for example Chișinău and Brasília)
  // fully playable instead of silently stripping their spelling.
  fi: "ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖŠŽĂȘÉÍ",
  // Keep reviewed foreign place and landmark spellings, including Romanian letters, playable.
  da: "ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅÉÖŒ",
  nb: "ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅÉÖŒĂȘÍ",
  sv: "ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖÉ",
  en: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  fr: "ABCDEFGHIJKLMNOPQRSTUVWXYZÀÂÆÇÉÈÊËÎÏÔŒÙÛÜŸ",
  de: "ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜẞ",
  es: "ABCDEFGHIJKLMNÑOPQRSTUVWXYZÁÉÍÓÚÜ",
  ja: "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽぁぃぅぇぉゃゅょっゔーアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポァィゥェォャュョッヴヮゎ",
  "zh-Hans": "",
  ko: "",
  sr: "АБВГДЂЕЖЗИЈКЛЉМНЊОПРСТЋУФХЦЧЏШ",
})[language];
