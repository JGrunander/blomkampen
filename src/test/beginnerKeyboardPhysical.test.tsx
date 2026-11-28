import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BeginnerSoundPlay from "@/pages/BeginnerSoundPlay";
import { beginnerChoices, beginnerSwedishWords, beginnerSwedishEasyDistractors, initialBeginnerEasyDeck, advanceBeginnerEasyDeck } from "@/content/beginnerWords";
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
  default: ({ visibleLetters, newWordControl }: { visibleLetters: ReadonlySet<string>; newWordControl?: import("react").ReactNode }) =>
    <>{newWordControl}<div data-testid="beginner-keys">{Array.from(visibleLetters).sort().join("")}</div></>,
}));

beforeEach(() => { vi.spyOn(Math, "random").mockReturnValue(0.999999); });
afterEach(() => { vi.restoreAllMocks(); });

describe("Blomkampen nybörjare – actual beginner page keyboard routing", () => {
  it("shows a separate result, replays the answer and starts the next round", () => {
    render(<BeginnerSoundPlay language="sv" />);
    expect(screen.queryByRole("button", { name: "Läs upp igen" })).toBeNull();
    for (const key of ["S", "O", "L"]) fireEvent.keyDown(window, { key });
    const result = within(screen.getByRole("dialog", { name: /BRA JOBBAT!/ }));
    expect(result.getByText("SOL")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Nytt ord" })).toBeNull();
    const replay = result.getByRole("button", { name: "Läs upp igen" });
    vi.mocked(speakText).mockClear();
    fireEvent.click(replay);
    expect(speakText).toHaveBeenCalledWith("SOL", "sv");
    fireEvent.click(result.getByRole("button", { name: "Nästa" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByTestId("beginner-slots").textContent).toBe("B__");
  });

  it("exhausts the real fifty-word bank before reshuffling, including a forced boundary collision", () => {
    const n = beginnerSwedishWords.length;
    let deck = initialBeginnerEasyDeck(n, () => 0.999999);
    const first = [];
    for (let i = 0; i < n; i++) {
      first.push(beginnerSwedishWords[deck.order[deck.next]].word);
      if (i < n - 1) deck = advanceBeginnerEasyDeck(deck);
    }
    expect(new Set(first).size).toBe(50);
    const saved = deck;
    let calls = 0;
    deck = advanceBeginnerEasyDeck(deck, () => calls++ === 0 ? 0 : 0.999999);
    expect(beginnerSwedishWords[deck.order[deck.next]].word).not.toBe(first[n - 1]);
    expect(new Set(deck.order).size).toBe(50);
    expect(saved.order[saved.next]).toBe(n - 1);
  });

  it("honors mute when replaying a solved answer", () => {
    render(<BeginnerSoundPlay language="sv" muted />);
    for (const key of ["S", "O", "L"]) fireEvent.keyDown(window, { key });
    vi.mocked(speakText).mockClear();
    fireEvent.click(screen.getByRole("button", { name: "Läs upp igen" }));
    expect(speakText).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("Ljudet är avstängt");
  });

  it("prefills only the first slot and keeps exactly five keyboard choices", () => {
    render(<BeginnerSoundPlay language="sv" />);
    expect(screen.getByTestId("beginner-slots").textContent).toBe("S__");
    expect(screen.getByTestId("beginner-keys").textContent).toHaveLength(5);
    expect(screen.getByTestId("beginner-flower")).toBeTruthy();
  });

  it("keeps each Swedish Easy target's two curated distractors over every rotation", () => {
    const abc = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ");
    expect(Object.keys(beginnerSwedishEasyDistractors)).toHaveLength(50);
    for (const { word } of beginnerSwedishWords) {
      const wrong = beginnerSwedishEasyDistractors[word];
      expect(wrong).toHaveLength(2);
      expect(new Set(wrong).size).toBe(2);
      expect(wrong.every(key => !word.includes(key) && abc.includes(key))).toBe(true);
      for (let variant = 0; variant < 26; variant++) {
        const expected = new Set([...word, ...wrong]);
        expect(beginnerChoices(word, abc, variant, "sv")).toEqual(expected);
        expect(beginnerChoices(word, abc, variant)).toEqual(expected);
      }
      expect(() => beginnerChoices(word, abc.filter(key => key !== wrong[0]), 0, "sv")).toThrow(/editorial distractors/);
    }
    render(<BeginnerSoundPlay language="sv" />);
    expect(screen.getByTestId("beginner-keys").textContent).toBe("KLOSÄ");
  });

  it("ignores invisible physical keys and modifiers, then reveals a correct letter and undoes", () => {
    render(<BeginnerSoundPlay language="sv" />);
    fireEvent.keyDown(window, { key: "Z" });
    fireEvent.keyDown(window, { key: "O", ctrlKey: true });
    fireEvent.keyDown(window, { key: "S" });
    expect(screen.getByTestId("beginner-slots").textContent).toBe("S__");
    fireEvent.keyDown(window, { key: "O" });
    expect(screen.getByTestId("beginner-slots").textContent).toBe("SO_");
    fireEvent.keyDown(window, { key: "Backspace" });
    expect(screen.getByTestId("beginner-slots").textContent).toBe("S__");
  });

  it("does not consume keys typed inside an input or dialog", () => {
    const { container } = render(<BeginnerSoundPlay language="sv" />);
    const input = document.createElement("input");
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    container.append(input, dialog);
    fireEvent.keyDown(input, { key: "O" });
    fireEvent.keyDown(dialog, { key: "O" });
    expect(screen.getByTestId("beginner-slots").textContent).toBe("S__");
  });

  it("undoes the most recent physical distractor without changing the word", () => {
    render(<BeginnerSoundPlay language="sv" />);
    const wrong = Array.from(beginnerChoices("SOL", Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ")))
      .find(letter => !"SOL".includes(letter));
    expect(wrong).toBeDefined();
    fireEvent.keyDown(window, { key: wrong! });
    expect(screen.getByLabelText("1 fel av två möjliga")).toBeTruthy();
    fireEvent.keyDown(window, { key: "Backspace" });
    expect(screen.getByLabelText("0 fel av två möjliga")).toBeTruthy();
    expect(screen.getByTestId("beginner-slots").textContent).toBe("S__");
  });
  it("plays one gentle success tone only when the final correct letter is entered", () => {
    vi.mocked(playBornholmslekSuccessTone).mockClear();
    render(<BeginnerSoundPlay language="sv" />);
    fireEvent.keyDown(window, { key: "S" });
    fireEvent.keyDown(window, { key: "O" });
    expect(playBornholmslekSuccessTone).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: "L" });
    expect(screen.getByTestId("beginner-slots").textContent).toBe("SOL");
    expect(playBornholmslekSuccessTone).toHaveBeenCalledTimes(1);
    expect(playBornholmslekSuccessTone).toHaveBeenCalledWith({
      correct: true, alreadySolved: false, muted: false,
    });
    fireEvent.keyDown(window, { key: "L" });
    expect(playBornholmslekSuccessTone).toHaveBeenCalledTimes(1);
  });

  it("passes mute state to the shared tone gate instead of bypassing audio preferences", () => {
    vi.mocked(playBornholmslekSuccessTone).mockClear();
    render(<BeginnerSoundPlay language="sv" muted />);
    for (const key of ["S", "O", "L"]) fireEvent.keyDown(window, { key });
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

});

