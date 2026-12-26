import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { fitSoundLabel, soundLabelParts, soundLabelBreak, SoundPictureLabel } from "@/components/SoundPictureLabel";
import soundLabelBreaks from "@/content/soundLabelBreaks.json";
import { soundPictureSyllables } from "@/content/soundPictureSyllables";
import type { ContentLanguage } from "@/content/validation";

it.each<[ContentLanguage, string, string[]]>([
  ["sv", "Motorcykel", ["Mo", "tor", "cy", "kel"]],
  ["sv", "Telefon", ["Te", "le", "fon"]],
  ["sv", "Ambulans", ["Am", "bu", "lans"]],
  ["sv", "Trumma", ["Trum", "ma"]],
  ["sv", "Elefant", ["E", "le", "fant"]],
  ["sv", "Gitarr", ["Gi", "tarr"]],
  ["sv", "Banan", ["Ba", "nan"]],
  ["sv", "Blomma", ["Blom", "ma"]],
  ["sv", "Flöjt", ["Flöjt"]],
  ["sv", "Krokodil", ["Kro", "ko", "dil"]],
  ["en", "Motorcycle", ["Mo", "tor", "cy", "cle"]],
  ["fi", "Kukka", ["Kuk", "ka"]],
  ["nb", "Banan", ["Ba", "nan"]],
  ["da", "Løve", ["Lø", "ve"]],
  ["de", "Katze", ["Kat", "ze"]],
  ["es", "Limón", ["Li", "món"]],
  ["fr", "Bateau", ["Ba", "teau"]],
  ["sr", "Лисица", ["Ли", "си", "ца"]],
  ["ja", "ねこ", ["ね", "こ"]],
  ["zh-Hans", "飞机", ["飞", "机"]],
  ["ko", "고양이", ["고", "양", "이"]],
])("keeps the original spelling in %s for %s", (language, word, parts) => {
  expect(soundPictureSyllables(language, word)).toEqual(parts);
  const { container } = render(<SoundPictureLabel text={word} language={language} />);
  expect(container.querySelector(".sound-picture-label")?.textContent).toBe(word);
  expect(container.querySelectorAll(".sound-picture-syllable")).toHaveLength(parts.length);
});

it("keeps unknown boundaries and single syllables in one part", () => {
  expect(soundPictureSyllables("sv", "Hund")).toEqual(["Hund"]);
  expect(soundPictureSyllables("sv", "Okäntord")).toEqual(["Okäntord"]);
});

it("keeps a word on one line until it would be smaller than before", () => {
  expect(fitSoundLabel([60], 100, 0, 8)).toEqual({ scale: 1, breakAt: 0 });
  expect(fitSoundLabel([50, 60], 100, 0, 8)).toEqual({ scale: 0.9, breakAt: 0 });
  expect(fitSoundLabel([200], 100, 0, 8)).toEqual({ scale: 0.495, breakAt: 0 });
});

it("breaks a long word into the two most even parts", () => {
  expect(fitSoundLabel([40, 40, 40, 40], 100, 0, 8)).toEqual({ scale: 1, breakAt: 2 });
  expect(fitSoundLabel([90, 90], 80, 0, 0)).toEqual({ scale: 0.88, breakAt: 1 });
});

it.each<[ContentLanguage, string, string[]]>([
  ["sv", "Väckarklocka", ["Väc", "kar", "kloc", "ka"]],
  ["sv", "Handklappning", ["Hand", "klapp", "ning"]],
  ["sv", "Motorcykel", ["Mo", "tor", "cy", "kel"]],
  ["sv", "Vit bil", ["Vit ", "bil"]],
  ["de", "Krankenwagen", ["Kranken", "wagen"]],
  ["sv", "Hund", ["Hund"]],
])("divides %s %s only where it may be divided", (language, word, parts) => {
  expect(soundLabelParts(language, word)).toEqual(parts);
});

it("divides a coloured compound only between its words", () => {
  expect(soundLabelBreak("sv", "Väckarklocka")).toBe(2);
  expect(soundLabelBreak("sv", "Handklappning")).toBe(1);
  expect(soundLabelBreak("de", "Krankenwagen")).toBe(1);
  expect(soundLabelBreak("sv", "Motorcykel")).toBeUndefined();
  // Without the rule the even split would be Handklapp-ning.
  expect(fitSoundLabel([20, 50, 60], 90, 0, 0).breakAt).toBe(2);
  expect(fitSoundLabel([20, 50, 60], 90, 0, 0, undefined, 1).breakAt).toBe(1);
});

it("keeps every stored break inside its word", () => {
  for (const [language, words] of Object.entries(soundLabelBreaks)) {
    for (const [word, at] of Object.entries(words)) {
      expect(at, `${language} ${word}`).toBeGreaterThan(0);
      expect(at, `${language} ${word}`).toBeLessThan(word.length);
      expect(soundLabelParts(language as ContentLanguage, word).join("")).toBe(word);
      expect(soundLabelBreak(language as ContentLanguage, word), `${language} ${word}: the break must be between two syllables`).toBeDefined();
    }
  }
});
