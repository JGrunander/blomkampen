import { describe, expect, it } from "vitest";
import { recordedAll } from "@/utils/privateAudio";
import { spokenCategories, spokenClue, spokenClueParts } from "@/utils/spokenClue";

describe("clues as they are recorded", () => {
  it("reads a gap as a pause and leaves out signs that nobody says", () => {
    expect(spokenClue("Motsatsen till levande: ___.")).toBe("Motsatsen till levande:");
    expect(spokenClue("___ dukar en annan bordet.")).toBe("dukar en annan bordet.");
    expect(spokenClue("I går ___ jag till bussen.")).toBe("I går … jag till bussen.");
    expect(spokenClue("indefinite article · singular")).toBe("indefinite article, singular");
  });
  it("reads an example sentence with the voice of its own language", () => {
    expect(spokenClueParts("Många gånger.\nWe ___ visit the library.", "sv", "en")).toEqual([
      { text: "Många gånger.", language: "sv" }, { text: "We … visit the library.", language: "en" }]);
    expect(spokenClueParts("Swedish — preterite. Complete the blank: «I går ___ jag.»", "en", "sv")).toEqual([
      { text: "Swedish, preterite. Complete the blank:", language: "en" }, { text: "I går … jag.", language: "sv" }]);
    expect(spokenClueParts("Vilken karaktär passar?\nLejonungen i filmen.", "sv", "en").map(part => part.language)).toEqual(["sv", "sv"]);
  });
  it("uses the recordings only when every part has one", () => {
    const list = { effects: {}, speech: { sv: { "djur": "/a.mp3", "ett husdjur som jamar.": "/b.mp3" } } };
    const parts = [{ text: "Djur", language: "sv" }, { text: "Ett husdjur som jamar.", language: "sv" }];
    expect(recordedAll(parts, list)).toEqual(["/a.mp3", "/b.mp3"]);
    expect(recordedAll([...parts, { text: "We … visit.", language: "en" }], list)).toBeUndefined();
    expect(recordedAll([], list)).toBeUndefined();
  });
  it("names the categories without their symbols", () => {
    expect(spokenCategories("sv")).toContain("Djur");
    expect(spokenCategories("en")).toContain("Animals");
  });
});
