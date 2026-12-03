import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { SoundPictureLabel } from "@/components/SoundPictureLabel";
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
  expect(soundPictureSyllables("sv", "Sköldpadda")).toEqual(["Sköldpadda"]);
});
