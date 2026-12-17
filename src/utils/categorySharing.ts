import type {WordFilter} from './wordClassHelper';
import type {MenuOption} from '@/content/categoryMenu';
import type {SoundCategorySelection} from '@/components/SoundPlayModePicker';
import type {WordLevel} from './wordLevels';
import type {BeginnerLevel} from '@/content/beginnerThreeLevelPolicy';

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

export function categoryShareUrl(origin: string, language: string, support: string, ids: string[], path = '/', signSettings?: SharedSignSettings, exerciseSettings?: SharedExerciseSettings): string {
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
  addExerciseSettings(url,exerciseSettings);
  return url.toString();
}

// A sound assignment is independent of ordinary category filters. Keep old
// category links intact and validate every mode/category against the active bank.
export function sharedSoundSelection(search: string, allowed: readonly SoundCategorySelection[]): SoundCategorySelection[] | null {
  const params = new URLSearchParams(search);
  if (!params.has('sound')) return null;
  if (params.has('category')) throw new Error('Mixed assignment types');
  const keys = [...new Set(params.getAll('sound'))];
  if (!keys.length || keys.length > 100) throw new Error('Invalid sound selection');
  const selections = keys.map(key => allowed.find(option => JSON.stringify([option.mode, option.categoryId ?? null]) === key));
  if (selections.some(selection => !selection)) throw new Error('Unavailable sound exercise');
  const result = selections.map(selection => ({mode:selection!.mode, ...(selection!.categoryId ? {categoryId:selection!.categoryId} : {})}));
  if (result.length > 1 && result.some(option => ['all','course','beginner'].includes(option.mode))) throw new Error('Invalid mixed sound selection');
  return result;
}

export type SharedExerciseSettings = { wordLevels?: readonly WordLevel[]; hintDifficulty?: 'easy'|'hard'; beginnerLevel?: BeginnerLevel; signTheme?: string; allowLanguageChange?: boolean };
export function readSharedExerciseSettings(search: string): SharedExerciseSettings {
  const params = new URLSearchParams(search);
  const levels = [...new Set(params.getAll('wordLevel'))];
  const hint = params.get('hintLevel');
  const beginner = params.get('beginnerLevel');
  const theme = params.get('signTheme');
  return {
    ...(levels.length && levels.every(level=>['easy','medium','hard'].includes(level)) ? {wordLevels:levels as WordLevel[]} : {}),
    ...(hint==='easy'||hint==='hard' ? {hintDifficulty:hint} : {}),
    ...(beginner==='easy'||beginner==='medium'||beginner==='hard' ? {beginnerLevel:beginner} : {}),
    ...(theme ? {signTheme:theme} : {}),
    ...(params.get('changeLanguage') === '1' ? {allowLanguageChange:true} : {}),
  };
}

/** A locked beginner assignment may never silently downgrade to Easy.
 * Use the same reviewed-bank gate at initial load and every language switch.
 */
export function sharedSoundSelectionForLevels(search: string, allowed: readonly SoundCategorySelection[], beginnerLevels: readonly BeginnerLevel[]): SoundCategorySelection[] | null {
  const selections = sharedSoundSelection(search, allowed);
  if (!selections?.some(option => option.mode === 'beginner')) return selections;
  const settings = readSharedExerciseSettings(search);
  const params = new URLSearchParams(search);
  if (params.has('beginnerLevel') && !settings.beginnerLevel) throw new Error('Invalid beginner level');
  if (!beginnerLevels.length || (params.get('changeDifficulty') !== '1' && !beginnerLevels.includes(settings.beginnerLevel ?? 'easy'))) {
    throw new Error('Unavailable beginner level');
  }
  return selections;
}

function addExerciseSettings(url: URL, settings?: SharedExerciseSettings) {
  if (!settings) return;
  for (const level of settings.wordLevels ?? []) url.searchParams.append('wordLevel', level);
  if (settings.hintDifficulty) url.searchParams.set('hintLevel', settings.hintDifficulty);
  if (settings.beginnerLevel) url.searchParams.set('beginnerLevel', settings.beginnerLevel);
  if (settings.signTheme) url.searchParams.set('signTheme', settings.signTheme);
  if (settings.allowLanguageChange) url.searchParams.set('changeLanguage','1');
}
export function soundShareUrl(origin: string, language: string, support: string, selections: readonly SoundCategorySelection[], path = '/', allowDifficultyChange = false, settings?: SharedExerciseSettings): string {
  if (!selections.length) throw new Error('Empty sound selection');
  const url = new URL(path, origin);
  url.searchParams.set('lang', language);
  url.searchParams.set('support', support);
  for (const selection of selections) url.searchParams.append('sound',JSON.stringify([selection.mode,selection.categoryId ?? null]));
  if (allowDifficultyChange) url.searchParams.set('changeDifficulty','1');
  addExerciseSettings(url,settings);
  return url.toString();
}
