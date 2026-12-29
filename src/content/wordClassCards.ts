import { getWordClassLabel, type WordClass } from "@/utils/wordClassHelper";
import { isPlayTopic, playTopicCards, type PlayTopic } from "./playTopicCards";
import type { SpokenPart } from "@/utils/spokenClue";

/**
 * The explanation cards for children aged 7–9 (owner request 29 December 2026): one short sentence,
 * a few examples and a trick to try. Other languages keep their text in wordClassExplanations.
 * An example is [what is shown, what is read, the language of the voice]; the last two are optional.
 */
type Example = readonly [shown: string, read?: string, language?: "sv" | "en"];
export interface WordClassCard { text: string; examples: readonly Example[]; tip: string }

const cards: Record<"sv" | "en", Partial<Record<WordClass, WordClassCard>>> = {
  sv: {
    substantiv: {
      text: "Ett substantiv är ett ord för en sak, ett djur, en person, en plats eller en känsla.",
      examples: [["boll"], ["katt"], ["lärare"], ["skola"], ["glädje"]],
      tip: "Kan du säga ”en” eller ”ett” framför? Då är det ofta ett substantiv.",
    },
    adjektiv: {
      text: "Ett adjektiv berättar hur någon eller något är.",
      examples: [["en röd boll"], ["en stor hund"], ["ett glatt barn"]],
      tip: "Fråga dig: Hur är bollen? Hur är hunden?",
    },
    verb: {
      text: "Ett verb berättar vad någon gör eller vad som händer.",
      examples: [["springa"], ["sova"], ["regna"]],
      tip: "Kan du säga ”att” framför? Då är det ofta ett verb: att springa.",
    },
    adverb: {
      text: "Ett adverb berättar ofta hur, när eller var något händer.",
      examples: [["Hon springer snabbt."], ["Vi kommer snart."], ["Katten är här."]],
      tip: "Fråga dig: Hur? När? Var?",
    },
    preposition: {
      text: "En preposition är ett litet ord som ofta visar var något är.",
      examples: [["på bordet"], ["under stolen"], ["i väskan"]],
      tip: "Tänk på en katt och en låda. Katten kan vara i, på, under eller bakom lådan.",
    },
    pronoun: {
      text: "Ett pronomen är ett ord som pekar på någon eller något utan att säga namnet.",
      examples: [["jag"], ["du"], ["vi"], ["Maja läser. Hon ler."]],
      tip: "Säg ”hon” i stället för ”Maja”. Säg ”den” i stället för ”bollen”.",
    },
    conjunction: {
      text: "En konjunktion är ett litet ord som binder ihop ord eller meningar.",
      examples: [["katt och hund"], ["te eller vatten"], ["liten men stark"]],
      tip: "Tänk på lim. Ordet håller ihop det som står före och efter.",
    },
    subjunction: {
      text: "En subjunktion börjar en del av meningen som ofta berättar varför eller när något händer.",
      examples: [["Jag stannar inne eftersom det regnar."], ["Vi äter när du kommer."]],
      tip: "Varför stannar jag inne? Eftersom det regnar. När äter vi? När du kommer.",
    },
    numeral: {
      text: "Ett räkneord berättar hur många det är eller vilken plats något har.",
      examples: [["två"], ["sju"], ["första"], ["tredje"]],
      tip: "Här skriver du talen med bokstäver, inte med siffror.",
    },
    interjection: {
      text: "En interjektion är ett utrop eller en hälsning.",
      examples: [["Oj!"], ["Aj!"], ["Hurra!"], ["Hej!"]],
      tip: "Ordet kan stå helt ensamt och ändå säga något.",
    },
    particle: {
      text: "En partikel är ett litet ord som hör ihop med ett verb. Tillsammans kan de betyda något nytt.",
      examples: [["tycka om"], ["äta upp"], ["hälsa på"]],
      tip: "Att äta upp betyder att äta allt. Att hälsa på betyder att besöka någon.",
    },
    determiner: {
      text: "Ett bestämningsord visar vilken sak du menar eller hur många det är.",
      examples: [["den här boken"], ["min boll"], ["några äpplen"]],
      tip: "Fråga dig: Vilken? Vems? Hur många?",
    },
    tempus: {
      text: "Tempus visar när något händer: nu, förut eller senare.",
      examples: [["Jag leker nu."], ["Jag lekte i går."], ["Jag ska leka i morgon."]],
      tip: "Jämför ”leker”, ”lekte” och ”ska leka”. Orden visar när det händer.",
    },
    "särskrivning": {
      text: "Ett sammansatt ord är två eller flera ord som sitter ihop.",
      examples: [["fot + boll = fotboll", "fot, boll, fotboll"], ["sol + ros = solros", "sol, ros, solros"]],
      tip: "Skriv ihop orden. En sjuksköterska är inte samma sak som en sjuk sköterska.",
    },
    "open compound": {
      text: "På engelska kan två ord med mellanrum betyda en enda sak.",
      examples: [["ice cream", "ice cream", "en"], ["post office", "post office", "en"]],
      tip: "Läs båda orden tillsammans. ”Ice cream” betyder glass.",
    },
    "hyphenated compound": {
      text: "På engelska skrivs en del ord ihop med bindestreck.",
      examples: [["mother-in-law", "mother-in-law", "en"], ["merry-go-round", "merry-go-round", "en"]],
      tip: "Bindestrecket är det korta strecket som håller ihop orden.",
    },
    "closed compound": {
      text: "På engelska sitter en del ord ihop till ett enda ord.",
      examples: [["tooth + brush = toothbrush", "tooth, brush, toothbrush", "en"], ["sun + flower = sunflower", "sun, flower, sunflower", "en"]],
      tip: "Dela ordet i två. Känner du igen delarna?",
    },
  },
  en: {
    substantiv: {
      text: "A noun is a word for a thing, an animal, a person, a place or a feeling.",
      examples: [["ball"], ["cat"], ["teacher"], ["school"], ["joy"]],
      tip: "Can you say “the” in front of it? Then it is often a noun.",
    },
    adjektiv: {
      text: "An adjective tells you what someone or something is like.",
      examples: [["a red ball"], ["a big dog"], ["a happy child"]],
      tip: "Ask yourself: What is the ball like? What is the dog like?",
    },
    verb: {
      text: "A verb tells you what someone does or what happens.",
      examples: [["run"], ["sleep"], ["rain"]],
      tip: "Can you say “to” in front of it? Then it is often a verb: to run.",
    },
    adverb: {
      text: "An adverb often tells you how, when or where something happens.",
      examples: [["She runs quickly."], ["We arrive soon."], ["The cat is here."]],
      tip: "Ask yourself: How? When? Where?",
    },
    preposition: {
      text: "A preposition is a little word that often shows where something is.",
      examples: [["on the table"], ["under the chair"], ["in the bag"]],
      tip: "Picture a cat and a box. The cat can be in, on, under or behind it.",
    },
    pronoun: {
      text: "A pronoun is a word that points to someone or something without naming them.",
      examples: [["I"], ["you"], ["we"], ["Maya reads. She smiles."]],
      tip: "Say “she” instead of “Maya”. Say “it” instead of “the book”.",
    },
    conjunction: {
      text: "A conjunction is a little word that joins words or sentences.",
      examples: [["cats and dogs"], ["tea or water"], ["small but strong"]],
      tip: "Think of glue. The word holds together what comes before and after.",
    },
    subjunction: {
      text: "This kind of word starts a part of a sentence that often tells you why or when.",
      examples: [["I stay in because it is raining."], ["We eat when you arrive."]],
      tip: "Why do I stay in? Because it is raining. When do we eat? When you arrive.",
    },
    numeral: {
      text: "A number word tells you how many there are or where someone comes in a line.",
      examples: [["two"], ["seven"], ["first"], ["third"]],
      tip: "Write the numbers as words, not digits.",
    },
    interjection: {
      text: "An interjection is a word you call out, or a greeting.",
      examples: [["Oh!"], ["Ouch!"], ["Hooray!"], ["Hello!"]],
      tip: "The word can stand all alone and still say something.",
    },
    particle: {
      text: "A particle is a little word that belongs to a verb. Together they can mean something new.",
      examples: [["eat up"], ["take off"], ["give up"]],
      tip: "To eat up means to eat everything. To give up means to stop trying.",
    },
    determiner: {
      text: "A determiner shows which thing you mean or how many there are.",
      examples: [["this book"], ["my ball"], ["some apples"]],
      tip: "Ask yourself: Which one? Whose? How many?",
    },
    tempus: {
      text: "Tense shows when something happens: now, before or later.",
      examples: [["I am playing now."], ["I played yesterday."], ["I will play tomorrow."]],
      tip: "Compare “am playing”, “played” and “will play”. The words tell you when it happens.",
    },
    "särskrivning": {
      text: "In Swedish, a word made from two or more words is usually written without spaces.",
      examples: [["fot + boll = fotboll", "fot, boll, fotboll", "sv"], ["sol + ros = solros", "sol, ros, solros", "sv"]],
      tip: "Join the parts if they make one word. Fotboll means football, and solros means sunflower.",
    },
    "open compound": {
      text: "Sometimes two words with a space between them name one thing.",
      examples: [["ice cream"], ["post office"], ["living room"]],
      tip: "Read both words together. Ice cream is one thing.",
    },
    "hyphenated compound": {
      text: "Some words are joined with little lines called hyphens.",
      examples: [["mother-in-law"], ["merry-go-round"]],
      tip: "The hyphen is the short line that holds the words together.",
    },
    "closed compound": {
      text: "Sometimes two words are joined into one word without a space.",
      examples: [["tooth + brush = toothbrush", "tooth, brush, toothbrush"], ["sun + flower = sunflower", "sun, flower, sunflower"]],
      tip: "Split the word in two. Do you know both parts?",
    },
  },
};

