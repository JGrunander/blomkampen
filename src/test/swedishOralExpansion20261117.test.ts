import {describe, expect, it} from "vitest";
import {additionalSwedishSentences, additionalSwedishSyllables} from "../content/swedishListeningExpansion20261112";
import {swedishOddOnsetRounds, swedishRemovePartRounds, swedishChallengeSourceIntegrity} from "../content/swedishOralChallenges";
import {tapRounds} from "../content/swedishListeningPath";

const sentences = ["Fågeln kvittrar","Morfar skrattar","Kaninen hoppar","Skolan börjar","Grodan simmar","Barnet visslar","Katten spinner","Jag matar katten","Vi planterar frön","De bakar bullar","Barnet rullar bollen","Jag skalar bananen","Du stänger dörren","Vi plockar svamp","Min pappa tvättar bilen","En liten kanin hoppar","Jag dricker kallt vatten","Vår hund jagar löv","Två fåglar sjunger ute","Barnen hittar en nyckel","En liten flicka cyklar hem","Jag hittar tre gula blommor","Min kompis målar en båt","Vi lägger fyra kottar här","En snäll hund vilar inne","Två glada barn sjunger högt","Min bror bygger en koja","Vi ser månen över huset"] as const;
const syllables = [["mamma","mam|ma"],["pappa","pap|pa"],["melon","me|lon"],["måla","må|la"],["skola","sko|la"],["hjärta","hjär|ta"],["nalle","nal|le"],["kakor","ka|kor"],["smörgås","smör|gås"],["tomat","to|mat"],["vattenflaska","vat|ten|flas|ka"],["leksaker","lek|sa|ker"],["gräsmatta","gräs|mat|ta"],["pyjamas","py|ja|mas"],["blåbär","blå|bär"],["matlåda","mat|lå|da"],["kattunge","katt|un|ge"],["hundkoja","hund|ko|ja"]] as const;

describe("Swedish oral expansion November 17", () => {
 it("adds 28 independently phrased sentences with explicit spoken counts",()=>{
  const existing = new Map(additionalSwedishSentences);
  expect(new Set(sentences).size).toBe(28);
  for(const text of sentences){expect(existing.get(text)).toBe(text.trim().split(/\s+/).length);}
  const rounds=tapRounds("sentence");
  for(const text of sentences)expect(rounds.filter(r=>r[0]===text+".")).toHaveLength(1);
 });
 it("keeps each new segmentation explicit and concatenatable",()=>{
  const existing = new Map(additionalSwedishSyllables.map(([word, count, split])=>[word,{count,split}]));
  for(const [word,parts] of syllables){
   expect(existing.get(word)?.split).toBe(parts);
   expect(existing.get(word)?.count).toBe(parts.split("|").length);
   expect(parts.replace(/\|/g,"")).toBe(word);
  }
  expect(tapRounds("syllables").length).toBeGreaterThan(syllables.length);
 });
 it("adds 14 distinctive odd-onset tasks while preserving source integrity",()=>{
  expect(swedishChallengeSourceIntegrity().odd).toBe(50);
  expect(swedishOddOnsetRounds.slice(16,30).map(r=>r[1])).toEqual(["mus","tåg","ko","sol","bil","ko","mus","hatt","boll","katt","bil","mus","bil","sol"]);
  for(const r of swedishOddOnsetRounds.slice(16,30)){
   expect(r[2]).toHaveLength(3);
   expect(new Set(r[2]).size).toBe(3);
   expect(r[3]?.oralTaskId).toMatch(/^sv-odd-onset-0/);
  }
 });
 it("adds 20 distinct odd-first-sound triads and reaches 50 source tasks",()=>{
  expect(swedishChallengeSourceIntegrity().odd).toBe(50);
  const added=swedishOddOnsetRounds.slice(-20);
  expect(added).toHaveLength(20);
  expect(new Set(added.map(r=>r[2].join("|"))).size).toBe(20);
  for(const row of added){
   expect(new Set(row[2]).size).toBe(3);
   expect(row[2]).toContain(row[1]);
   expect(row[3]?.oralTaskId).toMatch(/^sv-odd-onset-0/);
  }
 });
 it("adds 32 independently cued remove-part exercises and reaches 50 source tasks",()=>{
  expect(swedishChallengeSourceIntegrity().removal).toBe(50);
  const added=swedishRemovePartRounds.slice(-32);
  expect(added).toHaveLength(32);
  expect(new Set(added.map(r=>String(r[3]?.compoundWord)+"|"+String(r[3]?.removedPart))).size).toBe(32);
  for(const row of added){
   expect(new Set(row[2]).size).toBe(3);
   expect(row[2]).toContain(row[1]);
   expect(row[3]?.oralTaskId).toMatch(/^sv-remove-part-0/);
  }
 });

});
