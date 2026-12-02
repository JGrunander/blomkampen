import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import { readApprovedSoundPlayBanks } from "../src/content/soundPlayBankRegistry";

export function checkApprovedSoundPlayBanks(): Plugin {
  return {
    name: "check-approved-sound-play-banks",
    apply: "build",
    configResolved({ root }) {
      const directory = join(root, "src/content/soundPlay/approved-banks");
      if (!existsSync(directory)) return;
      const clips = join(root, "src/assets/bornholmslek/ljud");
      const files: Record<string, unknown> = {};
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        if (!entry.isFile() || !entry.name.endsWith(".json") || entry.name.startsWith(".")) continue;
        try {
          files[entry.name] = JSON.parse(readFileSync(join(directory, entry.name), "utf8"));
        } catch (error) {
          throw new Error(`Cannot read approved sound play bank ${entry.name}`, { cause: error });
        }
      }
      readApprovedSoundPlayBanks(files, id =>
        existsSync(join(clips, `${id}.mp3`)) || existsSync(join(clips, `${id}.wav`)));
    },
  };
}
