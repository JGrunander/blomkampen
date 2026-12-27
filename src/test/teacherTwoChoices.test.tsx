import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Larare from "../pages/Larare";

afterEach(cleanup);
it("teacher mode has the same two choices as the share box", () => {
  render(<MemoryRouter initialEntries={["/larare?lang=sv"]}><Larare /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: /Skapa ordlista|Create a word list/ }));
  expect(screen.getAllByRole("checkbox")).toHaveLength(1);
  expect(screen.getByRole("checkbox", { name: /Låt eleven ändra inställningarna|Let the pupil change the settings/ })).not.toBeChecked();
  const mistakes = screen.getByRole("combobox", { name: /Tillåtna felsvar|Wrong guesses/ });
  expect(mistakes).toHaveValue("6");
  fireEvent.change(mistakes, { target: { value: "none" } });
  expect(mistakes).toHaveValue("none");
  fireEvent.change(mistakes, { target: { value: "3" } });
  expect(mistakes).toHaveValue("3");
});

it("the menu language shows its code, and only the words and the clues have flags", () => {
  render(<MemoryRouter initialEntries={["/larare?lang=sv"]}><Larare /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: /Skapa ordlista|Create a word list/ }));
  const styles = [...document.querySelectorAll("[data-flag-style]")].map(node => node.getAttribute("data-flag-style"));
  expect(styles).toEqual(["code", "plain", "crayon"]);
  expect(document.querySelectorAll("[data-language-code]")).toHaveLength(1);
});
