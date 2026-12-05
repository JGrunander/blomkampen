export type SoundChoice = {
  id: string;
  category: string;
  confusionGroups: readonly string[];
  active: boolean;
};

export function soundDistractors(
  target: SoundChoice,
  bank: readonly SoundChoice[],
  random: () => number = Math.random,
): string[] {
  const seen = new Set([target.id]);
  const safe = bank.filter(item => {
    if (!item.active || seen.has(item.id)) return false;
    if (item.confusionGroups.some(group => target.confusionGroups.includes(group))) return false;
    seen.add(item.id);
    return true;
  });
  for (let i = safe.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [safe[i], safe[j]] = [safe[j], safe[i]];
  }
  const first = safe[0];
  const second = safe.find(item => item.id !== first?.id &&
    !item.confusionGroups.some(group => first?.confusionGroups.includes(group)));
  if (!first || !second) throw new Error("Insufficient unambiguous sound choices: " + target.id);
  return [first.id, second.id];
}
