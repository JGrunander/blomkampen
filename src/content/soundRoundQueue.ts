import type {SoundPlayRound} from './swedishSoundPlayWords';

// Distractor sets and their positions are variants of the same learning task.
export function soundRoundIdentity(round: SoundPlayRound) {
  return JSON.stringify([round[0], round[1], round[3] ?? null]);
}

export function shuffled<T>(values: readonly T[], random: () => number = Math.random) {
  const out = [...values];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function soundRoundStage(round: SoundPlayRound) {
  if (round[3]?.stage) return round[3].stage;
  if (round[0].startsWith('What rhymes')) return 'rhyme';
  if (round[0].startsWith('Which word starts')) return 'onset';
  // Localized spoken-count units must be grouped correctly in Course mode.
  if (round[3]?.unit === 'ord' || round[3]?.unit === 'words') return 'sentence';
  // Japanese mora is phonologically distinct from a syllable; the stage name
  // here is only the internal tap-count practice group, not an audio facit.
  if (round[3]?.unit === 'stavelser' || round[3]?.unit === 'syllables' || round[3]?.unit === 'mora') return 'syllables';
  if (round[3]?.clip) return round[0] === 'Vad hör du?' ? 'listen' : 'phonemes';
  if (round[0].startsWith('Vad rimmar')) return 'rhyme';
  if (round[0].startsWith('Vilket ord får du')) return 'compounds';
  if (round[0].includes('börjar med samma')) return 'onset';
  if (round[0].includes('slutar med samma')) return 'ending';
  return 'memory';
}

/** Mixed practice: every kind of exercise comes once per turn, in a new order each
 * turn and never twice in a row, however many tasks each kind has. */
function mixedByStage(rounds: readonly SoundPlayRound[], random: () => number) {
  const piles = new Map<string, SoundPlayRound[]>();
  for (const round of shuffled(rounds, random)) {
    const stage = soundRoundStage(round);
    piles.set(stage, [...(piles.get(stage) ?? []), round]);
  }
  const deck: SoundPlayRound[] = [];
  let last: string | undefined;
  while (piles.size) {
    const turn = shuffled([...piles.keys()], random);
    if (turn.length > 1 && turn[0] === last) turn.push(turn.shift()!);
    for (const stage of turn) {
      const pile = piles.get(stage)!;
      deck.push(pile.shift()!);
      if (!pile.length) piles.delete(stage);
      last = stage;
    }
  }
  return deck;
}

/** Two questions in a row should not have the same picture as their answer. Only tasks of
 * the same kind change places, so the order of the exercises is kept. */
function separateAnswers(deck: SoundPlayRound[]) {
  const same = (a?: SoundPlayRound, b?: SoundPlayRound) => !!a && !!b && !a[3]?.taps && !b[3]?.taps && a[1] === b[1];
  for (let i = 1; i < deck.length; i++) {
    if (!same(deck[i - 1], deck[i])) continue;
    const stage = soundRoundStage(deck[i]);
    const fits = (j: number) => soundRoundStage(deck[j]) === stage && !same(deck[i - 1], deck[j]) && !same(deck[j], deck[i + 1])
      && !same(deck[j - 1], deck[i]) && !same(deck[i], deck[j + 1]);
    let j = i + 1;
    while (j < deck.length && !fits(j)) j++;
    if (j >= deck.length) { j = i - 2; while (j >= 0 && !fits(j)) j--; }
    if (j >= 0) [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/** Select a variant once, then exhaust distinct tasks before building a new deck. */
export function createSoundPlayDeck(
  rounds: readonly SoundPlayRound[], mode: string, random: () => number = Math.random,
  avoidFirstIdentity: string | null = null,
): SoundPlayRound[] {
  const groups = new Map<string, SoundPlayRound[]>();
  for (const round of rounds) {
    const key = soundRoundIdentity(round);
    const variants = groups.get(key) ?? [];
    variants.push(round);
    groups.set(key, variants);
  }
  const chosen = [...groups.values()].map(variants => {
    const round = variants[Math.floor(random() * variants.length)];
    return [round[0], round[1], shuffled(round[2], random), round[3]] as SoundPlayRound;
  });
  const stages = ['listen', 'rhyme', 'sentence', 'syllables', 'quantity', 'compounds', 'removePart', 'onset', 'oddOnset', 'ending', 'phonemes', 'memory', 'letter', 'readWord'];
  // Short words come first, and longer ones later.
  const letters = (round: SoundPlayRound) => Math.max(3, Math.min(6, [...round[0]].length));
  const deck = separateAnswers(mode === 'readWord' ? shuffled(chosen, random).sort((a, b) => letters(a) - letters(b)) : mode === 'all' ? mixedByStage(chosen, random) : mode !== 'course' ? shuffled(chosen, random) : stages.flatMap(stage => {
    const tasks = shuffled(chosen.filter(round => soundRoundStage(round) === stage), random);
    // In the course, progress from shorter spoken examples to longer ones.
    // Mixed practice deliberately keeps all lengths shuffled together.
    if (stage === 'sentence' || stage === 'syllables') {
      tasks.sort((a, b) => a[3]!.taps! - b[3]!.taps!);
    }
    return tasks;
  }));
  // A deck rebuild must not immediately repeat the task the child just played.
  // Only reorder existing distinct tasks; never count a distractor shuffle as a new task.
  if (avoidFirstIdentity !== null && deck.length > 1 &&
      soundRoundIdentity(deck[0]) === avoidFirstIdentity) {
    const firstStage = soundRoundStage(deck[0]);
    const countStage = firstStage === 'sentence' || firstStage === 'syllables';
    const eligible = (round: SoundPlayRound) =>
      soundRoundIdentity(round) !== avoidFirstIdentity &&
      (mode !== 'course' || soundRoundStage(round) === firstStage);
    // In the stepwise course preserve both the current stage and ascending count.
    let alternative = deck.findIndex((round, i) => i > 0 && eligible(round) &&
      (!countStage || mode !== 'course' || round[3]?.taps === deck[0][3]?.taps));
    if (alternative < 0 && (!countStage || mode !== 'course'))
      alternative = deck.findIndex((round, i) => i > 0 && eligible(round));
    if (alternative > 0) [deck[0], deck[alternative]] = [deck[alternative], deck[0]];
    // A singleton stage or a shorter-count first group cannot always be
    // rearranged without violating stepwise order. Leave those cases explicit.
  }
  return deck;
}