export type ExplanationKey = WordClass | PlayTopic;
export const wordClassCard = (key: ExplanationKey, language: string): WordClassCard | undefined =>
  language !== "sv" && language !== "en" ? undefined : isPlayTopic(key) ? playTopicCards[language][key] : cards[language][key];
export const explanationTitle = (key: ExplanationKey, language: string): string =>
  isPlayTopic(key) ? playTopicCards[language === "sv" ? "sv" : "en"][key].title : getWordClassLabel(key, language as Parameters<typeof getWordClassLabel>[1]);

/** The card part by part, so that every sentence is recorded once and each language has its own voice. */
export const spokenWordClassCard = (label: string, card: WordClassCard, language: string): SpokenPart[] => [
  { text: label, language }, { text: card.text, language },
  ...card.examples.map(([shown, read, voice]) => ({ text: read ?? shown, language: voice ?? language })),
  { text: card.tip, language },
].map(part => ({ ...part, text: part.text.replace(/[”“]/g, "") })); // quotation marks are seen, not heard

export const wordClassesWithCard = (language: "sv" | "en") => Object.keys(cards[language]) as WordClass[];

// Each explanation comes by itself only the first time it is needed (owner request 29 December 2026).
const SEEN = "blomkampen.wordClassSeen";
export function wordClassSeen(wordClass: ExplanationKey): boolean {
  try { return (localStorage.getItem(SEEN) ?? "").split(",").includes(wordClass); } catch { return false; }
}
export function rememberWordClass(wordClass: ExplanationKey): void {
  try {
    const seen = new Set((localStorage.getItem(SEEN) ?? "").split(",").filter(Boolean));
    localStorage.setItem(SEEN, [...seen.add(wordClass)].join(","));
  } catch { /* Private browsing: the explanation comes again next time. */ }
}
