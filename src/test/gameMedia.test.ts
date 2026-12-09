import { describe, expect, it } from "vitest";
import type { ContentLanguage } from "@/content/validation";
import { findReviewedGameMedia, reviewedGameMedia, type GameMediaSection, type ReviewedGameMedia } from "@/content/gameMedia";

const languages: ContentLanguage[] = ["sv","en","fi","nb","da","de","fr","es","sr","zh-Hans","ja","ko"];
const sections: GameMediaSection[] = ["intro","word","beginner","sound","sign","teacher","settings"];
const sample: ReviewedGameMedia = {
 language:"es",section:"intro",video:"media/example-es.mp4",captions:"media/example-es.vtt",
 narrationMaster:"media/example-es.wav",review:{sourceCommit:"a".repeat(40),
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
});
