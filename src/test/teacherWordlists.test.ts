// @vitest-environment jsdom
import { Blob as NodeBlob } from "node:buffer";
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  appendUnique,
  decodeWordlist,
  decodeSharedWordlist,
  encodeWordlist,
  entryIssue,
  loadWordlists,
  parseWordlistText,
  saveWordlist,
  sharedStudentUrl,
  toWordData,
  type Wordlist,
} from "@/utils/teacherWordlists";
import {
  catalogWord,
  completeTeacherWord,
  findTeacherWords,
  teacherCatalogEntries,
} from "@/utils/teacherCatalog";
import { languageOptions } from "@/content/languages";
import { getHintInLanguage } from "@/utils/hintLanguageHelper";
import { teacherText } from "@/content/teacherLocale";
import type {ContentLanguage} from "@/content/validation";
const samples: Record<ContentLanguage, string> = {
  sv: "ÄPPLE",
  fi: "OMENA",
  da: "ÆBLE",
  nb: "EPLE",
  en: "APPLE",
  sr: "ЈАБУКА",
  de: "ÄPFEL",
  es: "ÁRBOL",
  fr: "ŒUF",
  "zh-Hans": "苹果",
  ja: "ねこ",
  ko: "사과",
};
const storage = new Map<string, string>();
beforeEach(() => {
  storage.clear();
  vi.stubGlobal("Blob", NodeBlob);
  vi.stubGlobal("window", { location: { origin: "https://blomkampen.test" } });
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => storage.set(k, v),
  });
});
describe("anonymous teacher vocabulary", () => {
  for (const { code } of languageOptions) {
    it(
      "shares a playable list and separate clue language: " + code,
      async () => {
        const list: Wordlist = {
          id: "teacher",
          name: "<glosor> 🪷",
          lang: code,
          hintLang: "sv",
          createdAt: 123,
          maxWrongGuesses: 3,
          hintDifficulty: "hard",
          words: [
            {
              word: samples[code],
              hint: "En egen ledtråd",
              difficulty: "hard",
            },
          ],
        };
        expect(entryIssue(list.words[0], code)).toBeNull();
        const decoded = decodeWordlist(encodeWordlist(list));
        expect(decoded?.words[0].word).toBe(samples[code]);
        expect(decoded?.hintLang).toBe("sv");
        const url = new URL(await sharedStudentUrl(list));
        expect(url.searchParams.has("lista")).toBe(false);
        const shared = await decodeSharedWordlist(
          new URLSearchParams(url.hash.slice(1)).get("lista")!,
        );
        expect(shared?.maxWrongGuesses).toBe(3);
        expect(shared?.hintDifficulty).toBe("hard");
        saveWordlist(list);
        expect(loadWordlists()[0].hintDifficulty).toBe("hard");
        expect(shared?.words[0].hint).toBe("En egen ledtråd");
        const word = toWordData(shared!)[0];
        expect(word.difficulty).toBe("hard");
        expect(getHintInLanguage(word, code, "sv").hint).toBe(
          "En egen ledtråd.",
        );
        expect(teacherText(code, "title")).toBeTruthy();
      },
    );
  }
  it("reads a second, vague clue from a pasted list", () => {
    expect(parseWordlistText("snö = Vitt på vintern | Man kan bygga av den\nsol = sun")).toEqual([
      { word: "snö", hint: "Vitt på vintern", vagueHint: "Man kan bygga av den" }, { word: "sol", hint: "sun" }]);
  });
  it("shares the clue that the teacher chose for each word", () => {
    const word = (word: string, clue?: "easy" | "hard" | "random") => ({ word, hint: "Lätt " + word, vagueHint: "Vag " + word, ...(clue ? { clue } : {}) });
    const list = (words: Wordlist["words"], hintDifficulty: Wordlist["hintDifficulty"] = "easy"): Wordlist => ({ id: "x", name: "V", lang: "sv", hintLang: "sv", hintDifficulty, words, createdAt: 1 });
    // The same choice for all: a setting of the list, exactly as in older links.
    const same = decodeWordlist(encodeWordlist(list([word("KATT"), word("HUND")], "hard")))!;
    expect(same).toMatchObject({ hintDifficulty: "hard", words: [{ hint: "Lätt KATT", vagueHint: "Vag KATT" }, { hint: "Lätt HUND" }] });
    expect(same.mixedClues).toBeUndefined();
    // Different choices: each word brings only its own clue, and chance only where it was chosen.
    const mixed = decodeWordlist(encodeWordlist(list([word("KATT", "hard"), word("HUND"), word("HÄST", "random"), { word: "SNÖ", hint: "Egen" }])))!;
    const data = toWordData(mixed);
    expect(data.map(w => [w.hint, w.vagueHint, w.randomClue])).toEqual([
      ["Vag KATT", "Vag KATT", undefined], ["Lätt HUND", "Lätt HUND", undefined], ["Lätt HÄST", "Vag HÄST", true], ["Egen", "Egen", undefined],
    ]);
    expect(mixed.mixedClues).toBe(true);
    const hidden = decodeWordlist(encodeWordlist({ ...list([{ ...word("KATT"), silhouette: false }, word("HUND")]), silhouetteHelp: true }))!;
    expect(hidden.words.map(w => [w.silhouette, w.clue])).toEqual([[false, undefined], [undefined, undefined]]);
    // Help at the end is only in lists that say so, so older links play as before.
    expect(mixed.letterHelp).toBeUndefined();
    expect(decodeWordlist(encodeWordlist({ ...list([word("KATT")]), letterHelp: true, silhouetteHelp: true }))).toMatchObject({ letterHelp: true, silhouetteHelp: true });
    expect(toWordData(decodeWordlist(encodeWordlist(list([word("KATT")], "random")))!)[0].randomClue).toBe(true);
  });
  it("keeps old self-contained links readable", () => {
    const payload = Buffer.from(
      JSON.stringify({
        n: "Old",
        l: "en",
        g: "hangman",
        w: [["CAT", "A pet"]],
      }),
    ).toString("base64url");
    expect(decodeWordlist(payload)?.words[0].word).toBe("CAT");
    expect(decodeWordlist(payload)?.maxWrongGuesses).toBe(6);
    expect(decodeWordlist(payload)?.hintDifficulty).toBe("easy");
  });
  it("rejects malformed or impossible answers instead of opening another word bank", () => {
    for (const w of [null, {}, [["x", 99]], [[{}, "hint"]]]) {
      const p = Buffer.from(JSON.stringify({ l: "en", n: "x", w })).toString(
        "base64url",
      );
      expect(decodeWordlist(p)).toBeNull();
    }
    expect(entryIssue({ word: "123", hint: "x" }, "sv")).toBe("word");
    expect(entryIssue({ word: "猫", hint: "x" }, "ja")).toBe("reading");
  });
  it("finds built-in words and clues on all nine languages", () => {
    for (const { code } of languageOptions) {
      const cat = teacherCatalogEntries(code).find(
        (e) => e.conceptId === "core.cat",
      )!;
      expect(cat).toBeTruthy();
      const found = catalogWord(cat, "sv");
      expect(found.hint).toBeTruthy();
      expect(entryIssue(found, code)).toBeNull();
      expect(
        completeTeacherWord(
          { word: cat.displayWord, sourceEntryId: cat.entryId },
          code,
          "sv",
        ).hint,
      ).toBe(found.hint);
    }
  });
  it("never resolves a homonym by list order", () => {
    const matches = findTeacherWords("MUÑECA", "es");
    expect(matches.length).toBeGreaterThan(1);
    expect(
      completeTeacherWord({ word: "MUÑECA" }, "es", "sv").hint,
    ).toBeUndefined();
  });
  it("preserves manual clues and never silently overwrites storage errors", () => {
    const list: Wordlist = {
      id: "x",
      name: "Test",
      lang: "en",
      words: [{ word: "CAT", hint: "Custom" }],
      createdAt: 123,
    };
    saveWordlist(list);
    expect(loadWordlists()[0].createdAt).toBe(123);
    vi.stubGlobal("localStorage", {
      getItem: () => null,
      setItem: () => {
        throw Error("quota");
      },
    });
    expect(() => saveWordlist(list)).toThrow();
  });
  it("keeps oversized legacy lists available for editing and backup", () => {
    const old = {
      id: "old",
      name: "Old list",
      lang: "en",
      words: Array.from({ length: 101 }, () => ({ word: "CAT" })),
      createdAt: 1,
    };
    storage.set("blomkampen.teacher.wordlists", JSON.stringify([old]));
    expect(loadWordlists()[0].words).toHaveLength(101);
  });
  it("deduplicates pasted words and retains accents and phrase separators", () => {
    expect(
      appendUnique(
        [{ word: "ŒUF", hint: "x" }],
        parseWordlistText("œuf = y\nporte-monnaie = z"),
      ).map((w) => w.word),
    ).toEqual(["ŒUF", "porte-monnaie"]);
  });
});

