/** Exact spoken compound boundary, never a substring removed from the middle.
 * Australian English source candidates may use one literal space at the boundary.
 * Existing callers and other locales keep the original closed-compound rule.
 * This is a structural check only, not pronunciation or content approval.
 */
export function hasExactPartRemovalBoundary(compound: string, removed: string, remaining: string, locale?: string): boolean {
  if (!compound || !removed || !remaining) return false;
  if (locale === "en-AU" && (/\s/u.test(removed) || /\s/u.test(remaining))) return false;
  if (compound === removed + remaining || compound === remaining + removed) return true;
  return locale === "en-AU" && (compound === removed + " " + remaining || compound === remaining + " " + removed);
}
