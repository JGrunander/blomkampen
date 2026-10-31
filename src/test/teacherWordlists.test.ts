// @vitest-environment jsdom
import { Blob as NodeBlob } from "node:buffer";
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  appendUnique,
  lastSharedWordlist,
  rememberSharedWordlist,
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
const samples = {
  sv: "ÄPPLE",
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
        expect(shared?.words[0].hint).toBe("En egen ledtråd");
        const word = toWordData(shared!)[0];
        expect(word.difficulty).toBe("hard");
        expect(getHintInLanguage(word, code, "sv").hint).toBe(
          "En egen ledtråd",
        );
        expect(teacherText(code, "title")).toBeTruthy();
      },
    );
  }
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


it("remembers the last playable list and its settings without an account", () => {
  const list: Wordlist = { id: "x", name: "Week 44", lang: "en", words: [{ word: "CAT", hint: "A pet" }], createdAt: 1, maxWrongGuesses: 12 };
  expect(lastSharedWordlist()).toBeNull();
  rememberSharedWordlist(list);
  expect(lastSharedWordlist()).toMatchObject({ name: "Week 44", maxWrongGuesses: 12 });
  saveWordlist(list);
  expect(loadWordlists()[0].maxWrongGuesses).toBe(12);
  for (const m of [0, 13, 1.5, "3", null]) {
    const payload = Buffer.from(JSON.stringify({v:2,n:"Bad",l:"en",m,w:[["CAT","A pet"]]})).toString("base64url");
    expect(decodeWordlist(payload)).toBeNull();
  }
  expect(() => rememberSharedWordlist({ ...list, maxWrongGuesses: 0 })).not.toThrow();
  expect(lastSharedWordlist()?.maxWrongGuesses).toBe(12);
  vi.stubGlobal("localStorage", { getItem: () => { throw Error("blocked"); }, setItem: () => { throw Error("blocked"); } });
  expect(lastSharedWordlist()).toBeNull();
  expect(() => rememberSharedWordlist(list)).not.toThrow();
});
