// Stable concept IDs are shared across languages. Use distinct IDs for different meanings.
const illustrations = import.meta.glob<string>("/src/assets/bornholmslek/bildbank/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});

export function soundPlayIllustration(conceptId: string): string | undefined {
  return illustrations[`/src/assets/bornholmslek/bildbank/spraklekar-${conceptId}.webp`];
}
