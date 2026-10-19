import { describe, it, expect } from "vitest";
import { previewUrl } from "@/pages/dev/previewUrl";
describe("previewUrl", () => {
  it("always includes lang and preview=1", () => {
    for (const l of ["sv", "en", "sr"]) {
      const p = new URLSearchParams(previewUrl(l).split("?")[1]);
      expect(p.get("lang")).toBe(l);
      expect(p.get("preview")).toBe("1");
    }
  });
  it("throws on unknown language", () => {
    expect(() => previewUrl("de")).toThrow();
    expect(() => previewUrl("")).toThrow();
  });
});
