import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import GameCategorySelector from "@/components/GameCategorySelector";
import SwedishSoundPlay from "@/pages/SwedishSoundPlay";

afterEach(cleanup);
it("applies the listening mode through the category menu", () => {
  const select = vi.fn();
  render(<GameCategorySelector language="sv" wordFilter={{type:"all"}} onWordFilterChange={vi.fn()} onSoundPlay={select} />);
  fireEvent.click(screen.getByRole("button", {name:"Alla ord"}));
  fireEvent.click(screen.getByRole("radio", {name:/Bornholmslek/}));
  fireEvent.change(screen.getByLabelText("Välj lek"), {target:{value:"order"}});
  expect(select).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", {name:"Träna Bornholmslek"}));
  expect(select).toHaveBeenCalledWith("order");
});
it("switches between the two exercise banks from inside a game", () => {
  render(<SwedishSoundPlay muted />);
  for (const [mode, question] of [["order", /Vilken bild nämns först/], ["sounds", /Vad rimmar på sol/]] as const) {
    fireEvent.change(screen.getByLabelText("Välj lek"), {target:{value:mode}});
    fireEvent.click(screen.getByRole("button", {name:"Starta Bornholmslek"}));
    expect(screen.getByRole("heading", {name:question})).toBeVisible();
  }
});
