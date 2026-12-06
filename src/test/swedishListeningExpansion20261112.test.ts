import {describe, expect, it} from "vitest";
import {additionalSwedishSentences, additionalSwedishSyllables} from "../content/swedishListeningExpansion20261112";
import {swedishSentenceCounts, swedishSyllableCounts, tapRounds} from "../content/swedishListeningPath";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck, soundRoundIdentity} from "../content/soundRoundQueue";
import {soundTapReveal} from "../content/soundTapReveal";
import source from "../content/soundPlay/sv-oral-20261119-111-draft.json";
import reviewed from "../content/soundPlay/sv-sentence-reviewed.json";
import reviewedSyllables from "../content/soundPlay/sv-syllables-reviewed.json";
import next40Source from "../content/soundPlay/sv-oral-sentences-next40-20261119-draft.json";
import next49SyllablesSource from "../content/soundPlay/sv-oral-syllables-next49-20261119-draft.json";
import restSource0 from "../content/soundPlay/sv-oral-next100-20261120-draft.json";
import restSource1 from "../content/soundPlay/sv-oral-next100b-20261120-draft.json";
import restSource2 from "../content/soundPlay/sv-oral-next100c-20261120-draft.json";
import restSource3 from "../content/soundPlay/sv-oral-next100d-20261120-draft.json";
import restSource4 from "../content/soundPlay/sv-oral-next100e-20261120-draft.json";
import restSource5 from "../content/soundPlay/sv-oral-next100f-20261120-draft.json";
import {createRequire} from "node:module";
import {readFileSync} from "node:fs";

