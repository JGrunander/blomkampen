// #752: inactive pilot playback primitive. The eventual shared UI must call
// stop on mute, navigation, unmount and language changes, and supply only
// approved private build-resolved audio URLs. No TTS or network fallback.
export type CommonExpressionPlaybackResult = "ended" | "cancelled" | "error" | "unavailable";
export type CommonExpressionAudioPort = {
  playbackRate: number;
  preservesPitch?: boolean;
  webkitPreservesPitch?: boolean;
  onended: ((event: Event) => unknown) | null;
  onerror: ((event: Event) => unknown) | null;
  play(): Promise<void>;
  pause(): void;
};
type PlaybackDependencies = {
  createAudio(url: string): CommonExpressionAudioPort;
  isMuted(): boolean;
  stopExternal(): void;
};
type Active = {
  clip: CommonExpressionAudioPort;
  finish(status: CommonExpressionPlaybackResult): void;
};
export function createCommonExpressionPlayback({createAudio,isMuted,stopExternal}: PlaybackDependencies) {
  let active: Active | null = null;
  function stop() {
    active?.finish("cancelled");
  }
  function play(url: string | null, speed: "normal" | "slow"): Promise<CommonExpressionPlaybackResult> {
    stop();
    try { stopExternal(); } catch { return Promise.resolve("error"); }
    if (isMuted()) return Promise.resolve("cancelled");
    if (!url || !url.trim()) return Promise.resolve("unavailable");
    let clip: CommonExpressionAudioPort;
    try {
      clip = createAudio(url);
      if (speed === "slow" && !("preservesPitch" in clip) && !("webkitPreservesPitch" in clip)) {
        return Promise.resolve("unavailable");
      }
      if ("preservesPitch" in clip) clip.preservesPitch = true;
      if ("webkitPreservesPitch" in clip) clip.webkitPreservesPitch = true;
      clip.playbackRate = speed === "slow" ? 0.75 : 1;
    } catch { return Promise.resolve("error"); }
    return new Promise<CommonExpressionPlaybackResult>(resolve => {
      const finish = (status: CommonExpressionPlaybackResult) => {
        if (active?.clip !== clip) return;
        active = null;
        clip.onended = null;
        clip.onerror = null;
        try { clip.pause(); } catch { /* The request is already settled. */ }
        resolve(status);
      };
      active = {clip,finish};
      clip.onended = () => finish(isMuted() ? "cancelled" : "ended");
      clip.onerror = () => finish(isMuted() ? "cancelled" : "error");
      try {
        Promise.resolve(clip.play()).catch(() => finish(isMuted() ? "cancelled" : "error"));
      } catch {
        finish(isMuted() ? "cancelled" : "error");
      }
    });
  }
  return {play,stop};
}
