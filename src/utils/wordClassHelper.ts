export type WordClass = "substantiv" | "adjektiv";

interface WordClassInfo {
  sv: { label: string; description: string };
  en: { label: string; description: string };
  sr: { label: string; description: string };
}

const wordClassDescriptions: Record<WordClass, WordClassInfo> = {
  substantiv: {
    sv: { label: "Substantiv", description: "Ett substantiv är ett namn på en sak, ett djur, en person eller en plats. Till exempel: katt, boll, mamma." },
    en: { label: "Noun", description: "A noun is a word for a thing, animal, person, or place. For example: cat, ball, mom." },
    sr: { label: "Именица", description: "Именица је реч за ствар, животињу, особу или место. На пример: мачка, лопта, мама." },
  },
  adjektiv: {
    sv: { label: "Adjektiv", description: "Ett adjektiv beskriver hur något ser ut eller känns. Till exempel: röd, stor, glad." },
    en: { label: "Adjective", description: "An adjective describes how something looks or feels. For example: red, big, happy." },
    sr: { label: "Придев", description: "Придев описује како нешто изгледа или се осећа. На пример: црвен, велик, срећан." },
  },
};

export function getWordClass(category: string): WordClass {
  // Färger / Colors / Боје are adjectives
  if (category.includes("Färger") || category.includes("Colors") || category.includes("Боје")) {
    return "adjektiv";
  }
  return "substantiv";
}

export function getWordClassLabel(wordClass: WordClass, language: "sv" | "en" | "sr"): string {
  return wordClassDescriptions[wordClass][language].label;
}

export function getWordClassDescription(wordClass: WordClass, language: "sv" | "en" | "sr"): string {
  return wordClassDescriptions[wordClass][language].description;
}
