export type WordClass = "substantiv" | "adjektiv" | "verb";

interface LocalizedInfo {
  label: string;
  description: string;
}

interface MultiLangInfo {
  sv: LocalizedInfo;
  en: LocalizedInfo;
  sr: LocalizedInfo;
}

// Grammatical word classes
const wordClassDescriptions: Record<WordClass, MultiLangInfo> = {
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
    en: { label: "Verb", description: "A verb is a word that describes an action. For example: run, eat, sleep." },
    sr: { label: "Глагол", description: "Глагол је реч која описује радњу. На пример: трчати, јести, спавати." },
  },
};

// Thematic category descriptions
const categoryDescriptions: Record<string, MultiLangInfo> = {
  "Djur": {
    sv: { label: "Djur", description: "Levande varelser som kan röra sig, till exempel katter, hundar och fåglar." },
    en: { label: "Animals", description: "Living creatures that can move, like cats, dogs, and birds." },
    sr: { label: "Животиње", description: "Жива бића која се крећу, попут мачака, паса и птица." },
  },
  "Färger": {
    sv: { label: "Färger", description: "Ord som beskriver vilken färg något har, till exempel röd, blå och grön." },
    en: { label: "Colors", description: "Words that describe what color something is, like red, blue, and green." },
    sr: { label: "Боје", description: "Речи које описују боју нечега, попут црвене, плаве и зелене." },
  },
  "Mat": {
    sv: { label: "Mat", description: "Saker vi äter och dricker, till exempel bröd, äpple och mjölk." },
    en: { label: "Food", description: "Things we eat and drink, like bread, apple, and milk." },
    sr: { label: "Храна", description: "Ствари које једемо и пијемо, попут хлеба, јабуке и млека." },
  },
  "Skolan": {
    sv: { label: "Skolan", description: "Saker som finns i skolan, till exempel penna, bok och lärare." },
    en: { label: "School", description: "Things found in school, like pen, book, and teacher." },
    sr: { label: "Школа", description: "Ствари које се налазе у школи, попут оловке, књиге и учитеља." },
  },
  "Familjen": {
    sv: { label: "Familjen", description: "Människor i en familj, till exempel mamma, pappa och syster." },
    en: { label: "Family", description: "People in a family, like mom, dad, and sister." },
    sr: { label: "Породица", description: "Чланови породице, попут маме, тате и сестре." },
  },
  "Högtider": {
    sv: { label: "Högtider", description: "Speciella dagar vi firar, till exempel jul, påsk och midsommar." },
    en: { label: "Holidays", description: "Special days we celebrate, like Christmas, Easter, and Midsummer." },
    sr: { label: "Празници", description: "Посебни дани које славимо, попут Божића, Ускрса и Нове године." },
  },
  "Kroppen": {
    sv: { label: "Kroppen", description: "Delar av kroppen, till exempel hand, öga och fot." },
    en: { label: "Body", description: "Parts of the body, like hand, eye, and foot." },
    sr: { label: "Тело", description: "Делови тела, попут руке, ока и стопала." },
  },
  "Naturen": {
    sv: { label: "Naturen", description: "Saker vi hittar i naturen, till exempel träd, sol och regn." },
    en: { label: "Nature", description: "Things we find in nature, like trees, sun, and rain." },
    sr: { label: "Природа", description: "Ствари у природи, попут дрвећа, сунца и кише." },
  },
  "Fordon": {
    sv: { label: "Fordon", description: "Saker vi åker med, till exempel bil, buss och cykel." },
    en: { label: "Vehicles", description: "Things we travel in, like car, bus, and bicycle." },
    sr: { label: "Возила", description: "Ствари којима путујемо, попут аутомобила, аутобуса и бицикла." },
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

/** Extract the thematic category name from category string (strip emoji prefix) */
function extractCategoryName(category: string): string {
  return category.replace(/^[^\p{L}]*/u, "").trim();
}

/** Get a random display: either word class or thematic category */
export function getRandomClassOrCategory(
  category: string,
  language: "sv" | "en" | "sr"
): { label: string; description: string; type: "ordklass" | "kategori" } {
  const categoryName = extractCategoryName(category);
  const wordClass = getWordClass(category);
  const hasCategoryInfo = categoryDescriptions[categoryName] != null;

  // Randomly pick word class or category
  const showWordClass = !hasCategoryInfo || Math.random() < 0.5;

  if (showWordClass) {
    return {
      label: wordClassDescriptions[wordClass][language].label,
      description: wordClassDescriptions[wordClass][language].description,
      type: "ordklass",
    };
  }

  const catInfo = categoryDescriptions[categoryName][language];
  return {
    label: catInfo.label,
    description: catInfo.description,
    type: "kategori",
  };
}

/** Get the section title translated */
export function getClassCategoryTitle(language: "sv" | "en" | "sr"): string {
  if (language === "sv") return "Ordklass/Kategori";
  if (language === "en") return "Word class/Category";
  return "Врста/Категорија";
}
