import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import BeginnerSoundPlay from "@/pages/BeginnerSoundPlay";
import { reviewedSwedishBeginnerBanks } from "@/content/beginnerSwedishReviewed";
import { playBornholmslekSuccessTone } from "@/utils/bornholmslekSuccessTone";
import { cancelSpeech, speakText } from "@/utils/speechHelper";

// These keyboard scenarios exercise SOL while the game normally shuffles its deck.
vi.mock("@/content/soundRoundQueue", async importOriginal => ({
  ...await importOriginal<typeof import("@/content/soundRoundQueue")>(),
  shuffled: <T,>(items: readonly T[]) => [...items],
}));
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
  default: ({ wrongGuesses, sad }: { wrongGuesses: number; sad: boolean }) =>
    <div data-testid="beginner-flower" data-wrong-guesses={wrongGuesses} data-sad={String(sad)} />,
}));
vi.mock("@/components/WordDisplay", () => ({
  default: ({ word, guessedLetters }: { word: string; guessedLetters: Set<string> }) =>
    <div data-testid="beginner-slots">
      {Array.from(word).map(letter => guessedLetters.has(letter) ? letter : "_").join("")}
    </div>,
}));
vi.mock("@/components/Keyboard", () => ({
  default: ({ visibleLetters, guessedLetters, newWordControl }: { visibleLetters: ReadonlySet<string>; guessedLetters: ReadonlySet<string>; newWordControl: ReactNode }) =>
    <><div data-testid="beginner-keys" data-guessed={Array.from(guessedLetters).sort().join("")}>{Array.from(visibleLetters).sort().join("")}</div>{newWordControl}</>,
}));

