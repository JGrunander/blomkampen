import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "fs";
import { join } from "path";
import { existsSync } from "fs";
import { devSettingsCatalog, searchCatalog } from "@/pages/dev/devSettingsCatalog";
const collect = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  if (statSync(p).isDirectory()) return /src\/(test|data)$/.test(p) ? [] : collect(p);
  return /\.(tsx?|css)$/.test(f) ? [readFileSync(p, "utf8")] : [];
});
const source = collect(join(process.cwd(), "src")).join("\n");
describe("devSettingsCatalog", () => {
  it("every documented key exists in the game source", () => {
    for (const e of devSettingsCatalog) {
      const needle = e.kind === "url" ? `get("${e.key}")` : e.key;
      expect(source.includes(needle), e.key).toBe(true);
    }
  });
  it("every source file exists", () => {
    for (const e of devSettingsCatalog) for (const f of e.source.split(", ")) expect(existsSync(join(process.cwd(), f)), f).toBe(true);
  });
  it("search finds entries in sv, en and sr", () => {
    expect(searchCatalog("ljud").length).toBeGreaterThan(0);
    expect(searchCatalog("sound").length).toBeGreaterThan(0);
    expect(searchCatalog("звук").length).toBeGreaterThan(0);
  });
});
