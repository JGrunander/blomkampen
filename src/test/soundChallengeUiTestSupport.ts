import { playableSoundRounds } from "../content/playableSoundRounds";
import { replayLabelForSoundRound } from "../content/soundPlayQuestionCopy";
import type { ContentLanguage } from "../content/validation";
import { soundChallengeVoiceCopy } from "../content/soundChallengeVoiceCopy";
import { objectSoundCopy } from "../content/objectSoundPlay";

export type ChallengeMode = "oddOnset" | "removePart";

// Use the shared localized accessibility contract, not obsolete instruction copy.
// Both modes use the same replay label for every round in their direct queue.
export function challengeReplayName(language: ContentLanguage, mode: ChallengeMode): string {
  const rounds = playableSoundRounds(language, mode);
  if (!rounds.length) throw new Error("Missing challenge queue for " + language + "/" + mode);
  return replayLabelForSoundRound(language, rounds[0], mode);
}

// The current UI visibly wraps audio status in parentheses and quotes a replay
// label when present. Match the entire displayed message, not a loose substring.
export function challengeAudioStatus(language: ContentLanguage, mode: ChallengeMode, message: string): string {
  return expectedReplayAudioStatus(message, challengeReplayName(language, mode));
}

// Common visible audio-status contract for challenge and recorded-sound rounds.
export function expectedReplayAudioStatus(message: string, label: string): string {
  return "(" + (message.includes(label) ? message.replace(label, value => '"' + value + '"') : message) + ")";
}

// Players choose Swedish or English. There a sound that cannot be played gives a visible yellow box
// with one short text for every kind of failure (owner's decision 30 December 2026).
export const visibleAudioFailure: Partial<Record<ContentLanguage, string>> = {
  sv: "Ljudet kunde inte spelas. Tryck på Hör igen.",
  en: "The sound could not play. Press Listen again.",
};
export function objectSoundErrorStatus(language: ContentLanguage): string {
  return visibleAudioFailure[language] ?? expectedReplayAudioStatus(objectSoundCopy[language].error, objectSoundCopy[language].play);
}
export function challengeFailureStatus(language: ContentLanguage, mode: ChallengeMode): string {
  return visibleAudioFailure[language] ?? challengeAudioStatus(language, mode, soundChallengeVoiceCopy[language].failed);
}

export function exactAudioStatus(statuses: HTMLElement[], expected: string): HTMLElement | null {
  return statuses.find(status => status.textContent?.replace(/\s+/g, " ").trim() === expected) ?? null;
}

export function objectPictureReplayButton(buttons: HTMLElement[]): HTMLElement {
  const button = buttons.find(item => item.classList.contains("sound-play-picture-replay") && (item.getAttribute("aria-label") ?? "").includes(":"));
  if (!button) throw new Error("No accessible environmental picture replay control");
  return button;
}

// ByRoleOptions uses an accessible-name matcher, not the unsupported `exact` option.
// A predicate keeps the full equality check explicit for every localized button.
export function exactRoleName(expected: string): (accessibleName: string) => boolean {
  return accessibleName => accessibleName === expected;
}
