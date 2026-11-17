import {describe,expect,it} from "vitest";
import {additionalSwedishSentences,additionalSwedishSyllables} from "../content/swedishListeningExpansion20261112";
import {tapRounds} from "../content/swedishListeningPath";
const sentences=["Barnet dansar","Grisen grymtar","Räven springer","Mormor vinkar","Sköldpaddan kryper","Päronet faller","Bävern simmar","Barnet drömmer","Pojken tvättar bilen","Flickan hoppar högt","Hunden dricker vatten","Pappa öppnar dörren","Mamma matar fågeln","Bävern bygger bo","Vi viker papper","Barnen sparkar boll","Jag hittar en sten","Vi ritar en fjäril","Hunden sover på mattan","Mormor sitter i soffan","Två katter leker ute","Fågeln flyger över skolan","Jag kastar min mössa","Barnen sjunger samma sång","En vit katt går hem","Vi läser en rolig bok","Två små hundar dricker vatten","Jag ser en gul ballong","Min syster hittar en groda","Mamma lägger äpplen i korgen","En pojke öppnar sitt paket","Vi väntar på den stora bussen"];
const syllables=[["tavla","tav|la"],["fåren","få|ren"],["kulan","ku|lan"],["näsan","nä|san"],["örat","ö|rat"],["haren","ha|ren"],["pandan","pan|dan"],["väskan","väs|kan"],["stolen","sto|len"],["segel","se|gel"],["hjulen","hju|len"],["masken","mas|ken"],["båtarna","bå|tar|na"],["bananen","ba|na|nen"],["pennorna","pen|nor|na"],["mössorna","mös|sor|na"],["lejonen","le|jo|nen"],["kaniner","ka|ni|ner"],["blommorna","blom|mor|na"],["smörgåsar","smör|gå|sar"],["fjärilen","fjä|ri|len"],["grodorna","gro|dor|na"],["helikoptern","he|li|kop|tern"],["motorcyklar","mo|tor|cyk|lar"],["papegojor","pa|pe|go|jor"],["banankaka","ba|nan|ka|ka"]];
describe("Swedish 500-stage source expansion",()=>{
it("keeps 32 unique new sentences with exact word counts",()=>{
const found=new Map(additionalSwedishSentences);
expect(new Set(sentences).size).toBe(32);
for(const text of sentences){expect(found.get(text)).toBe(text.trim().split(/\s+/).length);expect(tapRounds("sentence").filter(r=>r[0]===text+".")).toHaveLength(1);}
});
it("keeps 26 independently selected syllable words with explicit splits",()=>{
const found=new Map(additionalSwedishSyllables.map(([w,n,split])=>[w,{n,split}]));
expect(new Set(syllables.map(r=>r[0])).size).toBe(26);
for(const [word,split] of syllables){expect(found.get(word)?.split).toBe(split);expect(found.get(word)?.n).toBe(split.split("|").length);expect(split.replace(/\|/g,"")).toBe(word);expect(tapRounds("syllables").filter(r=>r[0]===word+".")).toHaveLength(1);}
});
  it("prevents sparse oral-bank slots that break Map and runtime iteration", () => {
    for (const bank of [additionalSwedishSentences, additionalSwedishSyllables]) {
      expect(Object.keys(bank)).toHaveLength(bank.length);
      expect(Array.from(bank).every(Boolean)).toBe(true);
    }
    expect(() => new Map(additionalSwedishSentences)).not.toThrow();
    expect(new Set(additionalSwedishSentences.map(([text]) => text.toLocaleLowerCase("sv"))).size)
      .toBe(additionalSwedishSentences.length);
    expect(new Set(additionalSwedishSyllables.map(([word]) => word.toLocaleLowerCase("sv"))).size)
      .toBe(additionalSwedishSyllables.length);
  });

});