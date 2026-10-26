import { useCallback, useEffect, useRef } from "react";
import applauseSound from "@/assets/applause.mp3";
import loseSound from "@/assets/soft-fail.mp3";
import { isAudioMuted } from "@/utils/audioMute";

export const useGameSounds = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const hasPlayedRef = useRef(false);

  const stopSound = useCallback(() => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    audioRef.current?.pause();
    audioRef.current = null;
  }, []);

  useEffect(() => stopSound, [stopSound]);

  const playSound = useCallback((source: string, volume: number, maxDuration: number) => {
    if (isAudioMuted() || hasPlayedRef.current) return;
    hasPlayedRef.current = true;
    stopSound();
    const audio = new Audio(source);
    audioRef.current = audio;
    audio.volume = 0;

    const updateVolume = () => {
      if (audioRef.current !== audio) return;
      if (isAudioMuted() || audio.ended) {
        stopSound();
        return;
      }
      const duration = Number.isFinite(audio.duration)
        ? Math.min(audio.duration, maxDuration)
        : maxDuration;
      const remaining = duration - audio.currentTime;
      if (remaining <= 0) {
        stopSound();
        return;
      }
      // Ease into the sound and let it fade away without an abrupt cutoff.
      const fadeIn = Math.min(1, audio.currentTime / 0.18);
      const fadeOut = Math.min(1, remaining / 0.45);
      audio.volume = volume * fadeIn * fadeOut;
      frameRef.current = requestAnimationFrame(updateVolume);
    };

    audio.play().then(() => {
      if (audioRef.current === audio) updateVolume();
    }).catch(() => {
      if (audioRef.current === audio) stopSound();
    });
  }, [stopSound]);

  const playWinSound = useCallback(() => {
    playSound(applauseSound, 0.357, 2.2);
  }, [playSound]);

  const playLoseSound = useCallback(() => {
    playSound(loseSound, 0.336, 1.4);
  }, [playSound]);

  const resetSoundState = useCallback(() => {
    stopSound();
    hasPlayedRef.current = false;
  }, [stopSound]);

  return { playWinSound, playLoseSound, resetSoundState };
};
