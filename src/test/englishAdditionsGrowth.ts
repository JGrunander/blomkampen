import additions from "@/content/englishSoundPlayAdditions.json";

/**
 * Reviewed English exercises keep arriving through the automatic flow. The older tests
 * guard the earlier banks with exact totals; this is how many have come since those totals.
 */
const TOTALS_COUNTED = 1370;
export const englishGrowth = Object.values(additions).reduce((sum, rows) => sum + rows.length, 0) - TOTALS_COUNTED;
export const englishAdded = (mode: string) => ((additions as Record<string, unknown[]>)[mode] ?? []).length;
