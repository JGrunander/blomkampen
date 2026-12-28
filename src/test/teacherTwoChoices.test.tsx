import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Larare from "../pages/Larare";

vi.stubGlobal("scrollTo", vi.fn());
afterEach(() => { cleanup(); localStorage.removeItem("blomkampen.teacher.wordlists"); });
const addOwnWord = (word: string, clue: string) => {
  fireEvent.click(screen.getByRole("button", { name: /Skriv ett eget ord|Write your own word/ }));
  const form = document.querySelector<HTMLFormElement>("form.teacher-own")!;
  const [wordField, clueField] = form.querySelectorAll("input");
  fireEvent.change(wordField, { target: { value: word } });
  fireEvent.change(clueField, { target: { value: clue } });
  fireEvent.submit(form);
};
it("teacher mode has the same two choices as the share box", () => {
  render(<MemoryRouter initialEntries={["/larare?lang=sv"]}><Larare /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: /Skapa ordlista|Create a word list/ }));
  // The rules are the second of three steps (owner's yes 28 December 2026).
  addOwnWord("sol", "Vitt som faller på vintern");
  fireEvent.click(screen.getByTestId("teacher-next"));
  // The settings are locked until the teacher says that the pupil may change them.
  expect(screen.getByRole("radio", { name: /^(Låst|Locked)/ })).toBeChecked();
  expect(screen.getByRole("radio", { name: /Eleven får ändra|Pupils may change/ })).not.toBeChecked();
  const mistakes = screen.getByRole("combobox", { name: /Tillåtna felsvar|Wrong guesses/ });
  expect(mistakes).toHaveValue("6");
  fireEvent.change(mistakes, { target: { value: "none" } });
  expect(mistakes).toHaveValue("none");
  fireEvent.change(mistakes, { target: { value: "3" } });
  expect(mistakes).toHaveValue("3");
});

// CHANGED CONTENT, OLD NAME. Joakim moved the menu language from teacher mode to the menu of the game on 27 December 2026
// (19.35). He approved keeping the old name (20.09), because the comparison with older versions does not accept a missing test.
// This now checks that only the words and the clues have a choice here, both with flags.
it("the menu language shows its code, and only the words and the clues have flags", () => {
  render(<MemoryRouter initialEntries={["/larare?lang=sv"]}><Larare /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: /Skapa ordlista|Create a word list/ }));
  const styles = [...document.querySelectorAll("[data-flag-style]")].map(node => node.getAttribute("data-flag-style"));
  expect(styles).toEqual(["plain", "crayon"]);
  expect(document.querySelectorAll("[data-language-code]")).toHaveLength(0);
});

it("a ready-made word has easy, vague or mixed clues, and a word of your own has your clue", () => {
  localStorage.setItem("blomkampen.menuLanguage", "sv");
  render(<MemoryRouter initialEntries={["/larare?lang=sv"]}><Larare /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "Skapa ordlista" }));
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "häst" } });
  fireEvent.click(screen.getAllByRole("button", { name: "Lägg till" })[0]);
  addOwnWord("snö", "Vitt som faller på vintern");
  const choices = screen.getByRole("radiogroup", { name: /HÄST/ });
  expect(within(choices).getAllByRole("radio")).toHaveLength(3);
  expect(within(choices).getByRole("radio", { name: "Lätt" })).toBeChecked();
  expect(screen.getAllByRole("radiogroup")).toHaveLength(1);
  expect(screen.getByLabelText("Din ledtråd", { selector: "ol input" })).toHaveValue("Vitt som faller på vintern");
  fireEvent.click(within(choices).getByRole("radio", { name: "Vag" }));
  // Only a word with a silhouette has the choice, and it is on from the start.
  expect(screen.getByRole("switch", { name: "Siluett: HÄST" })).toBeChecked();
  fireEvent.click(screen.getByTestId("teacher-next"));
  const saved = () => JSON.parse(localStorage.getItem("blomkampen.teacher.wordlists")!)[0];
  expect(saved().words.map((word: { clue?: string }) => word.clue)).toEqual(["hard", undefined]);
  // A choice for all of them replaces the choices for single words.
  fireEvent.click(screen.getByRole("radio", { name: "Blandat" }));
  // Both kinds of help are on from the start and can be switched off (owner's decision 28 December 2026).
  expect(screen.getByRole("switch", { name: /Visa en siluett/ })).toBeChecked();
  fireEvent.click(screen.getByRole("switch", { name: /Visa en bokstav/ }));
  fireEvent.click(screen.getByTestId("teacher-next"));
  expect(saved()).toMatchObject({ hintDifficulty: "random", silhouetteHelp: true, name: "Veckans glosor" });
  expect(saved().letterHelp).toBeUndefined();
  expect(saved().words.some((word: { clue?: string }) => word.clue)).toBe(false);
  expect(screen.getByRole("heading", { name: "Veckans glosor är klar!" })).toBeVisible();
  localStorage.removeItem("blomkampen.menuLanguage");
});

it("a language activity can be shared from teacher mode", () => {
  render(<MemoryRouter initialEntries={["/larare?lang=sv"]}><Larare /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: /Välj övning|Choose an activity/ }));
  const dialog = screen.getByRole("dialog");
  expect(dialog.querySelector(".category-picker-apply")).toBeNull();
  expect(within(dialog).getByRole("button", { name: /Dela övningen|Share the exercise/ })).toHaveAttribute("aria-expanded", "true");
});

it("a word of your own can have two clues, just like the ready-made words", () => {
  localStorage.setItem("blomkampen.menuLanguage", "sv");
  render(<MemoryRouter initialEntries={["/larare?lang=sv"]}><Larare /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "Skapa ordlista" }));
  addOwnWord("snö", "Vitt som faller på vintern");
  expect(screen.queryByRole("radiogroup")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: /Lägg till en vag ledtråd/ }));
  fireEvent.change(screen.getByLabelText("Vag ledtråd"), { target: { value: "Man kan bygga en gubbe av den" } });
  fireEvent.click(within(screen.getByRole("radiogroup")).getByRole("radio", { name: "Blandat" }));
  expect(screen.getByLabelText("Lätt ledtråd")).toHaveValue("Vitt som faller på vintern");
  fireEvent.click(screen.getByTestId("teacher-next"));
  expect(JSON.parse(localStorage.getItem("blomkampen.teacher.wordlists")!)[0].words[0]).toMatchObject({ clue: "random", vagueHint: "Man kan bygga en gubbe av den" });
  localStorage.removeItem("blomkampen.menuLanguage");
});

it("the silhouette can only be chosen when a word has one", () => {
  localStorage.setItem("blomkampen.menuLanguage", "sv");
  render(<MemoryRouter initialEntries={["/larare?lang=sv"]}><Larare /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "Skapa ordlista" }));
  addOwnWord("rättvisa", "Att alla behandlas lika");
  expect(screen.queryByRole("switch")).toBeNull();
  fireEvent.click(screen.getByTestId("teacher-next"));
  expect(screen.getByRole("switch", { name: /Visa en bokstav/ })).toBeChecked();
  expect(screen.queryByRole("switch", { name: /siluett/i })).toBeNull();
  localStorage.removeItem("blomkampen.menuLanguage");
});
