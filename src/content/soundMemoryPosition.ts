/** The final position depends on the actual spoken sequence, not a fixed index. */
export function soundMemoryPosition(length: number, position: number | undefined): "first" | "middle" | "last" | undefined {
  if (length !== 2 && length !== 3) return undefined;
  if (position === 0) return "first";
  if (position === length - 1) return "last";
  if (length === 3 && position === 1) return "middle";
  return undefined;
}
