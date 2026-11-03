/** Session-local shuffled decks. No pupil data or browser storage. */
export function createShuffledWordPicker<T extends { word: string; entryId?: string }>(
  random: () => number = Math.random,
) {
  type Deck = { remaining: number[]; lastWord?: string };
  const decks = new Map<string, Deck>();
  const normalize = (word: string) => word.normalize('NFC').trim().toLocaleLowerCase();
  return (pool: readonly T[], scope: string, previousWord?: string): T | undefined => {
    if (!pool.length) return undefined;
    // Include actual membership so a changed assignment never returns an old entry.
    const key = JSON.stringify([scope, pool.map((word, index) => word.entryId ?? [index, word.word])]);
    let deck = decks.get(key);
    if (!deck) {
      deck = { remaining: [] };
      decks.set(key, deck);
      if (decks.size > 12) decks.delete(decks.keys().next().value!);
    } else {
      decks.delete(key);
      decks.set(key, deck);
    }
    if (!deck.remaining.length) {
      deck.remaining = pool.map((_, index) => index);
      // Fisher–Yates: every permutation has equal probability.
      for (let i = deck.remaining.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [deck.remaining[i], deck.remaining[j]] = [deck.remaining[j], deck.remaining[i]];
      }
    }
    const last = previousWord ?? deck.lastWord;
    let position = deck.remaining.length - 1;
    if (last !== undefined && normalize(pool[deck.remaining[position]].word) === normalize(last)) {
      const alternative = deck.remaining.findIndex(index => normalize(pool[index].word) !== normalize(last));
      if (alternative >= 0) position = alternative;
    }
    const [index] = deck.remaining.splice(position, 1);
    deck.lastWord = pool[index].word;
    return pool[index];
  };
}
