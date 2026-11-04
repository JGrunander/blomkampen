import type { ContentLanguage } from './validation';
import profiles from './examProfiles.json';

// Data-only registry is shared with editorial audits and import checks.
// Registration alone creates no menu item without playable native words.
export const examCategories = profiles as Record<string, {
 language: ContentLanguage; label: string; description: string;
}>;
export const examCategory = (id: string) => Object.prototype.hasOwnProperty.call(examCategories,id) ? examCategories[id] : undefined;
export const examCategoryAllowed = (ids: string[], language: ContentLanguage) =>
 ids.every(id => !examCategory(id) || examCategory(id)!.language === language);
