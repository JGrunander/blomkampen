// Bornholmslek > Blomkampen nybörjare. Initial Swedish editorial bank.
// Only enable a language after its fifty own words and clues are reviewed.
import type { ContentLanguage } from "./validation";
import { shuffled } from "./soundRoundQueue";

export type BeginnerWord = {readonly word: string; readonly clue: string};

export const beginnerSwedishWords: readonly BeginnerWord[] = [
  {
    "word": "SOL",
    "clue": "Den lyser på himlen på dagen."
  },
  {
    "word": "BIL",
    "clue": "Den har fyra hjul och kör på vägen."
  },
  {
    "word": "HUS",
    "clue": "Där kan en familj bo."
  },
  {
    "word": "MAT",
    "clue": "Det äter vi när vi är hungriga."
  },
  {
    "word": "BOK",
    "clue": "Den har sidor som vi kan läsa."
  },
  {
    "word": "SKO",
    "clue": "Den har du på foten när du går ut."
  },
  {
    "word": "MUS",
    "clue": "Ett litet djur som piper och har lång svans."
  },
  {
    "word": "ROS",
    "clue": "En blomma som ofta har taggar."
  },
  {
    "word": "RIS",
    "clue": "Små korn som man kan koka och äta."
  },
  {
    "word": "PIL",
    "clue": "Den flyger iväg från en båge."
  },
  {
    "word": "TÅG",
    "clue": "Det kör på räls och har många vagnar."
  },
  {
    "word": "BÅT",
    "clue": "Man kan åka med den på vatten."
  },
  {
    "word": "BEN",
    "clue": "Du går och springer med dina två."
  },
  {
    "word": "FOT",
    "clue": "Den sitter längst ner på benet."
  },
  {
    "word": "ARM",
    "clue": "Den sitter vid axeln och har en hand längst ut."
  },
  {
    "word": "MUN",
    "clue": "Med den äter du och pratar."
  },
  {
    "word": "HÅR",
    "clue": "Det växer på huvudet."
  },
  {
    "word": "ÖGA",
    "clue": "Med det kan du se."
  },
  {
    "word": "ÖRA",
    "clue": "Kroppsdel på sidan av huvudet som du lyssnar med."
  },
  {
    "word": "GET",
    "clue": "Ett djur med horn som kan säga mä."
  },
  {
    "word": "REN",
    "clue": "Djuret som brukar dra tomtens släde."
  },
  {
    "word": "SÄL",
    "clue": "Ett djur som simmar och vilar på klippor."
  },
  {
    "word": "HAJ",
    "clue": "En stor fisk med vassa tänder."
  },
  {
    "word": "RÄV",
    "clue": "Ett rödbrunt djur med yvig svans."
  },
  {
    "word": "FÅR",
    "clue": "Ett ulligt djur som säger bä."
  },
  {
    "word": "ORM",
    "clue": "Ett långt djur som saknar ben."
  },
  {
    "word": "VAL",
    "clue": "Ett jättestort djur som lever i havet."
  },
  {
    "word": "LUS",
    "clue": "Ett pyttelitet kryp som kan finnas i håret."
  },
  {
    "word": "LÖV",
    "clue": "Det sitter på träd och kan falla ner på hösten."
  },
  {
    "word": "SNÖ",
    "clue": "Vitt och kallt som faller från himlen på vintern."
  },
  {
    "word": "SJÖ",
    "clue": "Mycket vatten med land runt omkring."
  },
  {
    "word": "HEM",
    "clue": "Platsen där du bor och sover."
  },
  {
    "word": "RUM",
    "clue": "Ett av flera utrymmen inne i ett hus."
  },
  {
    "word": "TAK",
    "clue": "Det finns högst upp på huset och skyddar mot regn."
  },
  {
    "word": "VÄG",
    "clue": "Där kör bilar och bussar."
  },
  {
    "word": "DAG",
    "clue": "Tiden mellan morgon och kväll."
  },
  {
    "word": "GUL",
    "clue": "Färgen på en mogen banan."
  },
  {
    "word": "BLÅ",
    "clue": "Färgen på en klar himmel."
  },
  {
    "word": "VIT",
    "clue": "Färgen på nyfallen snö."
  },
  {
    "word": "RÖD",
    "clue": "Färgen på en mogen jordgubbe."
  },
  {
    "word": "SUR",
    "clue": "Så kan en citron smaka."
  },
  {
    "word": "HET",
    "clue": "Så är något som är väldigt varmt."
  },
  {
    "word": "SÖT",
    "clue": "Så smakar ofta godis."
  },
  {
    "word": "KUL",
    "clue": "När något är roligt är det så."
  },
  {
    "word": "BAD",
    "clue": "När du hoppar i vattnet kan du ta ett sådant."
  },
  {
    "word": "LEK",
    "clue": "Något roligt barn kan göra tillsammans."
  },
  {
    "word": "KEX",
    "clue": "En liten knaprig kaka som du kan äta."
  },
  {
    "word": "PAJ",
    "clue": "En bakad rätt med skal och fyllning."
  },
  {
    "word": "OST",
    "clue": "Du kan ha den på smörgåsen."
  },
  {
    "word": "LÖK",
    "clue": "När du skär den kan du börja gråta."
  }
];

