import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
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

// CHANGED CONTENT, OLD NAME. Joakim moved the menu language from teacher mode to the menu of the game on 27 December 2026
// (19.35). He approved keeping the old name (20.09), because the comparison with older versions does not accept a missing test.
// This now checks that teacher mode itself stays with Swedish and English there.
it("lets only Swedish and English be chosen when teacher mode is opened from the game", () => {
  open("/larare?lang=fr&from=sv-en");
  expect(document.documentElement.lang).toBe("en");
});

// CHANGED CONTENT, OLD NAME. Joakim moved the menu language from teacher mode to the menu of the game on 27 December 2026
// (19.35). He approved keeping the old name (20.09), because the comparison with older versions does not accept a missing test.
// This now checks that teacher mode still opens in the other languages.
it("keeps every language outside the part for players", () => {
  open("/larare?lang=fr");
  expect(document.documentElement.lang).toBe("fr");
});

it("shares only the choices that belong to the Swedish and English part", async () => {
  open("/larare?lang=sv&from=sv-en");
  fireEvent.click(screen.getByRole("button", { name: "Välj övning" }));
  const picker = await screen.findByRole("dialog");
  expect(within(picker).getByRole("radio", { name: /Välj en kategori inom Alla ord/ })).toBeVisible();
  expect(picker).not.toHaveTextContent(/Babblarna|Högskoleprovet|Slumpa/);
});
