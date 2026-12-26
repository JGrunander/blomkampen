import type { SoundCategorySelection } from "@/components/SoundPlayModePicker";

/** A shared part of Språklekar: the whole mode (no selections) or chosen exercises. */
export type SharedSound = { selections: SoundCategorySelection[]; locked: boolean };
type Choice = Pick<SoundCategorySelection, "mode" | "categoryId">;

const WHOLE = "all";
const idOf = (choice: Choice) => choice.categoryId ? `${choice.mode}~${choice.categoryId}` : choice.mode;

export function soundShareUrl(origin: string, language: string, shared: SharedSound, path = "/dela/spraklekar"): string {
  const url = new URL(path, origin);
  url.searchParams.set("lang", language);
  const ids = [...new Set(shared.selections.map(idOf))];
  for (const id of ids.length ? ids : [WHOLE]) url.searchParams.append("sound", id);
  if (shared.locked) url.searchParams.set("lock", "1");
  return url.toString();
}

/** Unknown exercises are left out; a link without any known exercise opens the whole mode. */
export function readSharedSound(search: string, options: readonly Choice[]): SharedSound | null {
  const params = new URLSearchParams(search);
  if (!params.has("sound")) return null;
  const wanted = new Set(params.getAll("sound"));
  const selections = options.filter(option => wanted.has(idOf(option)))
    .map(({ mode, categoryId }) => ({ mode, ...(categoryId ? { categoryId } : {}) }) as SoundCategorySelection);
  return { selections, locked: params.get("lock") === "1" };
}
