import { describe, expect, it } from "vitest";
import { scriptKeys } from "@/components/CharacterInput";
import { entryIssue } from "@/utils/teacherWordlists";

describe("custom teacher answers remain reachable", () => {
  for (const [lang, letters] of [
    ["zh-Hans", ["龘", "靐"]],
    ["ko", ["똠", "힣"]],
  ] as const) {
    it(
      "adds all list characters to both layouts without replacing the public palette: " +
        lang,
      () => {
        const baseline = scriptKeys(lang, "alphabetical");
        const keys = scriptKeys(lang, "alphabetical", [...letters]);
        for (const c of [...baseline, ...letters]) expect(keys).toContain(c);
        expect(keys).toHaveLength(new Set(keys).size);
        expect([...keys].sort()).toEqual(
          scriptKeys(lang, "keyboard", [...letters]).sort(),
        );
      },
    );
  }
  it("rejects kana that the actual keyboard cannot reach", () => {
    expect(entryIssue({ word: "ゝ", hint: "x" }, "ja")).toBe("reading");
    expect(
      entryIssue({ word: "猫", answer: "ねこ", hint: "x" }, "ja"),
    ).toBeNull();
  });
});
