import {describe, expect, it} from "vitest";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {soundRoundStage} from "../content/soundRoundQueue";

describe("Swedish Bornholmslek listening memory within All/Course", () => {
  for (const mode of ["all", "course"] as const) {
    it(`includes first, middle and last memory questions in ${mode}`, () => {
      const rounds = playableSoundRounds("sv", mode);
      const memory = rounds.filter(round => soundRoundStage(round) === "memory");
      expect(memory.length).toBeGreaterThan(0);
      const found = new Set<number>();
      for (const round of memory) {
        if (round[3]?.sequence && round[3].position !== undefined) {
          const {sequence, position} = round[3];
          expect(sequence).toHaveLength(3);
          expect(new Set(sequence).size).toBe(3);
          expect(sequence[position]).toBe(round[1]);
          expect(round[2]).toHaveLength(3);
          expect(round[2]).toContain(round[1]);
          found.add(position);
        }
      }
      expect([...found].sort()).toEqual([0, 1, 2]);
    });
  }
  it("retains standalone memory and all three positions", () => {
    const memory = playableSoundRounds("sv", "memory");
    const found = new Set(memory.filter(round => round[3]?.sequence).map(round => round[3]!.position));
    expect([...found].sort()).toEqual([0, 1, 2]);
  });
});
