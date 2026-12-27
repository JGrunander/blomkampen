import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import Larare from "@/pages/Larare";
import { saveMenuLanguage } from "@/utils/menuLanguage";

vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
afterEach(() => { cleanup(); localStorage.removeItem("blomkampen.menuLanguage"); window.history.replaceState({}, "", "/"); });

const open = (address: string) => {
  window.history.replaceState({}, "", address);
  render(<MemoryRouter><Larare /></MemoryRouter>);
};

it("has no menu language of its own, and follows the link from the game", () => {
  open("/larare?lang=sv&from=sv-en");
  expect(screen.getByRole("heading", { name: "Lärarläge" })).toBeVisible();
  expect(screen.queryByRole("button", { name: /^(Menyspråk|Menu language)/ })).toBeNull();
});

it("uses the menu language that was chosen in the game", () => {
  saveMenuLanguage("en");
  open("/larare?lang=sv");
  expect(screen.queryByRole("heading", { name: "Lärarläge" })).toBeNull();
  expect(document.documentElement.lang).toBe("en");
});

it("stays with Swedish and English in the part for players", () => {
  open("/larare?lang=fr&from=sv-en");
  expect(document.documentElement.lang).toBe("en");
});
