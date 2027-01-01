import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
vi.mock("@/components/FlowerDisplay",()=>({default:({sad,gameWon}:{sad:boolean;gameWon:boolean})=><div data-testid="flower" data-sad={String(sad)} data-won={String(gameWon)}/>}));
vi.mock("@/utils/speechHelper",()=>({speakText:vi.fn(),cancelSpeech:vi.fn()}));
vi.mock("@/content/soundRoundQueue", async importOriginal => ({
  ...await importOriginal<typeof import("@/content/soundRoundQueue")>(),
  createSoundPlayDeck: (rounds: unknown[]) => rounds,
}));
afterEach(cleanup);
it("keeps the instruction visible during feedback and restores the flower on next",()=>{
 render(<SwedishSoundPlay trainingMode="sentence"/>);
 const heading=screen.getByRole("heading",{level:2});
 expect(heading.textContent).toBe("Hur många ord hör du?");
 // Listen first, then the question right above the answers (owner's decision 1 January 2027).
 expect(screen.getByTestId("sound-play-focus").nextElementSibling).toBe(document.querySelector(".sound-play-compact-actions"));
 expect(heading.nextElementSibling).toBe(document.querySelector(".sound-play-answer-area"));
 expect(screen.getByTestId("flower").getAttribute("data-sad")).toBe("false");
 const tap=()=>fireEvent.click(screen.getByRole("button",{name:/Tryck här/}));
 const check=()=>fireEvent.click(screen.getByRole("button",{name:"Kolla svaret"}));
 tap();check();
 expect(screen.getByTestId("flower").getAttribute("data-sad")).toBe("true");
 tap();tap();check();
 expect(screen.getByText("Rätt!")).toBeTruthy();
 expect(heading.textContent).toBe("Hur många ord hör du?");
 expect(screen.getByTestId("sound-play-revealed-answer")).toBeTruthy();
 fireEvent.click(screen.getByRole("button",{name:"Nästa"}));
 expect(screen.getByTestId("flower").getAttribute("data-sad")).toBe("false");
});
it("shows a sad face after a wrong picture choice",()=>{
 render(<SwedishSoundPlay trainingMode="listen"/>);
 const cards=()=>Array.from(document.querySelectorAll<HTMLButtonElement>(".sound-play-picture-card"));
 const labels=()=>cards().map(button=>button.getAttribute("aria-label"));
 const before=labels();
 expect(before).toHaveLength(3);
 expect(before).toContain("Telefon");
 const wrong=cards().find(button=>button.getAttribute("aria-label")!=="Telefon");
 expect(wrong).toBeTruthy();
 fireEvent.click(wrong!);
 expect(labels()).toEqual(before);
 expect(screen.getByTestId("flower").getAttribute("data-sad")).toBe("true");
 fireEvent.click(screen.getByRole("button",{name:"Telefon"}));
 expect(screen.getByTestId("flower").getAttribute("data-won")).toBe("true");
 expect(screen.getByTestId("flower").getAttribute("data-sad")).toBe("false");
});
