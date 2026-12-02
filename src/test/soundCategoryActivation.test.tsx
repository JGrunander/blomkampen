import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import SoundPlayModePicker from "../components/SoundPlayModePicker";
import { approvedSoundPlayBankEntries } from "../content/approvedSoundPlayBanks";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { readApprovedSoundPlayBanks } from "../content/soundPlayBankRegistry";
import { createSoundPlayDeck } from "../content/soundRoundQueue";

vi.mock("@/components/FlowerDisplay", () => ({ default: () => null }));

const initialCount = approvedSoundPlayBankEntries.length;
afterEach(() => {
  approvedSoundPlayBankEntries.splice(initialCount);
  cleanup();
});

function addBank(language: "sv" | "fi", label: string, words: string[]) {
  const id = "qa-category-" + language;
  const bank = { schemaVersion: 1, status: "approved", id, language, mode: "sentence",
    category: { id: "forest", label },
    tasks: [{ id: id + "-1", spokenPrompt: words.join(" "), answer: words.length, answerUnits: words }] };
  approvedSoundPlayBankEntries.push(...readApprovedSoundPlayBanks({ test: bank }, () => false));
}

it("activates the menu and a playable deck independently for each language as its first approved bank arrives", () => {
  addBank("sv", "Ord i skogen", ["Räven", "sover", "här"]);
  const choose = vi.fn();
  const view = render(<SoundPlayModePicker language="fi" value="all" open onChange={choose} />);
  expect(document.querySelector('[data-practice-category="forest"]')).toBeNull();
  view.rerender(<SoundPlayModePicker language="sv" value="all" open onChange={choose} />);
  fireEvent.click(screen.getByRole("button", { name: "Ord i skogen" }));
  expect(choose).toHaveBeenCalledWith("sentence", "forest");
  const swedishChoice = choose.mock.calls[0];
  const game = render(<SwedishSoundPlay language="sv" trainingMode={swedishChoice[0]} categoryId={swedishChoice[1]} muted />);
  view.unmount();
  for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole("button", { name: /Tryck här/ }));
  fireEvent.click(screen.getByRole("button", { name: "Kolla svaret" }));
  expect(screen.getByText("Rätt!")).toBeVisible();
  game.unmount();
  addBank("fi", "Metsän sanat", ["Kettu", "nukkuu", "täällä"]);
  render(<SoundPlayModePicker language="fi" value="all" open onChange={choose} />);
  fireEvent.click(screen.getByRole("button", { name: "Metsän sanat" }));
  for (const language of ["sv", "fi"] as const) {
    const [mode, id] = choose.mock.calls.at(-1)!;
    const deck = createSoundPlayDeck(playableSoundRounds(language, mode, id), mode);
    expect(deck).toHaveLength(1);
    expect(deck[0][3]?.oralTaskId).toBe("qa-category-" + language + "-1");
    expect(deck[0][3]?.taps).toBe(3);
    expect(playableSoundRounds(language, mode)).toContainEqual(deck[0]);
  }
});

it.each([
  ["sv-rim-prov-20261127", "Rim – provspel", "rhyme", 10],
  ["sv-sista-ljud-prov-20261127", "Sista ljudet – provspel", "ending", 98],
  ["sv-forsta-ljud-prov-20261127", "Avvikande första ljud – provspel", "oddOnset", 97],
] as const)("loads registered Swedish preview bank %s through the menu", (id, label, mode, count) => {
  const choose = vi.fn();
  render(<SoundPlayModePicker language="sv" value="all" open onChange={choose} />);
  fireEvent.click(screen.getByRole("button", { name: label }));
  expect(choose).toHaveBeenCalledWith(mode, id);

  const deck = createSoundPlayDeck(playableSoundRounds("sv", mode, id), mode, () => 0.41);
  expect(deck).toHaveLength(count);
  expect(new Set(deck.map(round => round[3]?.oralTaskId)).size).toBe(count);
  for (const round of deck) {
    expect(round[3]?.oralTaskId).toBeTruthy();
    expect(round[2]).toContain(round[1]);
  }
  expect(playableSoundRounds("fi", mode, id)).toEqual([]);
  cleanup();
  render(<SwedishSoundPlay language="sv" trainingMode={mode} categoryId={id} muted />);
  const choices = Array.from(document.querySelectorAll<HTMLButtonElement>(".sound-play-picture-card"));
  expect(choices).toHaveLength(3);
  for (const choice of choices) {
    fireEvent.click(choice);
    if (screen.queryByText("Rätt!")) break;
  }
  expect(screen.getByText("Rätt!")).toBeVisible();
  expect(choices.filter(choice => choice.getAttribute("aria-label")?.endsWith(", rätt svar"))).toHaveLength(1);
});
