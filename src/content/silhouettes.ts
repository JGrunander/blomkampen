import type { ContentEntry } from './validation';
import { examCategory } from './examCategories';

// Reviewed meanings only: never infer a picture from translated answer spelling.
export const silhouetteAssets = {
  s01: '/silhouettes/s01.png', s02: '/silhouettes/s02.png',
  s03: '/silhouettes/s03.png', s04: '/silhouettes/s04.png',
  s05: '/silhouettes/s05.png', s06: '/silhouettes/s06.png',
  s07: '/silhouettes/s07.png', s08: '/silhouettes/s08.png',
  s09: '/silhouettes/s09.png', s10: '/silhouettes/s10.png',
  s11: '/silhouettes/s11.png', s12: '/silhouettes/s12.png',
  s13: '/silhouettes/s13.png',
  s14: '/silhouettes/s14.png',
  s15: '/silhouettes/s15.png',
  s16: '/silhouettes/s16.png',
  s17: '/silhouettes/s17.png',
  s18: '/silhouettes/s18.png',
  s19: '/silhouettes/s19.png',
  s20: '/silhouettes/s20.png',
  s21: '/silhouettes/s21.png',
  s22: '/silhouettes/s22.png',
  s23: '/silhouettes/s23.png',
  s24: '/silhouettes/s24.png',
  s25: '/silhouettes/s25.png',
  s26: '/silhouettes/s26.png',
  s27: '/silhouettes/s27.png',
  s28: '/silhouettes/s28.png',
  s29: '/silhouettes/s29.png',
  s30: '/silhouettes/s30.png',
  s31: '/silhouettes/s31.png',
  s32: '/silhouettes/s32.png',
} as const;
export type SilhouetteId = keyof typeof silhouetteAssets;
const concepts: Record<string, SilhouetteId> = {
  'subject.animal.beaver': 's27',
  'subject.animal.owl': 's28',
  'subject.animal.parrot': 's29',
  'subject.animal.snake': 's30',
  'subject.animal.rooster': 's31',
  'subject.animal.whale': 's32',

  'subject.animal.duck': 's21',
  'legacy.sv.0207': 's22',
  'subject.animal.frog': 's23',
  'subject.animal.rhino': 's24',
  'subject.animal.camel': 's25',
  'subject.animal.flamingo': 's26',

  'subject.animal.squirrel': 's13',
  'subject.animal.shark': 's14',
  'core.horse': 's15',
  'subject.animal.kangaroo': 's16',
  'subject.animal.penguin': 's17',
  'legacy.sv.0449': 's18',
  'subject.animal.swan': 's19',
  'subject.animal.moose': 's20',

  'subject.animal.dolphin': 's10', 'subject.animal.crocodile': 's11', 'subject.animal.turtle': 's12',
  'core.elephant': 's01', 'subject.animal.giraffe': 's02',
  'subject.animal.hedgehog': 's03', 'subject.animal.rabbit': 's04',
  'shared-game.butterfly': 's05', 'shared-game.bicycle': 's06',
  'shared-game.umbrella': 's07', 'legacy.sv.0222': 's08', 'core.banana': 's09',
};
const vocabularyTypes = new Set(['vocabulary', 'character-vocabulary', 'kana-reading', 'hangul-vocabulary']);

export function silhouetteForEntry(entry: ContentEntry): SilhouetteId | undefined {
  if (entry.requiredMediaId || entry.geoEntityId || entry.exercisePrompt ||
      !vocabularyTypes.has(entry.exerciseType) || entry.categoryIds.some(id => !!examCategory(id))) return;
  return Object.prototype.hasOwnProperty.call(concepts, entry.conceptId) ? concepts[entry.conceptId] : undefined;
}
