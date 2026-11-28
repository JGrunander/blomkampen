import { expect, it } from "vitest";
import { beginnerDraftReleaseReady, swedishThreeLevelReleaseReview } from "../content/beginnerDraftReleaseGate";
import { swedishMediumCandidates, swedishHardCandidates } from "../content/beginnerSwedishThreeLevelDraft";

const approvedReview = {
  approvedForActivation: true,
  languageReviewPassed: true,
  projectTestsPassed: true,
  buildPassed: true,
  reviewedCommitSha: "a".repeat(40),
};

it("does not activate the 100 unpublished Swedish candidate words", () => {
  expect(swedishMediumCandidates).toHaveLength(50);
  expect(swedishHardCandidates).toHaveLength(50);
  expect(beginnerDraftReleaseReady(
    swedishMediumCandidates, swedishHardCandidates, swedishThreeLevelReleaseReview,
  )).toBe(false);
  expect(beginnerDraftReleaseReady(
    swedishMediumCandidates, swedishHardCandidates, approvedReview,
  )).toBe(false); // Word-by-word native speech and playable flags are still false.
});

it("requires every content and release evidence gate before enabling all three levels", () => {
  const medium = swedishMediumCandidates.map(row => ({
    ...row, nativeSpeechApproved: true, playable: true,
  }));
  const hard = swedishHardCandidates.map(row => ({
    ...row, nativeSpeechApproved: true, playable: true,
  }));
  expect(beginnerDraftReleaseReady(medium, hard, approvedReview)).toBe(true);
  expect(beginnerDraftReleaseReady(medium, hard, {...approvedReview,buildPassed:false})).toBe(false);
  expect(beginnerDraftReleaseReady(medium, hard, {...approvedReview,projectTestsPassed:false})).toBe(false);
  expect(beginnerDraftReleaseReady(medium, hard, {...approvedReview,reviewedCommitSha:"unknown"})).toBe(false);
  expect(beginnerDraftReleaseReady(medium, [...hard.slice(0,-1),{
    ...hard[hard.length-1], nativeSpeechApproved:false,
  }], approvedReview)).toBe(false);
});
