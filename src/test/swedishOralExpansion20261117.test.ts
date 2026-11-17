import {describe, expect, it} from "vitest";
import {additionalSwedishSentences, additionalSwedishSyllables} from "../content/swedishListeningExpansion20261112";
import {swedishOddOnsetRounds, swedishChallengeSourceIntegrity} from "../content/swedishOralChallenges";
import {tapRounds} from "../content/swedishListeningPath";

const sentences = ["Fågeln kvittrar","Morfar skrattar","Kaninen hoppar","Skolan börjar","Grodan simmar","Barnet visslar","Katten spinner","Jag matar katten","Vi planterar frön","De bakar bullar","Barnet rullar bollen","Jag skalar bananen","Du stänger dörren","Vi plockar svamp","Min pappa tvättar bilen","En liten kanin hoppar","Jag dricker kallt vatten","Vår hund jagar löv","Två fåglar sjunger ute","Barnen hittar en nyckel","En liten flicka cyklar hem","Jag hittar tre gula blommor","Min kompis målar en båt","Vi lägger fyra kottar här","En snäll hund vilar inne","Två glada barn sjunger högt","Min bror bygger en koja","Vi ser månen över huset"] as const;
const syllables = [["mamma","mam|ma"],["pappa","pap|pa"],["melon","me|lon"],["måla","må|la"],["skola","sko|la"],["hjärta","hjär|ta"],["nalle","nal|le"],["kakor","ka|kor"],["smörgås","smör|gås"],["tomat","to|mat"],["vattenflaska","vat|ten|flas|ka"],["leksaker","lek|sa|ker"],["gräsmatta","gräs|mat|ta"],["pyjamas","py|ja|mas"],["blåbär","blå|bär"],["matlåda","mat|lå|da"],["kattunge","katt|un|ge"],["hundkoja","hund|ko|ja"]] as const;

describe("Swedish oral expansion November 17", () => {
 it("adds 28 independently phrased sentences with explicit spoken counts",()=>{
  const existing = new Map(additionalSwedishSentences);
  expect(new Set(sentences).size).toBe(28);
  for(const text of sentences){expect(existing.get(text)).toBe(text.trim().split(/\\s+/).length);}
  const rounds=tapRounds("sentence");
  for(const text of sentences)expect(rounds.filter(r=>r[0]===text+".")).toHaveLength(1);
 });
 it("keeps each new segmentation explicit and concatenatable",()=>{
  const existing = new Map(additionalSwedishSyllables.map(([word, count, split])=>[word,{count,split}]));
  for(const [word,parts] of syllables){
   expect(existing.get(word)?.split).toBe(parts);
   expect(existing.get(word)?.count).toBe(parts.split("|").length);
   expect(parts.replace(/\\|/g,"")).toBe(word);
  }
  expect(tapRounds("syllables").length).toBeGreaterThan(syllables.length);
 });
 it("adds 14 distinctive odd-onset tasks while preserving source integrity",()=>{
  expect(swedishChallengeSourceIntegrity().odd).toBe(30);
  expect(swedishOddOnsetRounds.slice(-14).map(r=>r[1])).toEqual(["mus","tåg","ko","sol","bil","ko","mus","hatt","boll","katt","bil","mus","bil","sol"]);
  for(const r of swedishOddOnsetRounds.slice(-14)){
   expect(r[2]).toHaveLength(3);
   expect(new Set(r[2]).size).toBe(3);
   expect(r[3]?.oralTaskId).toMatch(/^sv-odd-onset-0/);
  }
 });
});
