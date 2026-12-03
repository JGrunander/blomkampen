import type {WordFilter} from './wordClassHelper';
import type {MenuOption} from '@/content/categoryMenu';

export function selectionIds(filter: WordFilter, options: MenuOption[]): string[] {
  if (filter.type === 'multi') return [...new Set(filter.selections.flatMap(f => selectionIds(f, options)))];
  if (filter.type === 'all') return [filter.includeThemes ? 'all-themes' : 'all'];
  if (filter.type === 'category' && filter.categoryKey === 'shuffle-themes') return ['shuffle-themes'];
  return options.filter(o => o.filter.type === filter.type && (
    filter.type === 'category' && o.filter.type === 'category' && filter.categoryKey === o.filter.categoryKey ||
    filter.type === 'wordclass' && o.filter.type === 'wordclass' && filter.wordClass === o.filter.wordClass
  )).map(o => o.id).slice(0, 1);
}

export function sharedSelection(search: string, options: MenuOption[], reduced = false): WordFilter | null {
  const params = new URLSearchParams(search);
  if (!params.has('category')) return null;
  const ids = [...new Set(params.getAll('category'))];
  if (!ids.length || ids.length > 100 || (ids.includes('all') || ids.includes('all-themes') || ids.includes('shuffle-themes')) && ids.length !== 1) throw new Error('Invalid selection');
  if (reduced && (ids[0] === 'all-themes' || ids[0] === 'shuffle-themes')) throw new Error('Unavailable category');
  if (ids[0] === 'all-themes') return {type:'all',includeThemes:true};
  if (ids[0] === 'shuffle-themes') return {type:'category',categoryKey:'shuffle-themes'};
  if (ids[0] === 'all') return {type: 'all'};
  const selections = ids.map(id => options.find(o => o.id === id)?.filter);
  if (selections.some(f => !f || f.type === 'all')) throw new Error('Unavailable category');
  const filters = selections as Exclude<MenuOption['filter'], {type: 'all'}>[];
  return filters.length === 1 ? filters[0] : {type: 'multi', selections: filters};
}

export type SharedSignSettings = { withoutFailure: boolean; maxWrong: number; locked?: boolean; allowDifficultyChange?: boolean };

export function readSharedSignSettings(search: string): Partial<SharedSignSettings> {
  const params = new URLSearchParams(search);
  const mode = params.get('signMistakes');
  const rawMax = params.get('signMaxWrong') ?? '';
  const settings: Partial<SharedSignSettings> = {};
  if (mode === 'on' || mode === 'off') settings.withoutFailure = mode === 'off';
  if (/^(?:[1-9]|1[0-2])$/.test(rawMax)) settings.maxWrong = Number(rawMax);
  if (params.get('lockMistakes') === '1') settings.locked = true;
  if (params.get('changeDifficulty') === '1') settings.allowDifficultyChange = true;
  return settings;
}

export function categoryShareUrl(origin: string, language: string, support: string, ids: string[], path = '/', signSettings?: SharedSignSettings): string {
  if (!ids.length) throw new Error('Empty selection');
  const url = new URL(path, origin);
  url.searchParams.set('lang', language);
  url.searchParams.set('support', support);
  for (const id of ids) url.searchParams.append('category', id);
  if (signSettings) {
    url.searchParams.set('signMistakes', signSettings.withoutFailure ? 'off' : 'on');
    url.searchParams.set('signMaxWrong', String(signSettings.maxWrong));
    if (signSettings.allowDifficultyChange) url.searchParams.set('changeDifficulty', '1');
    if (signSettings.locked) url.searchParams.set('lockMistakes', '1');
  }
  return url.toString();
}
