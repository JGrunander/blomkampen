/**
 * The owner's decision 29 December 2026: only the signs that are easy to understand from the pictures are used.
 * The others are saved and come back one by one when their picture has been drawn again.
 * Remove a word here when its new card is approved.
 */
const waiting = new Set([
  // The arrow or the hand shape is not clear enough yet.
  "BÅT", "ELEFANT", "MÅNGA", "FÄRGER", "RÖD", "BLÅ", "BRUN", "ROSA", "ORANGE", "VIT", "GRÅ", "GUL",
  "HUND", "KATT", "HÄST", "SKOLA", "LÄRARE", "ÄTA", "GLAD", "LEDSEN", "FISK",
  // No card in the decided style.
  "JA", "SJÖHÄST", "SJÖSTJÄRNA", "BRYGGA", "GRÖN", "LILA",
  // Clear picture, but it was the only colour left. It comes back together with the other colours.
  "SVART",
  // "Better twenty really good ones than some weak ones" (the owner, 29 December 2026):
  // the two steps look almost the same, or the movement is hard to see.
  "VATTEN", "DRICKA", "LEKA", "HAV", "HAJ", "BLÄCKFISK", "SNÄLL", "FISKA",
  // Compared with the film in Svenskt teckenspråkslexikon (00529) on 30 December 2026: both hands go down and up together,
  // the right hand always on top. Our picture shows the hands changing places.
  "BADA",
]);
export const waitingSigns: ReadonlySet<string> = waiting;

/** Our own checks open the whole bank, also the signs that wait. */
const showsWholeBank = () => { try { return localStorage.getItem("blomkampen.qa.wholeBank") === "1"; } catch { return false; } };
export const isWaitingSign = (word: { word: string; category: string }): boolean =>
  word.category.includes("Teckenspråk Vanliga") && waiting.has(word.word.toUpperCase()) && !showsWholeBank();
