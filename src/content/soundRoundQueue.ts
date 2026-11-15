import type {SoundPlayRound} from './swedishSoundPlayWords';

// Distractor sets and their positions are variants of the same learning task.
export function soundRoundIdentity(round: SoundPlayRound) {
  return JSON.stringify([round[0], round[1], round[3] ?? null]);
}

function shuffled<T>(values: readonly T[], random: () => number) {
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

/** Select a variant once, then exhaust distinct tasks before building a new deck. */
export function createSoundPlayDeck(
  rounds: readonly SoundPlayRound[], mode: string, random: () => number = Math.random,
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
  if (mode !== 'course') return shuffled(chosen, random);
  const stages = ['listen', 'rhyme', 'sentence', 'syllables', 'quantity', 'compounds', 'removePart', 'onset', 'oddOnset', 'ending', 'phonemes', 'memory'];
  return stages.flatMap(stage => {
    const tasks = shuffled(chosen.filter(round => soundRoundStage(round) === stage), random);
    // In the course, progress from shorter spoken examples to longer ones.
    // Mixed practice deliberately keeps all lengths shuffled together.
    if (stage === 'sentence' || stage === 'syllables') {
      tasks.sort((a, b) => a[3]!.taps! - b[3]!.taps!);
    }
    return tasks;
  });
}
