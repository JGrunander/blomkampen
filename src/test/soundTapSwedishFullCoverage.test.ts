import { expect, it } from "vitest";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { soundTapReveal } from "../content/soundTapReveal";

/**
 * Source-boundary regression, not an actual voice, phonology or device test.
 * Every currently playable Swedish counting task must show the whole spoken
 * answer as separate visible pieces, rather than a single-colour fallback.
 */
for (const [mode, minimum] of [["sentence", 132], ["syllables", 138]] as const) {
  it(`Swedish ${mode}: every active round has explicit, complete count segments`, () => {
    const rounds = playableSoundRounds("sv", mode);
    expect(rounds.length).toBeGreaterThanOrEqual(minimum);
    for (const round of rounds) {
      const expected = round[3]?.taps;
      const reveal = soundTapReveal(round, "sv");
      expect(expected).toBeGreaterThan(0);
      expect(reveal).not.toBeNull();
      expect(reveal?.exactBreaks).toBe(true);
      expect(reveal?.parts).toHaveLength(expected!);
      expect(reveal?.parts.every(part => part.trim().length > 0)).toBe(true);
      const spoken = round[0].normalize("NFC")
        .replace(/[.!?。！？]+\s*$/u, "").trim().replace(/\s+/gu, " ");
      expect(reveal?.parts.join(mode === "sentence" ? " " : "").normalize("NFC")).toBe(spoken);
      expect(reveal?.countLabel).toContain(String(expected));
    }
  });
}

it("Swedish: the ck digraph in nyckelpiga stays inside one clap piece", () => {
  const round = playableSoundRounds("sv", "syllables")
    .find(item => item[0].replace(/[.!?]+$/u, "") === "nyckelpiga");
  expect(round).toBeDefined();
  expect(round?.[3]?.taps).toBe(4);
  const reveal = soundTapReveal(round!, "sv");
  expect(reveal?.exactBreaks).toBe(true);
  expect(reveal?.parts).toEqual(["nyck", "el", "pi", "ga"]);
  expect(reveal?.countLabel).toBe("4 stavelser");
});
