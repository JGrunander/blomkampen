// Expected inventory for the expanded deck.
// Do not derive expected IDs from objectSoundRounds: a missing/extra clip must fail.
export const APPROVED_OBJECT_SOUND_CLIPS = [
  "phone", "piano", "drum", "clock", "flute", "siren", "engine", "guitar", "dog",
  "cat", "cow", "sheep", "horse", "duck", "bird", "waves", "keys", "clap", "bee",
] as const;
export const EXCLUDED_OBJECT_SOUND_CLIPS = ["rain", "snowstorm", "ticking", "knock"] as const;
