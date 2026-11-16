/** Exact spoken compound boundary, never a substring removed from the middle.
 * Keep language-specific orthographic adjustments in their own reviewers.
 * A valid source-only boundary is NOT evidence of real pronunciation approval.
 */
export function hasExactPartRemovalBoundary(compound: string, removed: string, remaining: string): boolean {
  if (!compound || !removed || !remaining) return false;
  return compound === removed + remaining || compound === remaining + removed;
}
