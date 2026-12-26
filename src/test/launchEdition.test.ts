import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isLaunchPath, LAUNCH_PATH, teacherPath, teacherReturnPath } from "@/utils/launchEdition";

const search = (path: string) => path.slice(path.indexOf("?"));

describe("the limited Swedish and English part", () => {
  it("recognises only its own address", () => {
    expect(isLaunchPath("/dela/svenska/engelska")).toBe(true);
    expect(isLaunchPath("/dela/svenska/engelska/")).toBe(true);
    for (const path of ["/", "/dela", "/dela/alla-ord"]) expect(isLaunchPath(path)).toBe(false);
  });
  it("returns from teacher mode to where it was opened", () => {
    expect(teacherReturnPath("sv", search(teacherPath("sv", true)))).toBe("/dela/svenska/engelska?lang=sv");
    expect(teacherReturnPath("sv", search(teacherPath("sv")))).toBe("/?lang=sv");
  });
  it("never follows an address given in the URL", () => {
    expect(teacherReturnPath("sv", "?from=https://example.com")).toBe("/?lang=sv");
    expect(teacherReturnPath("sv", "?from=//example.com")).toBe("/?lang=sv");
  });
  it("starts the home screen app in the limited part with an unchanged app identity", () => {
    const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
    expect(manifest).toMatchObject({ id: "/", scope: "/", start_url: LAUNCH_PATH });
    expect(readFileSync("vite.config.ts", "utf8")).toContain(`start_url: "${LAUNCH_PATH}"`);
  });
});
