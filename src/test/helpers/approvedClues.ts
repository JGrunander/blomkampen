import successors from '../../../content/source/sync-review-successors.json';
import { formatHintText } from '@/content/hintOrthography';
import type { ContentLanguage } from '@/content/validation';

const approved = new Set(successors.entries.map(entry => entry.entryId));

/**
 * The clues a historical review expects. A clue that was replaced later through
 * the approved clue flow is recorded, with exact signatures, in
 * sync-review-successors.json (checked by scripts/check-workstream-content.cjs).
 * Only such an entry may differ from the text the old review saw.
 */
export function reviewedOrApprovedClues(
  entry: { entryId: string; language: string; hint?: string; vagueHint?: string },
  original: { hint: string; vagueHint: string },
  approvedIds: ReadonlySet<string> = approved,
) {
  if (approvedIds.has(entry.entryId)) return { hint: entry.hint, vagueHint: entry.vagueHint };
  const language = entry.language as ContentLanguage;
  return { hint: formatHintText(original.hint, language), vagueHint: formatHintText(original.vagueHint, language) };
}
