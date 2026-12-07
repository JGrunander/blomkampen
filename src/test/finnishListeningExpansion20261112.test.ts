import {describe, expect, it} from "vitest";
import source from "../content/finnishListeningPath.json";
import {additionalFinnishSentences, additionalFinnishSyllables} from "../content/finnishListeningExpansion20261112";
import {finnishSentenceRounds, finnishTapRounds} from "../content/finnishListeningPath";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck, soundRoundIdentity, soundRoundStage} from "../content/soundRoundQueue";

describe("Finnish Bornholmslek: native oral counting expansion", () => {
  it("has 60 distinct Finnish sentences with explicitly recorded spoken word boundaries", () => {
    expect(additionalFinnishSentences).toHaveLength(60);
    const seen = new Set<string>();
    for (const [sentence,count,words] of additionalFinnishSentences) {
      expect(seen.has(sentence.toLocaleLowerCase("fi"))).toBe(false);
      seen.add(sentence.toLocaleLowerCase("fi"));
      expect(words.join(" ")).toBe(sentence);
      expect(words).toHaveLength(count);
      expect(sentence.trim().split(/\s+/u)).toHaveLength(count);
      expect(sentence).not.toMatch(/[-’']/u);
    }
  });

  it("has 60 new Finnish-specific syllable analyses rather than letter counts", () => {
    expect(source.syllables).toHaveLength(32);
    expect(additionalFinnishSyllables).toHaveLength(60);
    const seen = new Set(source.syllables.map(item=>item.word));
    for (const [word,count,units] of additionalFinnishSyllables) {
      expect(seen.has(word),word).toBe(false);
      seen.add(word);
      expect(units.join("")).toBe(word);
      expect(units).toHaveLength(count);
      expect(count).toBeGreaterThanOrEqual(1);
      expect(count).toBeLessThanOrEqual(4);
    }
    const keyed = new Map(additionalFinnishSyllables.map(([word,,parts])=>[word,parts.join("|")]));
    expect(keyed.get("yö")).toBe("yö");
    expect(keyed.get("auto")).toBe("au|to");
    expect(keyed.get("kello")).toBe("kel|lo");
    expect(keyed.get("lamppu")).toBe("lamp|pu");
    expect(keyed.get("polkupyörä")).toBe("pol|ku|pyö|rä");
    expect(keyed.get("sateenkaari")).toBe("sa|teen|kaa|ri");
  });

  it("wires Finnish sentences and syllables into the actual game answer format", () => {
    const sentences=finnishSentenceRounds(),syllables=finnishTapRounds();
    expect(sentences).toHaveLength(384);
    expect(syllables).toHaveLength(286);
    expect(playableSoundRounds("fi","sentence")).toEqual(sentences);
    expect(playableSoundRounds("fi","syllables")).toEqual(syllables);
    for (const [prompt,answer,choices,metadata] of sentences) {
      expect(prompt).toMatch(/\.$/u);
      expect(choices).toEqual([]);
      expect(metadata?.unit).toBe("words");
      expect(metadata?.stage).toBe("sentence");
      expect(metadata?.taps).toBe(Number(answer));
    }
    for (const [prompt,answer,choices,metadata] of syllables) {
      expect(prompt).not.toMatch(/\.$/u);
      expect(choices).toEqual([]);
      expect(metadata?.unit).toBe("syllables");
      expect(metadata?.stage).toBe("syllables");
      expect(metadata?.taps).toBe(Number(answer));
    }
  });

  it("plays all new tasks in mixed and step-by-step modes without changing the separate memory game", () => {
    const all=playableSoundRounds("fi","all");
    const course=playableSoundRounds("fi","course");
    expect(all).toHaveLength(4122);
    expect(createSoundPlayDeck(all,"all",()=>0.5)).toHaveLength(1122);
    expect(createSoundPlayDeck(course,"course",()=>0.5)).toHaveLength(1122);
    for (const [text] of additionalFinnishSentences) {
      expect(all.some(round=>round[0]===text+"."&&round[3]?.stage==="sentence")).toBe(true);
    }
    for (const [word] of additionalFinnishSyllables) {
      expect(all.some(round=>round[0]===word&&round[3]?.stage==="syllables")).toBe(true);
    }
    const ordered=createSoundPlayDeck(course,"course",()=>0.5);
    for (const stage of ["sentence","syllables"]) {
      const counts=ordered.filter(round=>soundRoundStage(round)===stage).map(round=>round[3]!.taps!);
      expect(counts).toEqual([...counts].sort((a,b)=>a-b));
    }
    expect(new Set(ordered.map(soundRoundIdentity)).size).toBe(1122);
    expect(playableSoundRounds("fi","memory")).toHaveLength(5306);
  });
});
