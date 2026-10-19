import { describe, it, expect } from "vitest";
import { resolveIndexView, isTrustedPreviewMessage } from "@/pages/dev/previewUrl";
const editorHost = "id-preview--b456133e-9a8b.lovable.app";
describe("resolveIndexView", () => {
  it("shows the game outside an iframe", () => {
    expect(resolveIndexView(false, editorHost, "")).toBe("game");
  });
  it("never shows the panel on the published host, even with ?dev=1", () => {
    expect(resolveIndexView(true, "blomkampen.lovable.app", "?dev=1")).toBe("game");
    expect(resolveIndexView(false, "blomkampen.lovable.app", "?dev=1")).toBe("game");
  });
  it("never shows the panel on a custom domain", () => {
    expect(resolveIndexView(true, "www.blomkampen.se", "?dev=1")).toBe("game");
  });
  it("shows the dev panel in an editor iframe", () => {
    expect(resolveIndexView(true, editorHost, "")).toBe("dev-panel");
  });
  it("shows the game preview with preview=1", () => {
    expect(resolveIndexView(true, editorHost, "?lang=sv&preview=1")).toBe("game-preview");
  });
});
describe("isTrustedPreviewMessage", () => {
  const own = {} as Window;
  const origin = "http://localhost:8080";
  it("accepts same-origin messages from our iframe", () => {
    expect(isTrustedPreviewMessage({ origin, source: own, data: { type: "preview-back" } }, origin, [own])).toBe(true);
  });
  it("rejects other origins", () => {
    expect(isTrustedPreviewMessage({ origin: "https://evil.example", source: own, data: { type: "toggle-lock" } }, origin, [own])).toBe(false);
  });
  it("rejects windows that are not our iframes", () => {
    expect(isTrustedPreviewMessage({ origin, source: {} as Window, data: { type: "toggle-lock" } }, origin, [own])).toBe(false);
  });
});