const restSourceDocs = [
  {path:"src/content/soundPlay/sv-oral-next100-20261120-draft.json", data:restSource0},
  {path:"src/content/soundPlay/sv-oral-next100b-20261120-draft.json", data:restSource1},
  {path:"src/content/soundPlay/sv-oral-next100c-20261120-draft.json", data:restSource2},
  {path:"src/content/soundPlay/sv-oral-next100d-20261120-draft.json", data:restSource3},
  {path:"src/content/soundPlay/sv-oral-next100e-20261120-draft.json", data:restSource4},
  {path:"src/content/soundPlay/sv-oral-next100f-20261120-draft.json", data:restSource5},
];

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
  it("has the baseline and reviewed explicitly segmented syllable tasks, without repeats", () => {
    expect(additionalSwedishSyllables).toHaveLength(58 + reviewedSyllables.length);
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
  expect(pilot.slice(40, 90).map(t => t.id)).toEqual(Array.from({length:50}, (_,i) => `soundplay.sv.sentence.candidate.${String(i+41).padStart(3,"0")}`));
  expect(pilot.slice(90, 99).map(t => t.id)).toEqual([91,92,93,94,95,96,97,98,100].map(i => `soundplay.sv.sentence.candidate.${String(i).padStart(3,"0")}`));
  expect(pilot.at(-1)).toEqual({id:"soundplay.sv.sentence.candidate.099", spokenText:"Pappa fyller glaset med vatten", correctCount:5, spokenUnits:["Pappa","fyller","glaset","med","vatten"]});
  expect(pilot.slice(99, 499).map(t => t.id)).toEqual(Array.from({length:400}, (_,i) => `soundplay.sv.sentence.candidate.${String(i+101).padStart(3,"0")}`));
  const sourceRows = [...source.sentence, ...next40Source.sentence, ...restSourceDocs.flatMap(doc => doc.data.sentence)].filter(t => pilot.some(p => p.id === t.id))
    .map(({id, spokenText, correctCount, spokenUnits}) => ({id, spokenText, correctCount, spokenUnits}));
  expect(sourceRows).toEqual([...pilot].sort((a,b)=>a.id.localeCompare(b.id)));
  const direct = playableSoundRounds("sv", "sentence");
  expect(direct).toHaveLength(swedishSentenceCounts.length + 60 + pilot.length);
  expect(new Set(direct.map(soundRoundIdentity)).size).toBe(direct.length);
  const original = [...swedishSentenceCounts, ...additionalSwedishSentences.slice(0, 60)];
  expect(direct.filter(r => !pilot.some(t => t.spokenText + "." === r[0])).map(r => [r[0], Number(r[1])]))
    .toEqual(original.map(([text, count]) => [text + ".", count]));
  expect(playableSoundRounds("sv", "syllables")).toHaveLength(138 + reviewedSyllables.length);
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

it("reimports all reviewed Swedish sentence source IDs idempotently using the actual adapter", () => {
  const require = createRequire(import.meta.url);
  const {planSwedishCountImport} = require("../../scripts/plan-sv-count-import.cjs");
  const core = readFileSync("src/content/swedishListeningPath.ts", "utf8");
  const expansion = readFileSync("src/content/swedishListeningExpansion20261112.ts", "utf8");
  const segments = readFileSync("src/content/soundTapSegments.ts", "utf8");
  const plan = planSwedishCountImport({core, expansion, segments, approvals: reviewed, documents: [
    {path:"src/content/soundPlay/sv-oral-20261119-111-draft.json", data:source},
    {path:"src/content/soundPlay/sv-oral-sentences-next40-20261119-draft.json", data:next40Source},
    ...restSourceDocs,
  ]});
  expect(plan.before).toEqual({sentence:632, syllables:138 + reviewedSyllables.length});
  expect(plan.after).toEqual(plan.before);
  expect(plan.rejected).toEqual([]);
  expect(plan.rows).toHaveLength(500);
  expect(plan.rows.every((row: {status:string; id:string; existingId:string}) => row.status === "already-present" && row.id === row.existingId)).toBe(true);
  expect(plan.nextExpansion).toBe(expansion);
});

it("activates all 494 individually reviewed Swedish syllable tasks once in the actual queues and reveals the explicit spoken segments", () => {
  expect(reviewedSyllables.map(t => t.id)).toEqual([...Array.from({length:500}, (_,i) => String(i+1).padStart(3,"0")).filter(id => !["148","188","292","326","337","354"].includes(id)).map(id => `soundplay.sv.syllables.candidate.${id}`), "soundplay.sv.syllables.candidate.188", "soundplay.sv.syllables.candidate.326", "soundplay.sv.syllables.candidate.354"]);
  expect(reviewedSyllables.at(-3)).toEqual({id:"soundplay.sv.syllables.candidate.188",spokenText:"ostmacka",correctCount:3,spokenUnits:["ost","mack","a"]});
  expect(reviewedSyllables.at(-2)).toEqual({id:"soundplay.sv.syllables.candidate.326",spokenText:"kakao",correctCount:3,spokenUnits:["ka","ka","o"]});
  expect(reviewedSyllables.at(-1)).toEqual({id:"soundplay.sv.syllables.candidate.354",spokenText:"trottoaren",correctCount:4,spokenUnits:["trot","to","a","ren"]});
  expect([...source.syllables,...next49SyllablesSource.syllables,...restSourceDocs.flatMap(doc => doc.data.syllables)].filter(t => reviewedSyllables.some(p => p.id === t.id))
    .map(({id, spokenText, correctCount, spokenUnits}) => ({id, spokenText, correctCount, spokenUnits}))).toEqual([...reviewedSyllables].sort((a,b)=>a.id.localeCompare(b.id)));
  const direct = playableSoundRounds("sv", "syllables");
  expect(direct).toHaveLength(635);
  const baseline = [...swedishSyllableCounts, ...additionalSwedishSyllables.slice(0,58)];
  expect(direct.filter(r => !reviewedSyllables.some(t => t.spokenText + "." === r[0])).map(r => [r[0], Number(r[1])]))
    .toEqual(baseline.map(([word,count]) => [word+".",count]));
  const keys = new Set<string>();
  for (const task of reviewedSyllables) {
    const matches = direct.filter(r => r[0] === task.spokenText + ".");
    expect(matches).toHaveLength(1);
    const round = matches[0];
    expect(round[1]).toBe(String(task.correctCount));
    expect(round[2]).toEqual([]);
    expect(round[3]).toMatchObject({taps:task.correctCount,unit:"stavelser"});
    expect(soundTapReveal(round,"sv")).toMatchObject({exactBreaks:true,countLabel:`${task.correctCount} ${task.correctCount===1?"stavelse":"stavelser"}`,parts:task.spokenUnits});
    keys.add(soundRoundIdentity(round));
  }
  expect(keys.size).toBe(497);
  for (const mode of ["syllables","all","course"] as const) {
    const deck = createSoundPlayDeck(playableSoundRounds("sv", mode),mode,()=>0.0071);
    expect(deck.map(soundRoundIdentity).filter(k=>keys.has(k)).sort()).toEqual([...keys].sort());
  }
  for (const [language,mode] of [["sv","sentence"],["sv","memory"],["en","syllables"],["fi","syllables"]] as const) {
    expect(playableSoundRounds(language,mode).some(r=>keys.has(soundRoundIdentity(r)))).toBe(false);
  }
  const {planSwedishCountImport} = createRequire(import.meta.url)("../../scripts/plan-sv-count-import.cjs");
  const expansion = readFileSync("src/content/swedishListeningExpansion20261112.ts","utf8");
  const plan = planSwedishCountImport({core:readFileSync("src/content/swedishListeningPath.ts","utf8"),expansion,
    segments:readFileSync("src/content/soundTapSegments.ts","utf8"),approvals:reviewedSyllables,
    documents:[{path:"src/content/soundPlay/sv-oral-20261119-111-draft.json",data:source},
      {path:"src/content/soundPlay/sv-oral-syllables-next49-20261119-draft.json",data:next49SyllablesSource},...restSourceDocs]});
  expect(plan.before).toEqual({sentence:632,syllables:635});
  expect(plan.after).toEqual(plan.before);
  expect(plan.rejected).toEqual([]);
  expect(plan.rows).toHaveLength(497);
  expect(plan.rows.every((row:{status:string;id:string;existingId:string})=>row.status==="already-present"&&row.id===row.existingId)).toBe(true);
  expect(plan.nextExpansion).toBe(expansion);
});

// Editorial follow-up to #407: stable IDs, natural wording and unchanged oral facit.
it("preserves the reviewed editorial corrections for sentence IDs 071 and 315", () => {
  const expected = [
    {id:"soundplay.sv.sentence.candidate.071", spokenText:"Katten jagar garnbollen", correctCount:3, spokenUnits:["Katten","jagar","garnbollen"]},
    {id:"soundplay.sv.sentence.candidate.315", spokenText:"Pappa sopar", correctCount:2, spokenUnits:["Pappa","sopar"]},
  ];
  for (const task of expected) {
    expect(reviewed.find(row => row.id === task.id)).toEqual(task);
    const round = playableSoundRounds("sv", "sentence").find(row => row[3]?.oralTaskId === task.id);
    expect(round?.[0]).toBe(task.spokenText + ".");
    expect(round?.[1]).toBe(String(task.correctCount));
    expect(round && soundTapReveal(round, "sv")).toMatchObject({exactBreaks:true, parts:task.spokenUnits});
  }
});
