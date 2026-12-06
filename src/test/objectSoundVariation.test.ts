import { APPROVED_OBJECT_SOUND_CLIPS } from "./approvedObjectSoundClips";
import { describe, it, expect } from "vitest";
import { objectSoundRounds, objectSoundCopy, objectSound } from "../content/objectSoundPlay";
import type { ContentLanguage } from "../content/validation";

describe("object sound option variation", () => {
  for (const language of Object.keys(objectSoundCopy) as ContentLanguage[]) {
    it(`keeps unique valid choices and varies options in ${language}`, () => {
      const first = objectSoundRounds(language, () => 0);
      const second = objectSoundRounds(language, () => 0.99);
      expect(first).toHaveLength(APPROVED_OBJECT_SOUND_CLIPS.length);
      expect(first.map(row => row[3]?.clip).sort()).toEqual([...APPROVED_OBJECT_SOUND_CLIPS].sort());
      expect(second.map(row => row[1])).toEqual(first.map(row => row[1]));
      for (const row of [...first, ...second]) {
        expect(new Set(row[2]).size).toBe(3);
        expect(row[2].filter(choice => choice === row[1])).toHaveLength(1);
      }
      expect(first.map(row => row[2])).not.toEqual(second.map(row => row[2]));
      const identities = objectSoundRounds(language).map(row => [row[1], row[3]?.clip]);
      const alarmGroup = new Set(["phone", "clock", "siren"]);
      const choices = new Map<string, Set<string>>();
      for (let seed = 1; seed <= 40; seed++) {
        let state = seed * 947;
        const random = () => { state = state * 16807 % 2147483647; return state / 2147483647; };
        const rounds = objectSoundRounds(language, random);
        expect(rounds.map(row => [row[1], row[3]?.clip])).toEqual(identities);
        for (const row of rounds) {
          expect(new Set(row[2]).size).toBe(3);
          expect(row[2].filter(choice => choice === row[1])).toHaveLength(1);
          const clips = row[2].map(choice => objectSound(language, choice)?.clip);
          expect(clips.every(Boolean)).toBe(true);
          expect(clips.filter(clip => clip && alarmGroup.has(clip)).length).toBeLessThanOrEqual(1);
          const set = choices.get(row[1]) ?? new Set<string>();
          set.add(JSON.stringify(row[2].filter(word => word !== row[1]).sort()));
          choices.set(row[1], set);
        }
      }
      expect([...choices.values()].every(set => set.size > 1)).toBe(true);
    });
  }
});

it("mixes the original and new pictures in both directions across decks", () => {
  const original = new Set<string>(APPROVED_OBJECT_SOUND_CLIPS.slice(0, 9));
  const crossed = new Set<string>();
  let seed = 739;
  for (let i = 0; i < 100; i++) {
    const rounds = objectSoundRounds("sv", () => (seed = seed * 16807 % 2147483647) / 2147483647);
    const shown = new Set<string>();
    for (const [, answer, options, meta] of rounds) {
      for (const other of options.filter(word => word !== answer)) {
        const id = objectSound("sv", other)!.clip;
        shown.add(id);
        if (original.has(id) !== original.has(meta!.clip!)) crossed.add(meta!.clip!);
      }
    }
    expect(shown.size).toBe(19);
  }
  expect(crossed.size).toBe(19);
});
