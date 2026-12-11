import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";

const eligible = new Set(["dog", "cat", "siren", "cow", "horse", "sheep", "duck", "bird", "bee", "engine", "phone", "clock", "drum", "flute", "waves", "keys", "clap"]);
const maxBytes = 512 * 1024;
const maxManifestBytes = 12 * 1024 * 1024;

// Only a privately staged, explicitly approved and rights-cleared manifest is
// accepted. The output is embedded in the game bundle, not emitted as MP3 assets.
export function loadApprovedSwedishEffects(file: string | undefined): Record<string, string> {
  if (!file) return {};
  if (statSync(file).size > maxManifestBytes) throw new Error("Swedish effect manifest too large");
  let input: unknown;
  try { input = JSON.parse(readFileSync(file, "utf8")); }
  catch { throw new Error("Invalid private Swedish effect manifest"); }
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Invalid private Swedish effect manifest");
  const result: Record<string, string> = {};
  for (const [id, value] of Object.entries(input)) {
    if (!eligible.has(id)) throw new Error("Unexpected Swedish effect ID");
    const entry = value as { approved?: unknown; commercialUseVerified?: unknown; sha256?: unknown; mp3Base64?: unknown } | null;
    if (!entry || entry.approved !== true || entry.commercialUseVerified !== true ||
        typeof entry.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(entry.sha256) ||
        typeof entry.mp3Base64 !== "string" || entry.mp3Base64.length > Math.ceil(maxBytes / 3) * 4) {
      throw new Error(`Uncleared or invalid Swedish effect: ${id}`);
    }
    const bytes = Buffer.from(entry.mp3Base64, "base64");
    if (!bytes.length || bytes.length > maxBytes || bytes.toString("base64") !== entry.mp3Base64 ||
        createHash("sha256").update(bytes).digest("hex") !== entry.sha256) {
      throw new Error(`Invalid Swedish effect bytes: ${id}`);
    }
    result[id] = `data:audio/mpeg;base64,${entry.mp3Base64}`;
  }
  return result;
}
