import { playableSoundRounds } from "../content/playableSoundRounds";
import { replayLabelForSoundRound } from "../content/soundPlayQuestionCopy";
import type { ContentLanguage } from "../content/validation";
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

// Recorded sound failures include an icon in the Swedish visible message.
// Compare the entire normalized status text, including its punctuation.
export function objectSoundErrorStatus(language: ContentLanguage): string {
  return language === "sv" ? "(Ljudet kunde inte spelas – tryck på ” Hör” igen)"
    : expectedReplayAudioStatus(objectSoundCopy[language].error, objectSoundCopy[language].play);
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
