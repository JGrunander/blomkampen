import type { ReactNode } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import BeginnerSoundPlay from "@/pages/BeginnerSoundPlay";
import { beginnerSwedishWords } from "@/content/beginnerWords";
import { playBornholmslekSuccessTone } from "@/utils/bornholmslekSuccessTone";
import { cancelSpeech, speakText } from "@/utils/speechHelper";

vi.mock("@/utils/speechHelper", () => ({
  speakText: vi.fn(async () => "spoken"),
  cancelSpeech: vi.fn(),
}));
vi.mock("@/utils/audioMute", () => ({ isAudioMuted: () => false }));
vi.mock("@/utils/bornholmslekSuccessTone", () => ({
  playBornholmslekSuccessTone: vi.fn(() => true),
  stopBornholmslekSuccessTone: vi.fn(),
}));
vi.mock("@/components/FlowerDisplay", () => ({
  default: () => <div data-testid="beginner-flower" />,
}));
vi.mock("@/components/WordDisplay", () => ({
  default: ({ word, guessedLetters }: { word: string; guessedLetters: Set<string> }) =>
    <div data-testid="beginner-slots">
      {Array.from(word).map(letter => guessedLetters.has(letter) ? letter : "_").join("")}
    </div>,
}));
vi.mock("@/components/Keyboard", () => ({
  default: ({ visibleLetters, newWordControl }: { visibleLetters: ReadonlySet<string>; newWordControl?: ReactNode }) =>
    <><div data-testid="beginner-keys">{Array.from(visibleLetters).sort().join("")}</div>{newWordControl}</>,
}));

const answer = () => beginnerSwedishWords.find(row => screen.queryByText(row.clue, { exact: true }))!.word;
const initialSlots = () => answer()[0] + "__";
const press = (key: string) => fireEvent.keyDown(window, { key });
const solve = () => { const word = answer(); for (const key of word.slice(1)) press(key); return word; };