export const beginnerWords: Partial<Record<ContentLanguage,readonly BeginnerWord[]>> = {sv:beginnerSwedishWords};

/** Three distinct answer letters plus two unrelated visible ABC keyboard letters. */
export function beginnerChoices(word:string, alphabet:readonly string[], variant=0):ReadonlySet<string> {
 const correct=Array.from(word.normalize("NFC").toUpperCase());
 if(correct.length!==3 || new Set(correct).size!==3) throw new Error("Beginner answer requires three different letters");
 // Never offer an unsolvable round when a locale uses signs not present on
 // its current keyboard. Hanzi/kana/hangul need their reviewed three-unit input
 // implementation before being enabled in the playable beginner registry.
 const normalizedAlphabet=Array.from(new Set(alphabet.map(c=>c.normalize("NFC").toUpperCase())));
 if(correct.some(c=>!normalizedAlphabet.includes(c)))throw new Error("Beginner answer has a character absent from the keyboard");
 const available=normalizedAlphabet.filter(c=>!correct.includes(c));
 if(available.length<2)throw new Error("Two distinct distractors required");
 const offset=(Array.from(word).reduce((n,c)=>n+(c.codePointAt(0)??0),0)+variant*7)%available.length;
 const first=available[offset];
 const next=available[(offset+5)%available.length];
 const second=next===first?available[(offset+1)%available.length]:next;
 return new Set([...correct,first,second]);
}

/** Route only reviewed, actually enabled beginner banks from the last course step. */
export function beginnerCourseDestination(language: ContentLanguage): "beginner" | "all" {
  return beginnerWords[language]?.length === 50 ? "beginner" : "all";
}

// Reuse the reviewed Easy-only queue policy from the three-level draft.
// Shuffle without replacement; swap at a cycle boundary instead of losing a word.
export type BeginnerEasyDeck = Readonly<{ order: readonly number[]; next: number }>;
export function initialBeginnerEasyDeck(length: number, random: () => number = Math.random): BeginnerEasyDeck {
  return { order: shuffled(Array.from({ length }, (_, i) => i), random), next: 0 };
}
export function advanceBeginnerEasyDeck(deck: BeginnerEasyDeck, random: () => number = Math.random): BeginnerEasyDeck {
  if (!deck.order.length) return deck;
  if (deck.next + 1 < deck.order.length) return { ...deck, next: deck.next + 1 };
  const prior = deck.order[deck.next];
  const order = initialBeginnerEasyDeck(deck.order.length, random).order.slice();
  if (order.length > 1 && order[0] === prior) [order[0], order[1]] = [order[1], order[0]];
  return { order, next: 0 };
}
