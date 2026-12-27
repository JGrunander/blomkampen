import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { buildCategoryMenu } from "@/content/categoryMenu";
import { automaticMenuLanguage, saveMenuLanguage, savedMenuLanguage, visitorCountry } from "@/utils/menuLanguage";

beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

it("starts in Swedish in Sweden, in English elsewhere and like the words when the country is unknown", () => {
  expect(automaticMenuLanguage("SE", "en")).toBe("sv");
  expect(automaticMenuLanguage("NO", "sv")).toBe("en");
  expect(automaticMenuLanguage("", "fi")).toBe("fi");
});

it("remembers the choice and ignores anything that is not a language", () => {
  expect(savedMenuLanguage()).toBeNull();
  saveMenuLanguage("en");
  expect(savedMenuLanguage()).toBe("en");
  localStorage.setItem("blomkampen.menuLanguage", "nonsense");
  expect(savedMenuLanguage()).toBeNull();
});

it("asks only the address of the game for the country", async () => {
  const ask = vi.fn().mockResolvedValue({ ok: true, text: async () => "h=bkse.pages.dev\nloc=SE\ntls=TLSv1.3\n" });
  vi.stubGlobal("fetch", ask);
  expect(await visitorCountry(new AbortController().signal)).toBe("SE");
  expect(ask).toHaveBeenCalledExactlyOnceWith("/cdn-cgi/trace", expect.anything());
  for (const text of ["<!doctype html>", "loc=XX\n", ""]) {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, text: async () => text }));
    expect(await visitorCountry(new AbortController().signal)).toBe("");
  }
});

it("has the same categories in another menu language", () => {
  const ids = (menu: ReturnType<typeof buildCategoryMenu>) => Object.values(menu).flat().map(option => JSON.stringify(option.filter));
  const english = buildCategoryMenu("en", true), swedishMenu = buildCategoryMenu("en", true, "sv");
  expect(ids(swedishMenu)).toEqual(ids(english));
  expect(swedishMenu.classes[0].label).toBe("Substantiv");
});
