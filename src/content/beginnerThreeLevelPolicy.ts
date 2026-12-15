/** Bornholmslek beginner: 50 independently-authored three-unit targets per level.
 * This policy is only active once a language's content and UI are approved.
 */
export type BeginnerLevel = "easy" | "medium" | "hard";
export type Candidate = {
  word: string;
  clue: string;
  incorrectKeys: readonly [string, string];
};
export type BeginnerRound = Candidate & {level: BeginnerLevel; prefilledFirst: boolean; spokenAnswer?: string};
const norm = (word: string) => word.normalize("NFC").toLocaleUpperCase();

export function assertCandidate(candidate: Candidate): void {
  const letters = Array.from(norm(candidate.word));
  const wrong = candidate.incorrectKeys.map(norm);
  if (letters.length !== 3)
    throw new Error("A beginner target must have three units: " + candidate.word);
  if (!candidate.clue?.trim())
    throw new Error("Missing child-facing clue: " + candidate.word);
  if (wrong.length !== 2 || wrong.some(w => Array.from(w).length !== 1 || letters.includes(w)) || new Set(wrong).size !== 2)
    throw new Error("Two distinct incorrect units required: " + candidate.word);
}

export function makeBeginnerLevelBanks(
  easy: readonly Candidate[], medium: readonly Candidate[], hard: readonly Candidate[],
): Record<BeginnerLevel, readonly BeginnerRound[]> {
  for (const [level, candidates] of Object.entries({easy,medium,hard})) {
    if (candidates.length !== 50) throw new Error(level + " requires exactly 50 targets");
    candidates.forEach(assertCandidate);
    if (new Set(candidates.map(c => norm(c.word))).size !== 50)
      throw new Error(level + " contains duplicate targets");
  }
  const wrap=(items:readonly Candidate[],level:BeginnerLevel):readonly BeginnerRound[] =>
    items.map(row=>({...row,level,prefilledFirst:level==="easy"}));
  return {easy:wrap(easy,"easy"),medium:wrap(medium,"medium"),hard:wrap(hard,"hard")};
}

export function countUniqueBeginnerTargets(banks: Record<BeginnerLevel, readonly BeginnerRound[]>): number {
  return new Set(Object.values(banks).flatMap(items => items.map(item=>norm(item.word)))).size;
}
export function beginnerVisibleKeys(round:BeginnerRound):ReadonlySet<string> {
  assertCandidate(round);
  return new Set([...norm(round.word),...round.incorrectKeys.map(norm)]);
}
export function firstLetterRevealed(round:BeginnerRound):ReadonlySet<string> {
  return round.prefilledFirst ? new Set([Array.from(norm(round.word))[0]]) : new Set();
}

/** Runtime support for the reviewed Swedish and English three-letter banks. */
export function beginnerPrefilledIndex(level: BeginnerLevel): number | undefined {
  return level === "easy" ? 0 : level === "medium" ? 2 : undefined;
}

export function beginnerRoundLetters(word: string, alphabet: string, random = Math.random): string[] {
  const answer = Array.from(norm(word));
  const options = Array.from(new Set(alphabet)).filter(letter => !answer.includes(letter));
  const distractors = Array.from({ length: 2 }, () => options.splice(Math.floor(random() * options.length), 1)[0]);
  return [...answer, ...distractors];
}

export function beginnerRevealedPositions(word: string, guesses: readonly string[], prefilled?: number): Set<number> {
  const letters = Array.from(norm(word));
  const positions = new Set<number>();
  if (prefilled !== undefined) positions.add(prefilled);
  for (const guess of guesses) {
    const index = letters.findIndex((letter, position) => letter === guess && !positions.has(position));
    if (index >= 0) positions.add(index);
  }
  return positions;
}
