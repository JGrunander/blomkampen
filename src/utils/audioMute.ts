const STORAGE_KEY = "blomkampen.audioMuted";

let muted = (() => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
})();

export const isAudioMuted = () => muted;

export const setAudioMuted = (value: boolean) => {
  muted = value;
  try {
    localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
  } catch {
    // ignore storage errors
  }
};
