import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import BeginnerSoundPlay from "@/pages/BeginnerSoundPlay";
import { swedishBeginnerDraftBanks } from "@/content/beginnerSwedishThreeLevelDraft";
import { playBornholmslekSuccessTone } from "@/utils/bornholmslekSuccessTone";
import { cancelSpeech, speakText } from "@/utils/speechHelper";

vi.mock("@/utils/speechHelper", () => ({
  speakText: vi.fn(async () => "spoken"), cancelSpeech: vi.fn(),
}));
vi.mock("@/utils/audioMute", () => ({ isAudioMuted: () => false }));
vi.mock("@/utils/bornholmslekSuccessTone", () => ({
  playBornholmslekSuccessTone: vi.fn(() => true), stopBornholmslekSuccessTone: vi.fn(),
}));
vi.mock("@/components/FlowerDisplay", () => ({ default: () => <div data-testid="beginner-flower" /> }));
vi.mock("@/components/WordDisplay", () => ({
  default: ({ word, guessedLetters }: { word:string; guessedLetters:Set<string> }) =>
    <div data-testid="beginner-slots" data-word={word}>
      {Array.from(word).map(letter => guessedLetters.has(letter) ? letter : "_").join("")}
    </div>,
}));
vi.mock("@/components/Keyboard", () => ({
  default: ({ visibleLetters }: {visibleLetters:ReadonlySet<string>}) =>
    <div data-testid="beginner-keys">{Array.from(visibleLetters).sort().join("")}</div>,
}));

const word=()=>screen.getByTestId("beginner-slots").getAttribute("data-word")!;
const slots=()=>screen.getByTestId("beginner-slots").textContent;
const visible=()=>screen.getByTestId("beginner-keys").textContent??"";
const complete=()=>[...word()].slice(1).forEach(key=>fireEvent.keyDown(window,{key}));
const wrong=()=>[...visible()].find(key=>!word().includes(key))!;
const press=(key:string)=>fireEvent.keyDown(window,{key});

describe("Bornholmslek beginner – randomized three-level physical keyboard",()=>{
 it("Easy starts with only the first letter revealed and five distinct keys",()=>{
  render(<BeginnerSoundPlay language="sv" />);
  expect(word().length).toBe(3);
  expect(slots()).toBe(word()[0]+"__");
  expect(visible()).toHaveLength(5);
  expect(new Set(visible()).size).toBe(5);
  expect(screen.getByTestId("beginner-flower")).toBeTruthy();
 });
 it("completes Easy with two guessed letters and keeps the win screen/replay",()=>{
  render(<BeginnerSoundPlay language="sv" />);
  const answer=word();complete();
  const result=within(screen.getByRole("dialog",{name:/BRA JOBBAT!/}));
  expect(result.getByText(answer)).toBeTruthy();
  vi.mocked(speakText).mockClear();
  fireEvent.click(result.getByRole("button",{name:"Läs upp igen"}));
  expect(speakText).toHaveBeenCalledWith(answer,"sv");
  fireEvent.click(result.getByRole("button",{name:"Nästa"}));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(slots()).toBe(word()[0]+"__");
  expect(word()).not.toBe(answer);
 });
 it("replay observes mute after a won round",()=>{
  render(<BeginnerSoundPlay language="sv" muted />);
  complete();vi.mocked(speakText).mockClear();
  fireEvent.click(screen.getByRole("button",{name:"Läs upp igen"}));
  expect(speakText).not.toHaveBeenCalled();
  expect(screen.getByRole("alert").textContent).toContain("Ljudet är avstängt");
 });
 it("rejects invisible and modified physical keys, while backspace undoes the latest letter",()=>{
  render(<BeginnerSoundPlay language="sv" />);
  const answer=word(),initial=answer[0]+"__";
  press("Z");fireEvent.keyDown(window,{key:answer[1],ctrlKey:true});
  expect(slots()).toBe(initial);
  press(answer[1]);expect(slots()).toBe(answer.slice(0,2)+"_");
  press("Backspace");expect(slots()).toBe(initial);
 });
 it("does not intercept guesses inside inputs and dialogs",()=>{
  const {container}=render(<BeginnerSoundPlay language="sv" />);
  const input=document.createElement("input"),dialog=document.createElement("div");
  dialog.setAttribute("role","dialog");container.append(input,dialog);
  fireEvent.keyDown(input,{key:word()[1]});
  fireEvent.keyDown(dialog,{key:word()[1]});
  expect(slots()).toBe(word()[0]+"__");
 });
 it("one incorrect key can be undone without changing the answer",()=>{
  render(<BeginnerSoundPlay language="sv" />);
  const old=word();press(wrong());
  expect(screen.getByLabelText("1 fel av två möjliga")).toBeTruthy();
  press("Backspace");
  expect(screen.getByLabelText("0 fel av två möjliga")).toBeTruthy();
  expect(word()).toBe(old);expect(slots()).toBe(old[0]+"__");
 });
 it("the gentle correct tone plays only for the final missing letter",()=>{
  vi.mocked(playBornholmslekSuccessTone).mockClear();
  render(<BeginnerSoundPlay language="sv" />);
  const answer=word();press(answer[1]);
  expect(playBornholmslekSuccessTone).not.toHaveBeenCalled();
  press(answer[2]);expect(slots()).toBe(answer);
  expect(playBornholmslekSuccessTone).toHaveBeenCalledTimes(1);
  expect(playBornholmslekSuccessTone).toHaveBeenCalledWith({correct:true,alreadySolved:false,muted:false});
  press(answer[2]);expect(playBornholmslekSuccessTone).toHaveBeenCalledTimes(1);
 });
 it("passes mute state to the shared success tone",()=>{
  vi.mocked(playBornholmslekSuccessTone).mockClear();
  render(<BeginnerSoundPlay language="sv" muted />);
  complete();
  expect(playBornholmslekSuccessTone).toHaveBeenCalledWith({correct:true,alreadySolved:false,muted:true});
 });
 it("Medium and Hard begin with all slots empty; Hard uses authored incorrect letters",()=>{
  render(<BeginnerSoundPlay language="sv" />);
  fireEvent.click(screen.getByRole("button",{name:"Medel"}));
  expect(slots()).toBe("___");expect(visible()).toHaveLength(5);
  fireEvent.click(screen.getByRole("button",{name:"Svår"}));
  expect(slots()).toBe("___");expect(visible()).toHaveLength(5);
  const candidate=swedishBeginnerDraftBanks.hard.find(x=>x.word===word());
  expect(candidate).toBeTruthy();
  expect(visible()).toContain(candidate!.incorrectKeys[0]);
  expect(visible()).toContain(candidate!.incorrectKeys[1]);
 });
 it("muting never replays the clue until the child clicks Hör",()=>{
  vi.mocked(speakText).mockClear();
  const {rerender}=render(<BeginnerSoundPlay language="sv" muted={false}/>);
  expect(speakText).toHaveBeenCalledTimes(1);
  vi.mocked(cancelSpeech).mockClear();
  rerender(<BeginnerSoundPlay language="sv" muted/>);
  expect(cancelSpeech).toHaveBeenCalled();
  rerender(<BeginnerSoundPlay language="sv" muted={false}/>);
  expect(speakText).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole("button",{name:"Hör ledtråden"}));
  expect(speakText).toHaveBeenCalledTimes(2);
 });
});
