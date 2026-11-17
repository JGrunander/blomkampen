import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import BeginnerSoundPlay from "@/pages/BeginnerSoundPlay";
import { beginnerChoices } from "@/content/beginnerWords";

vi.mock("@/utils/speechHelper", () => ({
  speakText: vi.fn(async () => "spoken"),
  cancelSpeech: vi.fn(),
}));
vi.mock("@/utils/audioMute", () => ({ isAudioMuted: () => false }));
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
  default: ({ visibleLetters }: { visibleLetters: ReadonlySet<string> }) =>
    <div data-testid="beginner-keys">{Array.from(visibleLetters).sort().join("")}</div>,
}));

describe("Blomkampen nybörjare – actual beginner page keyboard routing", () => {
  it("keeps three empty slots and exactly five visible keyboard choices", () => {
    render(<BeginnerSoundPlay language="sv" />);
    expect(screen.getByTestId("beginner-slots").textContent).toBe("___");
    expect(screen.getByTestId("beginner-keys").textContent).toHaveLength(5);
    expect(screen.getByTestId("beginner-flower")).toBeTruthy();
  });

  it("ignores invisible physical keys and modifiers, then reveals a correct letter and undoes", () => {
    render(<BeginnerSoundPlay language="sv" />);
    fireEvent.keyDown(window, { key: "Z" });
    fireEvent.keyDown(window, { key: "S", ctrlKey: true });
    expect(screen.getByTestId("beginner-slots").textContent).toBe("___");
    fireEvent.keyDown(window, { key: "S" });
    expect(screen.getByTestId("beginner-slots").textContent).toBe("S__");
    fireEvent.keyDown(window, { key: "Backspace" });
    expect(screen.getByTestId("beginner-slots").textContent).toBe("___");
  });

  it("does not consume keys typed inside an input or dialog", () => {
    const { container } = render(<BeginnerSoundPlay language="sv" />);
    const input = document.createElement("input");
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    container.append(input, dialog);
    fireEvent.keyDown(input, { key: "S" });
    fireEvent.keyDown(dialog, { key: "S" });
    expect(screen.getByTestId("beginner-slots").textContent).toBe("___");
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
    expect(screen.getByTestId("beginner-slots").textContent).toBe("___");
  });
});
