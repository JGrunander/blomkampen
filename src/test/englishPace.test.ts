import { expect, it } from "vitest";
import { ENGLISH_PACE, recordingPace } from "@/utils/privateAudio";

it("plays only the slow English recordings faster, and leaves the Swedish ones and the sounds as they are", () => {
  const english = new Set(["/ljud/cat.mp3"]);
  expect(ENGLISH_PACE).toBe(1.26);
  expect(recordingPace("/ljud/cat.mp3", english)).toBe(1.26);
  expect(recordingPace("/ljud/katt.mp3", english)).toBe(1);
});
