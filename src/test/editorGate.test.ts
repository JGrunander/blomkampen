import { describe, it, expect } from "vitest";
import { resolveIndexView } from "@/pages/dev/previewUrl";
const editorHost = "id-preview--abc.lovable.app";
describe("resolveIndexView", () => {
  it("shows the game outside an iframe", () => {
    expect(resolveIndexView(false, editorHost, "")).toBe("game");
  });
  it("shows the game on the published host even inside an iframe", () => {
    expect(resolveIndexView(true, "blomkampen.lovable.app", "")).toBe("game");
  });
  it("shows the dev panel in an editor iframe", () => {
    expect(resolveIndexView(true, editorHost, "")).toBe("dev-panel");
  });
  it("shows the game preview with preview=1", () => {
    expect(resolveIndexView(true, editorHost, "?lang=sv&preview=1")).toBe("game-preview");
  });
});