describe("Blomkampen nybörjare – actual beginner page keyboard routing", () => {
  it("shows a separate result, replays the answer and starts the next round", () => {
    render(<BeginnerSoundPlay language="sv" />);
    expect(screen.queryByRole("button", { name: "Läs upp igen" })).toBeNull();
    for (const key of ["S", "O", "L"]) fireEvent.keyDown(window, { key });
    const result = within(screen.getByRole("dialog", { name: /BRA JOBBAT!/ }));
    expect(result.getByText("SOL")).toBeTruthy();
    expect(result.queryByRole("button", { name: "Nytt ord" })).toBeNull();
    const replay = result.getByRole("button", { name: "Läs upp igen" });
    vi.mocked(speakText).mockClear();
    fireEvent.click(replay);
    expect(speakText).toHaveBeenCalledWith("SOL", "sv", { notifyMissingVoice: false });
    fireEvent.click(result.getByRole("button", { name: "Nästa" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByTestId("beginner-slots").textContent).toBe("B__");
  });

  it("honors mute when replaying a solved answer", () => {
    render(<BeginnerSoundPlay language="sv" muted />);
    for (const key of ["S", "O", "L"]) fireEvent.keyDown(window, { key });
    vi.mocked(speakText).mockClear();
    fireEvent.click(screen.getByRole("button", { name: "Läs upp igen" }));
    expect(speakText).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("Ljudet är avstängt");
  });

  it("prefills only the first slot and exactly five visible keyboard choices", () => {
    render(<BeginnerSoundPlay language="sv" />);
    expect(screen.getByTestId("beginner-slots").textContent).toBe("S__");
    expect(screen.getByTestId("beginner-keys").textContent).toHaveLength(5);
    expect(screen.getByTestId("beginner-flower")).toBeTruthy();
  });

  it("ignores invisible physical keys and modifiers, then reveals a correct letter and undoes", () => {
    render(<BeginnerSoundPlay language="sv" />);
    fireEvent.keyDown(window, { key: "Z" });
    fireEvent.keyDown(window, { key: "S", ctrlKey: true });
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
    fireEvent.keyDown(input, { key: "S" });
    fireEvent.keyDown(dialog, { key: "S" });
    expect(screen.getByTestId("beginner-slots").textContent).toBe("S__");
  });

  it("undoes the most recent physical distractor without changing the word", () => {
    render(<BeginnerSoundPlay language="sv" />);
    const wrong = reviewedSwedishBeginnerBanks.easy[0].incorrectKeys[0];
    expect(wrong).toBeDefined();
    fireEvent.keyDown(window, { key: wrong! });
    expect(screen.getByTestId("beginner-keys").getAttribute("data-guessed")).toContain(wrong!);
    expect(screen.getByTestId("beginner-flower").getAttribute("data-wrong-guesses")).toBe("0");
    expect(screen.getByTestId("beginner-flower").getAttribute("data-sad")).toBe("false");
    expect(screen.queryByLabelText(/fel av två möjliga/)).toBeNull();
    fireEvent.keyDown(window, { key: "Backspace" });
    expect(screen.getByTestId("beginner-keys").getAttribute("data-guessed")).not.toContain(wrong!);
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

  it("switches levels and restores the current round on undo", () => {
    render(<BeginnerSoundPlay language="sv" />);
    const section=document.querySelector("[data-beginner-play]")!;
    fireEvent.click(screen.getByRole("button",{name:"Medel"}));
    expect(section.getAttribute("data-beginner-level")).toBe("medium");
    expect(screen.getByTestId("beginner-slots").textContent).toBe("___");
    const id=section.getAttribute("data-beginner-current-id");
    fireEvent.click(screen.getByRole("button",{name:"Nytt ord"}));
    fireEvent.click(screen.getByRole("button",{name:"Ångra"}));
    expect(section.getAttribute("data-beginner-current-id")).toBe(id);
    fireEvent.click(screen.getByRole("button",{name:"Svår"}));
    expect(screen.getByTestId("beginner-slots").textContent).toBe("___");
    fireEvent.click(screen.getByRole("button",{name:"Lätt"}));
    expect(screen.getByTestId("beginner-slots").textContent).toBe("B__");
  });
});



describe("English beginner Easy uses the existing shared game", () => {
  it("prefills, hears, answers, restores undo, and advances through the reviewed English deck", () => {
    vi.mocked(speakText).mockClear();
    render(<BeginnerSoundPlay language="en" />);
    const game = document.querySelector("[data-beginner-play]")!;
    expect(game.getAttribute("data-beginner-current-id")).toBe("beginner.en.easy.sun");
    expect(game.getAttribute("data-beginner-task-ids")?.split(" ")).toHaveLength(100);
    expect(game.getAttribute("data-beginner-level-ids")?.split(" ")).toHaveLength(50);
    expect(screen.getByTestId("beginner-slots").textContent).toBe("S__");
    expect(screen.getByTestId("beginner-keys").textContent).toBe("NQSUX");
    expect(screen.getByRole("heading", { name: "Blomkampen beginner" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Medium" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Hard" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Hear the clue" }));
    expect(speakText).toHaveBeenLastCalledWith(expect.stringContaining("bright star"), "en", { notifyMissingVoice: false });
    fireEvent.keyDown(window, { key: "Q" });
    expect(screen.getByTestId("beginner-keys").getAttribute("data-guessed")).toContain("Q");
    expect(screen.getByTestId("beginner-flower").getAttribute("data-wrong-guesses")).toBe("0");
    expect(screen.getByTestId("beginner-flower").getAttribute("data-sad")).toBe("false");
    expect(screen.queryByLabelText(/wrong out of 2/)).toBeNull();
    fireEvent.keyDown(window, { key: "Backspace" });
    expect(screen.getByTestId("beginner-keys").getAttribute("data-guessed")).not.toContain("Q");
    fireEvent.click(screen.getByRole("button", { name: "New word" }));
    expect(game.getAttribute("data-beginner-current-id")).toBe("beginner.en.easy.cat");
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(game.getAttribute("data-beginner-current-id")).toBe("beginner.en.easy.sun");
    fireEvent.keyDown(window, { key: "U" });
    fireEvent.keyDown(window, { key: "N" });
    const result = within(screen.getByRole("dialog", { name: /GREAT JOB!/ }));
    expect(result.getByText("SUN")).toBeTruthy();
    fireEvent.click(result.getByRole("button", { name: "Listen" }));
    expect(speakText).toHaveBeenLastCalledWith("SUN", "en", { notifyMissingVoice: false });
    fireEvent.click(result.getByRole("button", { name: "New word" }));
    expect(screen.getByTestId("beginner-slots").textContent).toBe("C__");
    expect(game.getAttribute("data-beginner-current-id")).toBe("beginner.en.easy.cat");
  });
  it("exhausts all 50 distinct Easy words before reshuffling without immediate repetition", () => {
    render(<BeginnerSoundPlay language="en" muted />);
    const game = document.querySelector("[data-beginner-play]")!;
    const seen = new Set<string>();
    for (let i=0; i<50; i++) {
      const id = game.getAttribute("data-beginner-current-id")!;
      expect(seen.has(id)).toBe(false);
      seen.add(id);
      const slots = screen.getByTestId("beginner-slots").textContent!;
      expect(slots).toMatch(/^[A-Z]__$/);
      fireEvent.click(screen.getByRole("button", {name:"New word"}));
      expect(game.getAttribute("data-beginner-current-id")).not.toBe(id);
    }
    expect(seen.size).toBe(50);
    expect([...seen].sort()).toEqual(game.getAttribute("data-beginner-level-ids")!.split(" ").sort());
  }, 15000);
});

import { reviewedEnglishMediumWords, reviewedEnglishBeginnerBanks as reviewedEnglishBeginnerBanksForMissingVoice } from "@/content/beginnerEnglishReviewed";
describe("English beginner Medium uses reviewed letters and spoken answers",()=>{
 it("starts empty, has fixed keys, retains its queue and replays MAD/RAM/EMU as words",()=>{
  render(<BeginnerSoundPlay language="en"/>);
  const game=document.querySelector("[data-beginner-play]")!;
  fireEvent.click(screen.getByRole("button",{name:"Medium",exact:true}));
  expect(game.getAttribute("data-beginner-level")).toBe("medium");
  expect(game.getAttribute("data-beginner-level-ids")?.split(" ")).toHaveLength(50);
  expect(screen.queryByRole("button",{name:"Hard",exact:true})).toBeNull();
  const heard=new Set<string>();
  for(const row of reviewedEnglishMediumWords){
   expect(game.getAttribute("data-beginner-current-id")).toBe("beginner.en.medium."+row.word.toLowerCase());
   expect(screen.getByTestId("beginner-slots").textContent).toBe("___");
   expect(screen.getByTestId("beginner-keys").textContent).toBe([...row.word,...row.incorrectKeys].sort().join(""));
   if(["MAD","RAM","EMU"].includes(row.word)){
    for(const key of row.word)fireEvent.keyDown(window,{key});
    const result=within(screen.getByRole("dialog",{name:/GREAT JOB!/}));
    expect(result.getByText(row.word)).toBeTruthy();
    vi.mocked(speakText).mockClear();
    fireEvent.click(result.getByRole("button",{name:"Listen",exact:true}));
    expect(speakText).toHaveBeenLastCalledWith(row.word.toLowerCase(),"en", { notifyMissingVoice: false });
    heard.add(row.word);
    fireEvent.click(result.getByRole("button",{name:"New word"}));
   }else fireEvent.click(screen.getByRole("button",{name:"New word",exact:true}));
  }
  expect([...heard].sort()).toEqual(["EMU","MAD","RAM"]);
  fireEvent.click(screen.getByRole("button",{name:"Easy",exact:true}));
  expect(screen.getByTestId("beginner-slots").textContent).toBe("C__");
  fireEvent.click(screen.getByRole("button",{name:"Medium",exact:true}));
  expect(screen.getByTestId("beginner-slots").textContent).toBe("___");
 },15000);
});

describe("Missing speech does not disable beginner gameplay", () => {
  for (const language of ["sv", "en"] as const) {
    it("keeps local audio feedback and the keyboard usable in " + language, async () => {
      vi.mocked(speakText).mockClear();
      vi.mocked(speakText).mockResolvedValueOnce("unavailable");
      render(<BeginnerSoundPlay language={language} />);
      await waitFor(() => expect(screen.getByRole("alert").textContent).toContain(
        language === "sv" ? "Ledtråden kunde inte läsas upp" : "The clue could not be read aloud"
      ));
      expect(speakText).toHaveBeenLastCalledWith(expect.any(String), language, { notifyMissingVoice: false });
      const game = document.querySelector("[data-beginner-play]")!;
      const id = game.getAttribute("data-beginner-current-id")!;
      const row = language === "sv" ? reviewedSwedishBeginnerBanks.easy[0] :
        reviewedEnglishBeginnerBanksForMissingVoice.easy[0];
      fireEvent.keyDown(window, { key: row.incorrectKeys[0] });
      expect(screen.getByTestId("beginner-keys").getAttribute("data-guessed")).toContain(row.incorrectKeys[0]);
      expect(screen.getByTestId("beginner-flower").getAttribute("data-wrong-guesses")).toBe("0");
      for (const key of row.word.slice(1)) fireEvent.keyDown(window, { key });
      const result = within(screen.getByRole("dialog", { name: language === "sv" ? /BRA JOBBAT!/ : /GREAT JOB!/ }));
      expect(result.getByText(row.word, { exact: true })).toBeTruthy();
      fireEvent.click(result.getByRole("button", { name: language === "sv" ? "Nästa" : "New word", exact: true }));
      expect(game.getAttribute("data-beginner-current-id")).not.toBe(id);
    });
  }
});