describe("Blomkampen nybörjare – actual beginner page keyboard routing", () => {
  it("shows a separate result, replays the answer and starts the next round", () => {
    render(<BeginnerSoundPlay language="sv" />);
    expect(screen.queryByRole("button", { name: "Läs upp igen" })).toBeNull();
    const word = solve();
    const result = within(screen.getByRole("dialog", { name: /BRA JOBBAT!/ }));
    expect(result.getByText(word)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Nytt ord" })).toBeNull();
    const replay = result.getByRole("button", { name: "Läs upp igen" });
    vi.mocked(speakText).mockClear();
    fireEvent.click(replay);
    expect(speakText).toHaveBeenCalledWith(word, "sv");
    fireEvent.click(result.getByRole("button", { name: "Nästa" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByTestId("beginner-slots").textContent).toBe(initialSlots());
  });

  it("honors mute when replaying a solved answer", () => {
    render(<BeginnerSoundPlay language="sv" muted />);
    solve();
    vi.mocked(speakText).mockClear();
    fireEvent.click(screen.getByRole("button", { name: "Läs upp igen" }));
    expect(speakText).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("Ljudet är avstängt");
  });

  it("prefills the first slot and exactly five visible keyboard choices", () => {
    render(<BeginnerSoundPlay language="sv" />);
    expect(screen.getByTestId("beginner-slots").textContent).toBe(initialSlots());
    expect(screen.getByTestId("beginner-keys").textContent).toHaveLength(5);
    expect(screen.getByTestId("beginner-flower")).toBeTruthy();
  });

  it("ignores invisible physical keys and modifiers, then reveals a correct letter and undoes", () => {
    render(<BeginnerSoundPlay language="sv" />);
    const word = answer();
    const keys = screen.getByTestId("beginner-keys").textContent!;
    press(Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ").find(letter => !keys.includes(letter))!);
    fireEvent.keyDown(window, { key: word[1], ctrlKey: true });
    press(word[0]);
    press("Backspace");
    expect(screen.getByTestId("beginner-slots").textContent).toBe(initialSlots());
    press(word[1]);
    expect(screen.getByTestId("beginner-slots").textContent).toBe(word.slice(0, 2) + "_");
    fireEvent.keyDown(window, { key: "Backspace" });
    expect(screen.getByTestId("beginner-slots").textContent).toBe(initialSlots());
  });

  it("does not consume keys typed inside an input or dialog", () => {
    const { container } = render(<BeginnerSoundPlay language="sv" />);
    const input = document.createElement("input");
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    container.append(input, dialog);
    fireEvent.keyDown(input, { key: answer()[1] });
    fireEvent.keyDown(dialog, { key: answer()[1] });
    expect(screen.getByTestId("beginner-slots").textContent).toBe(initialSlots());
  });

  it("undoes the most recent physical distractor without changing the word", () => {
    render(<BeginnerSoundPlay language="sv" />);
    const word = answer();
    const wrong = Array.from(screen.getByTestId("beginner-keys").textContent!)
      .find(letter => !word.includes(letter));
    expect(wrong).toBeDefined();
    fireEvent.keyDown(window, { key: wrong! });
    expect(screen.getByLabelText("1 fel av två möjliga")).toBeTruthy();
    fireEvent.keyDown(window, { key: "Backspace" });
    expect(screen.getByLabelText("0 fel av två möjliga")).toBeTruthy();
    expect(screen.getByTestId("beginner-slots").textContent).toBe(initialSlots());
  });
  it("plays one gentle success tone only when the final correct letter is entered", () => {
    vi.mocked(playBornholmslekSuccessTone).mockClear();
    render(<BeginnerSoundPlay language="sv" />);
    const word = answer();
    press(word[0]);
    press(word[1]);
    expect(playBornholmslekSuccessTone).not.toHaveBeenCalled();
    press(word[2]);
    expect(screen.getByTestId("beginner-slots").textContent).toBe(word);
    expect(playBornholmslekSuccessTone).toHaveBeenCalledTimes(1);
    expect(playBornholmslekSuccessTone).toHaveBeenCalledWith({
      correct: true, alreadySolved: false, muted: false,
    });
    press(word[2]);
    expect(playBornholmslekSuccessTone).toHaveBeenCalledTimes(1);
  });

  it("passes mute state to the shared tone gate instead of bypassing audio preferences", () => {
    vi.mocked(playBornholmslekSuccessTone).mockClear();
    render(<BeginnerSoundPlay language="sv" muted />);
    solve();
    expect(playBornholmslekSuccessTone).toHaveBeenCalledWith({
      correct: true, alreadySolved: false, muted: true,
    });
  });

  it("never automatically replays an existing clue when the mute setting changes", () => {
    vi.mocked(speakText).mockClear();
    const { rerender } = render(<BeginnerSoundPlay language="sv" muted={false} />);
    expect(speakText).toHaveBeenCalledTimes(1);
    vi.mocked(cancelSpeech).mockClear();
    rerender(<BeginnerSoundPlay language="sv" muted />);
    // Muting cancels speech currently in progress.
    expect(cancelSpeech).toHaveBeenCalled();
    rerender(<BeginnerSoundPlay language="sv" muted={false} />);
    // Unmuting must not trigger the same clue a second time.
    expect(speakText).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Hör ledtråden" }));
    expect(speakText).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button", { name: "Nytt ord" }));
    expect(speakText).toHaveBeenCalledTimes(3);
  });

  it("restores the full deck and guesses after New word undo", () => {
    render(<BeginnerSoundPlay language="sv" />);
    const word = answer();
    press(word[1]);
    fireEvent.click(screen.getByRole("button", { name: "Nytt ord" }));
    const nextWord = answer();
    expect(nextWord).not.toBe(word);
    fireEvent.click(screen.getByRole("button", { name: "Ångra" }));
    expect(answer()).toBe(word);
    expect(screen.getByTestId("beginner-slots").textContent).toBe(word.slice(0, 2) + "_");
    fireEvent.click(screen.getByRole("button", { name: "Nytt ord" }));
    expect(answer()).toBe(nextWord);
  });
});

