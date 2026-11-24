/** A source candidate is never implicitly approved just because a component imported it.
 * Approval is a separate editorial, test and reviewed-commit decision.
 */
export interface BeginnerDraftApproval {
  word: string;
  playable?: boolean;
  nativeSpeechApproved?: boolean;
}
export interface BeginnerReleaseReview {
  approvedForActivation: boolean;
  languageReviewPassed: boolean;
  projectTestsPassed: boolean;
  buildPassed: boolean;
  reviewedCommitSha?: string;
}
export function beginnerDraftReleaseReady(
  medium: readonly BeginnerDraftApproval[],
  hard: readonly BeginnerDraftApproval[],
  review: BeginnerReleaseReview,
): boolean {
  if (medium.length !== 50 || hard.length !== 50) return false;
  if (!review.approvedForActivation || !review.languageReviewPassed ||
      !review.projectTestsPassed || !review.buildPassed ||
      !/^[0-9a-f]{40}$/u.test(review.reviewedCommitSha ?? "")) return false;
  return [...medium, ...hard].every(
    row => row.playable === true && row.nativeSpeechApproved === true,
  );
}

/** Not approved as of 2026-11-19. Changing flags alone is insufficient:
 * record all human/technical reviews and bind them to a real reviewed SHA.
 */
export const swedishThreeLevelReleaseReview: BeginnerReleaseReview = {
  approvedForActivation: false,
  languageReviewPassed: false,
  projectTestsPassed: false,
  buildPassed: false,
};
