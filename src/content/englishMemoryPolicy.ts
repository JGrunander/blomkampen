// Editorial exclusions for the general children's listening-memory activity.
// Preserve the source pictures; do not silently rename adult-associated symbols.
export const englishMemoryExcludedPictures = [
  {word: 'love hotel', picture: '🏩', reason: 'Adult-associated hotel concept; not needed for general listening memory.'},
  {word: 'tumbler glass', picture: '🥃', reason: 'Alcohol-associated drink symbol; neutral drink pictures remain available.'},
  {word: 'tropical drink', picture: '🍹', reason: 'Cocktail-associated symbol; neutral drink pictures remain available.'},
  {word: 'bottle with popping cork', picture: '🍾', reason: 'Champagne-associated symbol; not needed for general listening memory.'},
] as const;
export const englishMemoryExcludedWords = new Set<string>(englishMemoryExcludedPictures.map(item => item.word));
