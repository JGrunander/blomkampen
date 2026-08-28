import { useCallback, useRef } from "react";
import applauseSound from "@/assets/applause.mp3";
import loseSound from "@/assets/soft-fail.mp3";
import { isAudioMuted } from "@/utils/audioMute";

export const useGameSounds = () => {
  const hasPlayedRef = useRef(false);

  const playWinSound = useCallback(() => {
    if (isAudioMuted()) return;
    if (!hasPlayedRef.current) {
      hasPlayedRef.current = true;
      const audio = new Audio(applauseSound);
      audio.volume = 0.5;
      audio.play().catch(() => {});
    }
  }, []);

  const playLoseSound = useCallback(() => {
    if (isAudioMuted()) return;
    if (!hasPlayedRef.current) {
      hasPlayedRef.current = true;
      const audio = new Audio(loseSound);
      audio.volume = 0.5;
      audio.play().catch(() => {});
    }
  }, []);

  const resetSoundState = useCallback(() => {
    hasPlayedRef.current = false;
  }, []);

  return { playWinSound, playLoseSound, resetSoundState };
};
