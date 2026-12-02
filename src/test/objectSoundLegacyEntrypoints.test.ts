import {describe,it,expect} from "vitest";
import type {ContentLanguage} from "../content/validation";
import {objectSound,objectSoundRounds} from "../content/objectSoundPlay";
import {guidedRounds} from "../content/swedishListeningPath";
import {englishGuidedRounds,englishTapRounds} from "../content/englishListeningPath";
import {playableSoundRounds} from "../content/playableSoundRounds";

// Source-level runtime tests, not actual headphone listening or physical iPad acceptance.
const locales:readonly ContentLanguage[]=[
 "sv","en","fi","nb","da","de","es","fr","sr","zh-Hans","ja","ko"
];
const removed=new Set(["rain","snowstorm","ticking","knock"]);

describe("Bornholmslek: no legacy nature/clock sound routes",()=>{
 it("keeps the Swedish and English historical helper APIs on the filtered active bank",()=>{
  expect(guidedRounds("listen")).toEqual(objectSoundRounds("sv"));
  expect(englishGuidedRounds("listen")).toEqual(objectSoundRounds("en"));
 });
 it("keeps 9 distinct allowed sounds and 3 unmistakable source pictures in all 12 languages",()=>{
  for(const language of locales){
   const bank=playableSoundRounds(language,"listen");
   expect(bank).toEqual(objectSoundRounds(language));
   expect(bank).toHaveLength(9);
   expect(new Set(bank.map(r=>r[3]?.clip)).size).toBe(9);
   expect(bank.map(r=>r[3]?.clip).sort()).toEqual(["clock","dog","drum","engine","flute","guitar","phone","piano","siren"]);
   for(const [,answer,choices,meta] of bank){
    expect(meta?.stage).toBe("listen");
    expect(removed.has(meta?.clip??"")).toBe(false);
    expect(choices).toHaveLength(3);
    expect(new Set(choices).size).toBe(3);
    expect(choices).toContain(answer);
    expect(objectSound(language,answer)?.clip).toBe(meta?.clip);
    const images=choices.map(word=>objectSound(language,word)?.picture);
    expect(images.every(Boolean)).toBe(true);
    expect(new Set(images).size).toBe(3);
    for(const word of choices){
     const clip=objectSound(language,word)?.clip;
     expect(clip).toBeTruthy();
     expect(removed.has(clip??"")).toBe(false);
    }
   }
  }
 });
 it("does not suppress nature vocabulary in unrelated spoken counting exercises",()=>{
  expect(englishTapRounds("sentence").some(r=>r[0]==="Rain falls.")).toBe(true);
 });
});
