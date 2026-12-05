// Independent accepted inventory: door removal af4578b5 and published #556.
// Do not derive expected IDs from objectSoundRounds: a missing/extra clip must fail.
export const APPROVED_OBJECT_SOUND_CLIPS = [
  "phone", "piano", "drum", "clock", "flute", "siren", "engine", "guitar", "dog",
] as const;
export const EXCLUDED_OBJECT_SOUND_CLIPS = ["rain", "snowstorm", "ticking", "knock"] as const;
