// Reproducible, opt-in before/after test in a disposable Git worktree.
// Never writes approved banks in the caller's checkout or in Git.
// Usage: node scripts/probe-sv-count-real-loader-20261127.cjs <exact commit SHA>
// The selected commit must include this script and the two pending banks.
const { execFileSync } = require("node:child_process");
const { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const sha = process.argv[2] || "";
if (!/^[a-f0-9]{40}$/.test(sha)) throw new Error("Give the exact 40-character candidate SHA");
const repo = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const root = mkdtempSync(join(tmpdir(), "spraklekar-bank-qa-"));
const checkout = join(root, "checkout");
const snapshot = join(root, "baseline.json");
const paths = [
  "docs/content-review/sound-play-pending/sv-sentence-registry-prep-20261126.json",
  "docs/content-review/sound-play-pending/sv-syllables-registry-prep-20261126.json",
];
const testPath = "src/test/svCountRealLoaderLocalProbe.test.ts";
const testSource = [
'import { readFileSync, writeFileSync } from "node:fs";',
'import { createHash } from "node:crypto";',
'import { expect, it } from "vitest";',
'import { approvedSoundPlayBankEntries } from "../content/approvedSoundPlayBanks";',
'import { playableSoundRounds } from "../content/playableSoundRounds";',
'import { createSoundPlayDeck, soundRoundIdentity, soundRoundStage } from "../content/soundRoundQueue";',
'import { soundTapReveal } from "../content/soundTapReveal";',
'import { soundPlayModesFor } from "../content/soundPlayModes";',
'import { languageOptions } from "../content/languages";',
'import type { ContentLanguage } from "../content/validation";',
'import type { PracticeMode } from "../content/swedishListeningPath";',
'const paths = ' + JSON.stringify(paths) + ';',
'const banks = paths.map(p => JSON.parse(readFileSync(p, "utf8")) as { mode: "sentence"|"syllables"; status: string; tasks: {id:string;spokenPrompt:string;answer:number;answerUnits:string[]}[] });',
'const tasks = new Map(banks.flatMap(b => b.tasks.map(t => [t.id, { ...t, mode: b.mode }] as const)));',
'const digest = (value:unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");',
'const snapshot = process.env.SOUND_BANK_QA_SNAPSHOT!;',
'const phase = process.env.SOUND_BANK_QA_PHASE;',
'const routes: [ContentLanguage,PracticeMode][] = [["sv","sentence"],["sv","syllables"],["sv","all"],["sv","course"],["sv","memory"], ...languageOptions.filter(o=>o.code!=="sv").map(o=>[o.code,"all"] as [ContentLanguage,PracticeMode])];',
'it("reads actual Vite glob and checks baseline versus temporary approved files", () => {',
'  expect(["before","after"]).toContain(phase);',
'  expect(tasks.size).toBe(1000);',
'  expect(banks.map(b=>b.status)).toEqual(["pending-review","pending-review"]);',
'  for(const mode of ["sentence","syllables","all","course"] as const) expect(soundPlayModesFor("sv").some(o=>o.value===mode)).toBe(true);',
'  const matches = approvedSoundPlayBankEntries.filter(e=>tasks.has(e.round[3]?.oralTaskId ?? ""));',
'  expect(matches).toHaveLength(phase==="before"?0:1000);',
'  const old = phase==="after" ? JSON.parse(readFileSync(snapshot,"utf8")) : {};',
'  const baseline: Record<string,unknown> = {};',
'  for(const [lang,mode] of routes){',
'    const key = lang+"/"+mode;',
'    const raw = playableSoundRounds(lang,mode);',
'    const deck = createSoundPlayDeck(raw,mode,()=>0.41);',
'    const ids = deck.map(r=>r[3]?.oralTaskId ?? "").filter(id=>tasks.has(id));',
'    const identities = deck.map(soundRoundIdentity).sort();',
'    if(phase==="before"){',
'      expect(ids).toHaveLength(0);',
'      baseline[key]={rawCount:raw.length,rawHash:digest(raw),deckCount:deck.length,identityHash:digest(identities)};',
'      continue;',
'    }',
'    const target = lang==="sv" && ["sentence","syllables","all","course"].includes(mode);',
'    const expected = [...tasks.values()].filter(t=>target && (mode==="all"||mode==="course"||t.mode===mode));',
'    const expectedIds = expected.map(t=>t.id).sort();',
'    expect([...ids].sort(),key).toEqual(expectedIds);',
'    expect(raw.length,key).toBe(old[key].rawCount+expected.length);',
'    expect(deck.length,key).toBe(old[key].deckCount+expected.length);',
'    const untouched = raw.filter(r=>!tasks.has(r[3]?.oralTaskId ?? ""));',
'    expect(digest(untouched),key).toBe(old[key].rawHash);',
'    expect(digest(deck.filter(r=>!tasks.has(r[3]?.oralTaskId ?? "")).map(soundRoundIdentity).sort()),key).toBe(old[key].identityHash);',
'    for(const round of deck.filter(r=>tasks.has(r[3]?.oralTaskId ?? ""))){',
'      const t=tasks.get(round[3]!.oralTaskId!)!;',
'      expect(round[1],t.id).toBe(String(t.answer));',
'      expect(round[3],t.id).toMatchObject({taps:t.answer,oralPrompt:t.spokenPrompt.trim(),answerUnits:t.answerUnits,unit:t.mode==="sentence"?"ord":"stavelser"});',
'      expect(soundRoundStage(round),t.id).toBe(t.mode);',
'      expect(soundTapReveal(round,lang),t.id).toMatchObject({exactBreaks:true,parts:t.answerUnits,countLabel:String(t.answer)+" "+(t.mode==="sentence"?"ord":t.answer===1?"stavelse":"stavelser")});',
'    }',
'    if(mode==="course" && lang==="sv") for(const stage of ["sentence","syllables"]){',
'      const counts=deck.filter(r=>soundRoundStage(r)===stage).map(r=>r[3]!.taps!);',
'      expect(counts).toEqual([...counts].sort((a,b)=>a-b));',
'    }',
'    console.log(key, "before",old[key].deckCount,"after",deck.length,"new",ids.length);',
'  }',
'  if(phase==="before") writeFileSync(snapshot,JSON.stringify(baseline,null,2));',
'});',
].join("\n")+"\n";
const six = [
  "src/test/approvedSoundPlayBanks.test.ts",
  "src/test/swedishTapCompleteCoverage.test.ts",
  "src/test/soundMemoryTwoWordRegistry.test.ts",
  "src/test/svPictureRegistryPrep20261126.test.ts",
  "src/test/fiRegistryPrep20261126.test.ts",
  "src/test/svCountRegistryPrep20261127.test.ts",
];
const run = (cmd, args, env = {}) => execFileSync(cmd, args, { cwd:checkout, stdio:"inherit", env:{...process.env,...env} });
let made = false;
try {
  execFileSync("git", ["-C",repo,"worktree","add","--detach",checkout,sha], {stdio:"inherit"});
  made = true;
  const actual = execFileSync("git", ["-C",checkout,"rev-parse","HEAD"], {encoding:"utf8"}).trim();
  if(actual!==sha) throw new Error("Unexpected checkout SHA");
  console.log("Candidate SHA:",actual);
  run("npm",["ci","--no-audit","--no-fund"]);
  run("npm",["run","content:build"]);
  run("npx",["--no-install","vitest","run",...six]);
  writeFileSync(join(checkout,testPath),testSource,{flag:"wx"});
  const probe = phase => run("npx",["--no-install","vitest","run","--testTimeout","120000",testPath],{
    SOUND_BANK_QA_PHASE:phase,SOUND_BANK_QA_SNAPSHOT:snapshot,
  });
  probe("before");
  const dir = join(checkout,"src/content/soundPlay/approved-banks");
  mkdirSync(dir,{recursive:true});
  for(const p of paths){
    const bank=JSON.parse(readFileSync(join(checkout,p),"utf8"));
    if(bank.status!=="pending-review"||bank.language!=="sv"||bank.tasks.length!==500) throw new Error("Unexpected pending bank");
    writeFileSync(join(dir,"qa-only-"+bank.mode+".json"),JSON.stringify({...bank,status:"approved"}),{flag:"wx"});
  }
  probe("after");
  console.log("Technical test only; no linguistic, audio, device or production approval.");
} finally {
  if(made) execFileSync("git",["-C",repo,"worktree","remove","--force",checkout],{stdio:"inherit"});
  rmSync(root,{recursive:true,force:true});
}
