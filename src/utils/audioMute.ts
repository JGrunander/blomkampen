let muted = false;

export const isAudioMuted = () => muted;
export const setAudioMuted = (value: boolean) => {
  muted = value;
};
