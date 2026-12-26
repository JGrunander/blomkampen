import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import SpeechSpeedControl from "@/components/SpeechSpeedControl";
import { setKeepSpeechSpeed, setSpeechSpeed, speechSpeedFactor } from "@/utils/speechSpeed";

beforeEach(() => act(() => { setKeepSpeechSpeed(true); setSpeechSpeed(100); }));

it("starts at the ordinary speed and only goes slower, in steps of five", () => {
  expect(speechSpeedFactor()).toBe(1);
  setSpeechSpeed(130); expect(speechSpeedFactor()).toBe(1);
  setSpeechSpeed(20); expect(speechSpeedFactor()).toBe(.5);
  setSpeechSpeed(72); expect(speechSpeedFactor()).toBe(.7);
});

it("keeps the speed for the next task, unless the player turns that off", () => {
  const view = render(<SpeechSpeedControl language="sv" taskKey="a" />);
  act(() => setSpeechSpeed(60));
  view.rerender(<SpeechSpeedControl language="sv" taskKey="b" />);
  expect(speechSpeedFactor()).toBe(.6);
  act(() => setKeepSpeechSpeed(false));
  view.rerender(<SpeechSpeedControl language="sv" taskKey="b" />);
  expect(speechSpeedFactor()).toBe(.6);
  view.rerender(<SpeechSpeedControl language="sv" taskKey="c" />);
  expect(speechSpeedFactor()).toBe(1);
});

it("shows no per cent while it is closed and can return to normal", () => {
  setSpeechSpeed(80);
  render(<SpeechSpeedControl language="sv" taskKey="a" />);
  const trigger = screen.getByRole("button", { name: "Hastighet" });
  expect(trigger).not.toHaveTextContent("%");
  fireEvent.click(trigger);
  expect(screen.getByRole("slider", { name: "Hastighet" })).toHaveValue("80");
  expect(screen.getByRole("checkbox", { name: "Behåll hastigheten" })).toBeChecked();
  fireEvent.click(screen.getByRole("button", { name: "Normal hastighet" }));
  expect(speechSpeedFactor()).toBe(1);
});
