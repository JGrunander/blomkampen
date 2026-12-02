import { englishModes } from "./englishSoundPlay";
import { localSoundPlay } from "./localSoundPlay";
import { swedishPracticeModes } from "./swedishListeningPath";
import type { ContentLanguage } from "./validation";

export function soundPlayModesFor(language: ContentLanguage) {
  return localSoundPlay(language)?.modes ?? (language === "en" ? englishModes : swedishPracticeModes);
}
