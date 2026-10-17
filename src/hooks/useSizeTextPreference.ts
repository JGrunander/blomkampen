import { useState } from "react";

const STORAGE_KEY = "blomkampen.hideSizeText";

// A device-local display preference, not shared game data.
export function useSizeTextPreference() {
  const [hidden, setHidden] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });

  const hide = () => {
    setHidden(true);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Still hide it for this visit if browser storage is unavailable.
    }
  };

  return { hidden, hide };
}