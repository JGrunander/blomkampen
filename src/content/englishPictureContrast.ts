import pictures from "./englishSoundPlayPictures.json";

// Explicit semantic families; hot dog, computer mouse and bell pepper stay independent.
export const englishPictureFamilies: readonly (readonly string[])[] = [
  [
    "cat",
    "cat face",
    "black cat",
    "weary cat",
    "crying cat",
    "pouting cat",
    "grinning cat",
    "cat with wry smile"
  ],
  [
    "dog",
    "dog face",
    "guide dog",
    "service dog"
  ],
  [
    "mouse",
    "mouse face"
  ],
  [
    "pig",
    "pig face",
    "pig nose"
  ],
  [
    "cow",
    "cow face",
    "ox"
  ],
  [
    "horse",
    "horse face",
    "horse racing",
    "carousel horse"
  ],
  [
    "rabbit",
    "rabbit face"
  ],
  [
    "tiger",
    "tiger face"
  ],
  [
    "book",
    "books",
    "blue book",
    "open book",
    "green book",
    "orange book"
  ],
  [
    "boat",
    "canoe",
    "ship",
    "ferry",
    "motor boat",
    "speedboat",
    "man rowing a boat",
    "woman rowing a boat",
    "person rowing a boat"
  ],
  [
    "bell",
    "doorbell",
    "bellhop bell",
    "bell with slash"
  ],
  [
    "automobile",
    "oncoming automobile",
    "taxi",
    "oncoming taxi",
    "racing car",
    "police car",
    "oncoming police car"
  ],
  [
    "ewe",
    "ram"
  ],
  [
    "bee",
    "honeybee"
  ],
  ["zombie", "man zombie", "woman zombie"]
];
const families = new Map(englishPictureFamilies.flatMap((words,index)=>words.map(word=>[word,"family:"+index] as const)));
export function englishPictureContrastKey(word:string) { return families.get(word) ?? (pictures as Record<string,string>)[word]?.replace(/\uFE0F/g, "") ?? word; }
