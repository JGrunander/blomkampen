import {describe, expect, it} from "vitest";
import {additionalSwedishSentences, additionalSwedishSyllables} from "../content/swedishListeningExpansion20261112";
import {swedishSentenceCounts, swedishSyllableCounts, tapRounds} from "../content/swedishListeningPath";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck, soundRoundIdentity} from "../content/soundRoundQueue";
import {soundTapReveal} from "../content/soundTapReveal";
import source from "../content/soundPlay/sv-oral-20261119-111-draft.json";

describe("Swedish Bornholmslek oral expansion", () => {
  it("has 65 new sentence tasks with individually correct spoken word counts", () => {
    expect(additionalSwedishSentences).toHaveLength(65);
    const old = new Set(swedishSentenceCounts.map(([word]) => word.toLocaleLowerCase("sv")));
    for (const [sentence, count] of additionalSwedishSentences) {
      expect(sentence.trim().split(/\s+/u)).toHaveLength(count);
      expect(old.has(sentence.toLocaleLowerCase("sv"))).toBe(false);
      old.add(sentence.toLocaleLowerCase("sv"));
    }
  });
  it("has 58 new explicitly segmented syllable tasks, without repeats", () => {
    expect(additionalSwedishSyllables).toHaveLength(58);
    const old = new Set(swedishSyllableCounts.map(([word]) => word.toLocaleLowerCase("sv")));
    for (const [word, count, parts] of additionalSwedishSyllables) {
      expect(parts.split("|")).toHaveLength(count);
      expect(parts.split("|").join("")).toBe(word);
      expect(old.has(word.toLocaleLowerCase("sv"))).toBe(false);
      old.add(word.toLocaleLowerCase("sv"));
    }
  });
  it("makes all 123 new tasks playable in the modes with tap answer metadata", () => {
    for (const [mode, added] of [["sentence", additionalSwedishSentences], ["syllables", additionalSwedishSyllables]] as const) {
      const rounds = tapRounds(mode);
      const direct = playableSoundRounds("sv", mode);
      expect(rounds).toHaveLength((mode === "sentence" ? swedishSentenceCounts : swedishSyllableCounts).length + added.length);
      expect(direct).toHaveLength(rounds.length);
      for (const [word, answer] of added) {
        const round = direct.find(([prompt]) => prompt === word + ".");
        expect(round).toBeDefined();
        expect(round?.[1]).toBe(String(answer));
        expect(round?.[3]?.taps).toBe(answer);
      }
    }
  });
});

it("activates exactly the five source-reviewed Swedish sentence candidates once in every relevant real queue", () => {
  const pilot = source.sentence.slice(0, 5);
  expect(pilot.map(t => t.id)).toEqual([
    "soundplay.sv.sentence.candidate.001", "soundplay.sv.sentence.candidate.002",
    "soundplay.sv.sentence.candidate.003", "soundplay.sv.sentence.candidate.004",
    "soundplay.sv.sentence.candidate.005",
  ]);
  const direct = playableSoundRounds("sv", "sentence");
  expect(direct).toHaveLength(137);
  expect(new Set(direct.map(soundRoundIdentity)).size).toBe(137);
  const original = [...swedishSentenceCounts, ...additionalSwedishSentences.slice(0, 60)];
  expect(direct.filter(r => !pilot.some(t => t.spokenText + "." === r[0])).map(r => [r[0], Number(r[1])]))
    .toEqual(original.map(([text, count]) => [text + ".", count]));
  expect(playableSoundRounds("sv", "syllables")).toHaveLength(138);
  const pilotKeys = new Set<string>();
  for (const task of pilot) {
    expect(task.language).toBe("sv");
    expect(task.correctCount).toBe(2);
    expect(task.spokenUnits.join(" ")).toBe(task.spokenText);
    const matches = direct.filter(r => r[0] === task.spokenText + ".");
    expect(matches).toHaveLength(1);
    const round = matches[0];
    expect(round[1]).toBe("2");
    expect(round[2]).toEqual([]);
    expect(round[3]).toMatchObject({taps: 2, unit: "ord"});
    expect(soundTapReveal(round, "sv")).toMatchObject({
      exactBreaks: true, countLabel: "2 ord", parts: task.spokenUnits,
    });
    pilotKeys.add(soundRoundIdentity(round));
  }
  expect(pilotKeys.size).toBe(5);
  for (const mode of ["sentence", "all", "course"] as const) {
    const deck = createSoundPlayDeck(playableSoundRounds("sv", mode), mode, () => 0.0073);
    const keys = deck.map(soundRoundIdentity);
    expect(keys.filter(k => pilotKeys.has(k)).sort()).toEqual([...pilotKeys].sort());
  }
  for (const [language, mode] of [["sv", "syllables"], ["sv", "memory"], ["en", "sentence"], ["fi", "sentence"]] as const) {
    expect(playableSoundRounds(language, mode).some(r => pilotKeys.has(soundRoundIdentity(r)))).toBe(false);
  }
});
