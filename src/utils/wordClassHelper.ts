export type WordClass = "substantiv" | "adjektiv" | "verb";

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
  verb: {
    sv: { label: "Verb", description: "Ett verb är ett ord som beskriver vad någon gör. Till exempel: springa, äta, sova." },
    en: { label: "Verb", description: "A verb is a word that describes what someone does. For example: run, eat, sleep." },
    sr: { label: "Глагол", description: "Глагол је реч која описује шта неко ради. На пример: трчати, јести, спавати." },
  },
};

export function getWordClass(category: string): WordClass {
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

export function getAllWordClasses(): WordClass[] {
  return ["substantiv", "adjektiv", "verb"];
}

export function getWordClassesTitle(language: "sv" | "en" | "sr"): string {
  if (language === "sv") return "Ordklasser";
  if (language === "en") return "Word classes";
  return "Врсте речи";
}

export function getRandomDisplayLabel(category: string, language: "sv" | "en" | "sr"): string {
  const wordClass = getWordClass(category);
  const labels = [
    getWordClassLabel(wordClass, language),
    category,
  ];
  return labels[Math.floor(Math.random() * labels.length)];
}
