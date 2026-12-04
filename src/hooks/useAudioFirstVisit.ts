import { useEffect, useState } from "react";

const STORAGE_KEY = "blomkampen.audioIntroSeen";

export function useAudioFirstVisit() {
  const [firstVisit] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) !== "1";
    } catch (error) {
      console.warn("Could not read audio introduction preference", error);
      return true;
    }
  });

  useEffect(() => {
    if (!firstVisit) return;
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch (error) {
      console.warn("Could not save audio introduction preference", error);
    }
  }, [firstVisit]);

  return firstVisit;
}