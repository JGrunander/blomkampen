import { describe, expect, it } from "vitest";
import type { ContentLanguage } from "@/content/validation";
import { findReviewedGameMedia, reviewedGameMedia, type GameMediaSection, type ReviewedGameMedia } from "@/content/gameMedia";

const languages: ContentLanguage[] = ["sv","en","fi","nb","da","de","fr","es","sr","zh-Hans","ja","ko"];
const sections: GameMediaSection[] = ["intro","word","beginner","sound","sign","teacher","settings"];
const sample: ReviewedGameMedia = {
 language:"es",section:"intro",video:"media/intro/es.mp4",captions:"media/intro/es.vtt",
 narrationMaster:"media/intro/es.wav",review:{sourceCommit:"a".repeat(40),
 visual:true,language:true,narration:true,captions:true,sync:true},
};

describe("reviewed game films", () => {
 it("has no fallback for missing films and every registered entry is selectable", () => {
   for(const language of languages) for(const section of sections)
     expect(findReviewedGameMedia(language,section,[])).toBeUndefined();
   for(const entry of reviewedGameMedia)
     expect(findReviewedGameMedia(entry.language,entry.section)).toBe(entry);
 });
 it("selects only the exact reviewed language and section", () => {
   for(const language of languages) for(const section of sections)
     expect(findReviewedGameMedia(language,section,[sample])).toEqual(language==="es"&&section==="intro"?sample:undefined);
 });
 it("does not silently select one of two conflicting entries", () => {
   expect(findReviewedGameMedia("es","intro",[sample,{...sample,video:"media/other.mp4"}])).toBeUndefined();
 });
 it("rejects unverified and invalid assets", () => {
   const unreviewed = {...sample, review:{...sample.review,sync:false}} as unknown as ReviewedGameMedia;
   for(const entry of [unreviewed,{...sample,captions:"media/../other.vtt"},{...sample,video:"https://example.com/test.mp4"},{...sample,narrationMaster:""},{...sample,review:{...sample.review,sourceCommit:"unknown"}}])
     expect(findReviewedGameMedia("es","intro",[entry])).toBeUndefined();
 });
 it("rejects cross-linked assets from every other language or section", () => {
   for (const language of languages) for (const section of sections) {
     const stem = `media/${section}/${language}`;
     const entry: ReviewedGameMedia = {...sample, language, section, video:stem+".mp4",
       captions:stem+".vtt", narrationMaster:stem+".m4a"};
     expect(findReviewedGameMedia(language,section,[entry])).toBe(entry);
     for (const otherLanguage of languages) for (const otherSection of sections) {
       if (language === otherLanguage && section === otherSection) continue;
       const otherStem = `media/${otherSection}/${otherLanguage}`;
       for (const mismatched of [
         {...entry, video:otherStem+".mp4"},
         {...entry, captions:otherStem+".vtt"},
         {...entry, narrationMaster:otherStem+".m4a"},
       ]) expect(findReviewedGameMedia(language,section,[mismatched])).toBeUndefined();
     }
   }
 });

});
