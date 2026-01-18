import { useCallback, useRef } from "react";
import applauseSound from "@/assets/applause.mp3";
import loseSound from "@/assets/gentle-lose.mp3";

export const useGameSounds = () => {
  const hasPlayedRef = useRef(false);

  const playWinSound = useCallback(() => {
    if (!hasPlayedRef.current) {
      hasPlayedRef.current = true;
      const audio = new Audio(applauseSound);
      audio.volume = 0.5;
      audio.play().catch(() => {});
    }
  }, []);

  const playLoseSound = useCallback(() => {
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
