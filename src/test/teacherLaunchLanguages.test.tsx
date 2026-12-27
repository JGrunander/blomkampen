import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import Larare from "@/pages/Larare";

vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
afterEach(() => { cleanup(); window.history.replaceState({}, "", "/"); });

const openMenu = (address: string) => {
  window.history.replaceState({}, "", address);
  render(<MemoryRouter><Larare /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: /^(Menyspråk|Menu language)/ }));
};

it("lets only Swedish and English be chosen when teacher mode is opened from the game", () => {
  openMenu("/larare?lang=sv&from=sv-en");
  expect(screen.getByRole("button", { name: "English" })).toBeEnabled();
  expect(screen.getByRole("button", { name: "Français" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Français" })).toHaveTextContent("(Kommer)");
});

it("keeps every language outside the part for players", () => {
  openMenu("/larare?lang=sv");
  expect(screen.getByRole("button", { name: "Français" })).toBeEnabled();
});
