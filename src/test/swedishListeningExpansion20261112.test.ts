import {describe, expect, it} from "vitest";
import {additionalSwedishSentences, additionalSwedishSyllables} from "../content/swedishListeningExpansion20261112";
import {swedishSentenceCounts, swedishSyllableCounts, tapRounds} from "../content/swedishListeningPath";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck, soundRoundIdentity} from "../content/soundRoundQueue";
import {soundTapReveal} from "../content/soundTapReveal";
import source from "../content/soundPlay/sv-oral-20261119-111-draft.json";
import reviewed from "../content/soundPlay/sv-sentence-reviewed.json";

describe("Swedish Bornholmslek oral expansion", () => {
  it("has the baseline and explicitly reviewed sentence tasks with individually correct spoken word counts", () => {
    expect(additionalSwedishSentences).toHaveLength(60 + reviewed.length);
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
  it("makes all expansion tasks playable in the modes with tap answer metadata", () => {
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

it("activates each explicitly reviewed Swedish sentence once in every relevant real queue", () => {
  const pilot = reviewed;
  expect(pilot.slice(0, 5).map(t => t.id)).toEqual([
    "soundplay.sv.sentence.candidate.001", "soundplay.sv.sentence.candidate.002",
    "soundplay.sv.sentence.candidate.003", "soundplay.sv.sentence.candidate.004",
    "soundplay.sv.sentence.candidate.005",
  ]);
  expect(pilot.slice(15, 40).map(t => t.id)).toEqual(Array.from({length:25}, (_,i) => `soundplay.sv.sentence.candidate.${String(i+16).padStart(3,"0")}`));
  expect(new Set(pilot.map(t => t.id)).size).toBe(pilot.length);
  const sourceRows = source.sentence.filter(t => pilot.some(p => p.id === t.id))
    .map(({id, spokenText, correctCount, spokenUnits}) => ({id, spokenText, correctCount, spokenUnits}));
  expect(sourceRows).toEqual(pilot);
  const direct = playableSoundRounds("sv", "sentence");
  expect(direct).toHaveLength(swedishSentenceCounts.length + 60 + pilot.length);
  expect(new Set(direct.map(soundRoundIdentity)).size).toBe(direct.length);
  const original = [...swedishSentenceCounts, ...additionalSwedishSentences.slice(0, 60)];
  expect(direct.filter(r => !pilot.some(t => t.spokenText + "." === r[0])).map(r => [r[0], Number(r[1])]))
    .toEqual(original.map(([text, count]) => [text + ".", count]));
  expect(playableSoundRounds("sv", "syllables")).toHaveLength(138);
  const pilotKeys = new Set<string>();
  for (const task of pilot) {
    expect(task.id).toMatch(/^soundplay\.sv\.sentence\./u);
    expect(task.spokenUnits).toHaveLength(task.correctCount);
    expect(task.spokenUnits.join(" ")).toBe(task.spokenText);
    const matches = direct.filter(r => r[0] === task.spokenText + ".");
    expect(matches).toHaveLength(1);
    const round = matches[0];
    expect(round[1]).toBe(String(task.correctCount));
    expect(round[2]).toEqual([]);
    expect(round[3]).toMatchObject({taps: task.correctCount, unit: "ord"});
    expect(soundTapReveal(round, "sv")).toMatchObject({
      exactBreaks: true, countLabel: `${task.correctCount} ord`, parts: task.spokenUnits,
    });
    pilotKeys.add(soundRoundIdentity(round));
  }
  expect(pilotKeys.size).toBe(pilot.length);
  for (const mode of ["sentence", "all", "course"] as const) {
    const deck = createSoundPlayDeck(playableSoundRounds("sv", mode), mode, () => 0.0073);
    const keys = deck.map(soundRoundIdentity);
    expect(keys.filter(k => pilotKeys.has(k)).sort()).toEqual([...pilotKeys].sort());
  }
  for (const [language, mode] of [["sv", "syllables"], ["sv", "memory"], ["en", "sentence"], ["fi", "sentence"]] as const) {
    expect(playableSoundRounds(language, mode).some(r => pilotKeys.has(soundRoundIdentity(r)))).toBe(false);
  }
});
