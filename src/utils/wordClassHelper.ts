import { partOfSpeechLabel } from '@/content/grammar';
import {isLegacyLanguage,localize} from '@/content/gameLocale';
import type {ContentLanguage} from '@/content/validation';
import categoryIndex from "@/content/category-index.json";
export type WordClass = "adverb" | "preposition" | "interjection" | "particle" | "determiner" | "classifier" | "substantiv" | "adjektiv" | "verb" | "tempus" | "särskrivning" | "open compound" | "hyphenated compound" | "closed compound";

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
const wordClassDescriptions: Partial<Record<WordClass, MultiLangInfo>> = {
  substantiv: {
    sv: { label: "Substantiv", description: "Ett substantiv är ett namn på en sak, ett djur, en person eller en plats. Till exempel: Katt, Boll, Mamma." },
    en: { label: "Noun", description: "A noun is a word for a thing, animal, person, or place. For example: Cat, Ball, Mom." },
    sr: { label: "Именица", description: "Именица је реч за ствар, животињу, особу или место. На пример: Мачка, Лопта, Мама." },
  },
  adjektiv: {
    sv: { label: "Adjektiv", description: "Ett adjektiv beskriver hur något ser ut eller känns. Till exempel: Röd, Stor, Glad." },
    en: { label: "Adjective", description: "An adjective describes how something looks or feels. For example: Red, Big, Happy." },
    sr: { label: "Придев", description: "Придев описује како нешто изгледа или се осећа. На пример: Црвен, Велик, Срећан." },
  },
  verb: {
    sv: { label: "Verb", description: "Ett verb är ett ord som beskriver vad någon gör. Till exempel: Springa, Äta, Sova." },
    en: { label: "Verb", description: "A verb is a word that describes an action. For example: Run, Eat, Sleep." },
    sr: { label: "Глагол", description: "Глагол је реч која описује радњу. На пример: Трчати, Јести, Спавати." },
  },
  särskrivning: {
    sv: { label: "Särskrivning", description: "En särskrivning är ett sammansatt ord som ofta skrivs fel som två ord. Till exempel: Pannkaka (inte Pann Kaka), Jordgubbe (inte Jord Gubbe)." },
    en: { label: "Compound word", description: "A compound word is two words joined together. For example: Pancake (not Pan Cake), Strawberry (not Straw Berry)." },
    sr: { label: "Сложеница", description: "Сложеница је реч настала спајањем две речи. На пример: Палачинка, Јагода." },
  },
  "open compound": {
    sv: { label: "Open compound", description: "Ett open compound är två separata ord som tillsammans bildar ett begrepp. Till exempel: Ice Cream, Post Office." },
    en: { label: "Open compound", description: "An open compound is two separate words that form a single concept. For example: Ice Cream, Post Office, High School." },
    sr: { label: "Отворена сложеница", description: "Отворена сложеница су две одвојене речи које заједно чине појам. На пример: Ice Cream, Post Office." },
  },
  "hyphenated compound": {
    sv: { label: "Hyphenated compound", description: "Ett hyphenated compound är ord som binds ihop med bindestreck. Till exempel: Mother-in-law, Well-known." },
    en: { label: "Hyphenated compound", description: "A hyphenated compound uses a hyphen to join words together. For example: Mother-in-law, Well-known, Six-year-old." },
    sr: { label: "Сложеница са цртицом", description: "Сложеница са цртицом користи цртицу за спајање речи. На пример: Mother-in-law, Well-known." },
  },
  "closed compound": {
    sv: { label: "Closed compound", description: "Ett closed compound är två ord ihopskrivna till ett. Till exempel: Toothbrush, Notebook, Football." },
    en: { label: "Closed compound", description: "A closed compound is two words written as one. For example: Toothbrush, Notebook, Football." },
    sr: { label: "Затворена сложеница", description: "Затворена сложеница су две речи написане као једна. На пример: Toothbrush, Notebook, Football." },
  },
  tempus: {
    sv: { label: "Tempus", description: "Tempus visar när något händer – nu, förut eller i framtiden. Till exempel: springer (nu), sprang (förut), ska springa (framtid)." },
    en: { label: "Tense", description: "Tense shows when something happens – now, before, or in the future. For example: runs (now), ran (before), will run (future)." },
    sr: { label: "Глаголско време", description: "Глаголско време показује када се нешто дешава – сада, раније или у будућности. На пример: трчи (сада), трчао (раније), ће трчати (будућност)." },
  },
};

// Map category keys to word classes
const categoryToWordClass: Record<string, WordClass> = {
  "Djur": "substantiv",
  "Färger": "adjektiv",
  "Mat": "substantiv",
  "Natur": "substantiv",
  "Saker": "substantiv",
  "Kroppen": "substantiv",
  "Skola": "substantiv",
  "Familj": "substantiv",
  "Högtider": "substantiv",
  "Handlingar": "verb",
  "Tempus": "tempus",
  "Babblarna": "substantiv",
  "Teckenspråk Vanliga": "substantiv",
  "Teckenspråk Alfabet": "substantiv",
  "Skandinavien": "substantiv",
  "Europa": "substantiv",
  "Asien": "substantiv",
  "Afrika": "substantiv",
  "Nordamerika": "substantiv",
  "Sydamerika": "substantiv",
  "Oceanien": "substantiv",
  "Sport": "substantiv",
  "Kläder": "substantiv",
  "Yrken": "substantiv",
  "Känslor": "adjektiv",
  "Hemma": "substantiv",
  // English
  "Animals": "substantiv",
  "Colors": "adjektiv",
  "Food": "substantiv",
  "Nature": "substantiv",
  "Things": "substantiv",
  "Body": "substantiv",
  "School": "substantiv",
  "Family": "substantiv",
  "Holidays": "substantiv",
  "Actions": "verb",
  "Tenses": "tempus",
  "Scandinavia": "substantiv",
  "Europe": "substantiv",
  "Asia": "substantiv",
  "Africa": "substantiv",
  "NorthAmerica": "substantiv",
  "SouthAmerica": "substantiv",
  "Oceania": "substantiv",
  "Sports": "substantiv",
  "Clothes": "substantiv",
  "Jobs": "substantiv",
  "Feelings": "adjektiv",
  "Home": "substantiv",
  "OpenCompounds": "open compound",
  "HyphenatedCompounds": "hyphenated compound",
  "ClosedCompounds": "closed compound",
  // Serbian
  "Животиње": "substantiv",
  "Породица": "substantiv",
  "Боје": "adjektiv",
  "Радње": "verb",
  "Времена": "tempus",
  "Празници": "substantiv",
  "Тело": "substantiv",
  "Храна": "substantiv",
  "Природа": "substantiv",
  "Ствари": "substantiv",
  "Школа": "substantiv",
  "Бабларна": "substantiv",
  "Скандинавија": "substantiv",
  "Европа": "substantiv",
  "Азија": "substantiv",
  "Африка": "substantiv",
  "СевернаАмерика": "substantiv",
  "ЈужнаАмерика": "substantiv",
  "Океанија": "substantiv",
  "Спорт": "substantiv",
  "Одећа": "substantiv",
  "Занимања": "substantiv",
  "Осећања": "adjektiv",
  "Кућа": "substantiv",
  // Särskrivningar (Swedish only)
  "Särskrivningar": "särskrivning",
  // Books
  "HarryPotter": "substantiv",
  // Film
  "Frost": "substantiv",
  // Låttexter / Song lyrics
  "Barnvisor": "substantiv",
};

// All available thematic categories with emoji and translations
export interface CategoryOption {
  key: string; // e.g. "Djur"
  emoji: string;
  sv: string;
  en: string;
  sr: string;
}

// Subcategory for Film/TV
export interface SubCategoryOption extends CategoryOption {
  parentKey: string; // e.g. "TV-serier"
}

// Parent categories that have expandable subcategories
export interface ParentCategoryOption {
  key: string;
  emoji: string;
  sv: string;
  en: string;
  sr: string;
  children: SubCategoryOption[];
}

export const thematicCategories: CategoryOption[] = [
  { key: "Djur", emoji: "🐾", sv: "Djur", en: "Animals", sr: "Животиње" },
  { key: "Familj", emoji: "👨‍👩‍👧‍👦", sv: "Familj", en: "Family", sr: "Породица" },
  { key: "Färger", emoji: "🎨", sv: "Färger", en: "Colors", sr: "Боје" },
  { key: "Handlingar", emoji: "🏃", sv: "Handlingar", en: "Actions", sr: "Радње" },
  { key: "Hemma", emoji: "🏠", sv: "Hemma", en: "Home", sr: "Кућа" },
  { key: "Högtider", emoji: "🎉", sv: "Högtider", en: "Holidays", sr: "Празници" },
  { key: "Kläder", emoji: "👗", sv: "Kläder", en: "Clothes", sr: "Одећа" },
  { key: "Kroppen", emoji: "👋", sv: "Kroppen", en: "Body", sr: "Тело" },
  { key: "Känslor", emoji: "😊", sv: "Känslor", en: "Feelings", sr: "Осећања" },
  { key: "Mat", emoji: "🍎", sv: "Mat", en: "Food", sr: "Храна" },
  { key: "Natur", emoji: "🌿", sv: "Natur", en: "Nature", sr: "Природа" },
  { key: "Saker", emoji: "🎯", sv: "Saker", en: "Things", sr: "Ствари" },
  { key: "Skola", emoji: "🏫", sv: "Skola", en: "School", sr: "Школа" },
  { key: "Sport", emoji: "🏅", sv: "Sport", en: "Sports", sr: "Спорт" },
  { key: "Yrken", emoji: "💼", sv: "Yrken", en: "Jobs", sr: "Занимања" },
  { key: "OpenCompounds", emoji: "📖", sv: "Open compounds", en: "Open compounds", sr: "Отворене сложенице" },
  { key: "HyphenatedCompounds", emoji: "➖", sv: "Hyphenated compounds", en: "Hyphenated compounds", sr: "Сложенице са цртицом" },
  { key: "ClosedCompounds", emoji: "🔗", sv: "Closed compounds", en: "Closed compounds", sr: "Затворене сложенице" },
];

const knownKeys=new Set(thematicCategories.map(c=>c.key).concat(["Länder","Skandinavien","Norden","Europa","Asien","Afrika","Nordamerika","Sydamerika","Oceanien","Babblarna","Teckenspråk Vanliga","Teckenspråk Alfabet","Tempus","Presens","Preteritum","Särskrivningar"]));
for(const c of categoryIndex) if(!knownKeys.has(c.filterKey??c.id)) thematicCategories.push({key:'id:'+c.id,emoji:'📚',sv:c.labels.sv,en:c.labels.en,sr:c.labels.sr});

export const specialSectionCategories: ParentCategoryOption[] = [
  {
    key: "PassarAlder1-3",
    emoji: "👶",
    sv: "Barn 1-3 år",
    en: "Ages 1-3",
    sr: "Узраст 1-3",
    children: [
      { key: "Babblarna", parentKey: "PassarAlder1-3", emoji: "🟡", sv: "Babblarna", en: "Babblarna", sr: "Бабларна" },
    ],
  },
  {
    key: "TemaSkola",
    emoji: "🏫",
    sv: "Tema Skola",
    en: "School Theme",
    sr: "Тема Школа",
    children: [
      { key: "Teckenspråk Vanliga", parentKey: "TemaSkola", emoji: "🤟", sv: "Vanliga tecken", en: "Common signs", sr: "Уобичајени знакови" },
      { key: "Teckenspråk Alfabet", parentKey: "TemaSkola", emoji: "🔤", sv: "Alfabet", en: "Alphabet", sr: "Алфабет" },
    ],
  },
];

export const parentCategories: ParentCategoryOption[] = [
  {
    key: "Böcker",
    emoji: "📚",
    sv: "Böcker",
    en: "Books",
    sr: "Књиге",
    children: [
      { key: "HarryPotter", parentKey: "Böcker", emoji: "⚡", sv: "Harry Potter", en: "Harry Potter", sr: "Хари Потер" },
    ],
  },
  {
    key: "Film",
    emoji: "🎬",
    sv: "Film",
    en: "Movies",
    sr: "Филмови",
    children: [
      { key: "Frost", parentKey: "Film", emoji: "❄️", sv: "Frost", en: "Frozen", sr: "Залеђено краљевство" },
    ],
  },
  {
    key: "TV-serier",
    emoji: "📺",
    sv: "TV-serier",
    en: "TV shows",
    sr: "ТВ серије",
    children: [],
  },
  {
    key: "Låttexter",
    emoji: "🎵",
    sv: "Låttexter",
    en: "Song lyrics",
    sr: "Текстови песама",
    children: [
      { key: "Barnvisor", parentKey: "Låttexter", emoji: "🧒", sv: "Svenska barnvisor", en: "Swedish nursery rhymes", sr: "Шведске дечје песме" },
    ],
  },
  {
    key: "Länder",
    emoji: "🌍",
    sv: "Länder",
    en: "Countries",
    sr: "Земље",
    children: [
      { key: "Skandinavien", parentKey: "Länder", emoji: "🇸🇪", sv: "Norden", en: "Nordic countries", sr: "Нордијске земље" },
      { key: "Europa", parentKey: "Länder", emoji: "🇪🇺", sv: "Europa", en: "Europe", sr: "Европа" },
      { key: "Asien", parentKey: "Länder", emoji: "🌏", sv: "Asien", en: "Asia", sr: "Азија" },
      { key: "Afrika", parentKey: "Länder", emoji: "🌍", sv: "Afrika", en: "Africa", sr: "Африка" },
      { key: "Nordamerika", parentKey: "Länder", emoji: "🌎", sv: "Nordamerika", en: "North America", sr: "Северна Америка" },
      { key: "Sydamerika", parentKey: "Länder", emoji: "🌎", sv: "Sydamerika", en: "South America", sr: "Јужна Америка" },
      { key: "Oceanien", parentKey: "Länder", emoji: "🏝️", sv: "Oceanien", en: "Oceania", sr: "Океанија" },
    ],
  },
];

export const wordClassOptions: { key: WordClass; sv: string; en: string; sr: string }[] = [
  { key: "adjektiv", sv: "Adjektiv", en: "Adjective", sr: "Придев" },
  { key: "substantiv", sv: "Substantiv", en: "Noun", sr: "Именица" },
  { key: "verb", sv: "Verb", en: "Verb", sr: "Глагол" },
  { key: "tempus", sv: "Tempus", en: "Tense", sr: "Глаголско време" },
  { key: "särskrivning", sv: "Särskrivning", en: "Compound word", sr: "Сложеница" },
  { key: "open compound", sv: "Open compound", en: "Open compound", sr: "Отворена сложеница" },
  { key: "hyphenated compound", sv: "Hyphenated compound", en: "Hyphenated compound", sr: "Сложеница са цртицом" },
  { key: "closed compound", sv: "Closed compound", en: "Closed compound", sr: "Затворена сложеница" },
];

/** Filter type for word selection */
export type WordFilter = 
  | { type: "all" }
  | { type: "wordclass"; wordClass: WordClass }
  | { type: "category"; categoryKey: string }
  | { type: "multi"; selections: Array<{ type: "wordclass"; wordClass: WordClass } | { type: "category"; categoryKey: string }> };

/** Extract the thematic category name from category string (strip emoji prefix) */
export function extractCategoryName(category: string): string {
  const name = category.replace(/^[^\p{L}]*/u, "").trim();
  if (["Tempus","Tenses","Времена"].includes(name)) return "Tempus";
  // Stable keys are independent of the label shown in the chosen language.
  const normalized = (value: string) => value.replace(/\s+/g, "").toLowerCase();
  const options = [
    ...thematicCategories,
    ...parentCategories,
    ...parentCategories.flatMap(section => section.children),
    ...specialSectionCategories,
    ...specialSectionCategories.flatMap(section => section.children),
  ];
  const match = options.find(option =>
    [option.key, option.sv, option.en, option.sr].some(label => normalized(label) === normalized(name))
  );
  if (match) return match.key;
  if (["Skandinavien","Scandinavia","Скандинавија"].includes(name)) return "Skandinavien";
  return name;
}

export function getWordClass(category: string): WordClass {
  const name = extractCategoryName(category);
  return categoryToWordClass[name] || "substantiv";
}

export function getWordClassLabel(wordClass: WordClass, language: ContentLanguage): string {
  const info=wordClassDescriptions[wordClass];
  return info ? (isLegacyLanguage(language)?info[language].label:localize(language,info.en.label)) : (partOfSpeechLabel(wordClass,language)??wordClass);
}

export function getWordClassDescription(wordClass: WordClass, language: ContentLanguage): string {
  const info=wordClassDescriptions[wordClass];
  return info && isLegacyLanguage(language)?info[language].description:getWordClassLabel(wordClass,language);
}

// Category keys excluded from "Alla" filter (too easy for ages 6-12)
const excludedFromAll = new Set(
  specialSectionCategories.flatMap(s => [s.key, ...s.children.map(c => c.key)])
);

/** Check if a category string matches a filter */
export function matchesFilter(category: string, filter: WordFilter): boolean {
  if (filter.type === "all") {
    const name = extractCategoryName(category);
    return !excludedFromAll.has(name);
  }
  
  if (filter.type === "multi") {
    return filter.selections.some(sub => matchesFilter(category, sub));
  }
  
  const name = extractCategoryName(category);
  
  if (filter.type === "category") {
    // Direct match
    if (name === filter.categoryKey) return true;
    // Parent category match: check if name is a child of the selected parent
    const parent = parentCategories.find(p => p.key === filter.categoryKey)
      || specialSectionCategories.find(p => p.key === filter.categoryKey);
    if (parent) {
      return parent.children.some(c => c.key === name);
    }
    return false;
  }
  
  // Word class filter – special categories (Babblarna, Teckenspråk, etc.)
  // are only reachable when explicitly selected, never via word class
  if (excludedFromAll.has(name)) return false;
  const wordClass = categoryToWordClass[name] || "substantiv";
  return wordClass === filter.wordClass;
}

/** Get translated label for a filter */
export function getFilterLabel(filter: WordFilter, language: "sv" | "en" | "sr"): string {
  if (filter.type === "all") {
    return language === "sv" ? "Alla" : language === "en" ? "All" : "Све";
  }
  if (filter.type === "multi") {
    const count = filter.selections.length;
    if (count === 0) return language === "sv" ? "Alla" : language === "en" ? "All" : "Све";
    return language === "sv" ? `${count} valda` : language === "en" ? `${count} selected` : `${count} изабрано`;
  }
  if (filter.type === "wordclass") {
    return getWordClassLabel(filter.wordClass,language);
  }
  const cat = thematicCategories.find(c => c.key === filter.categoryKey);
  if (cat) return `${cat.emoji} ${cat[language]}`;
  // Check if it's a parent category key (e.g. "Länder")
  const parentCat = parentCategories.find(p => p.key === filter.categoryKey)
    || specialSectionCategories.find(p => p.key === filter.categoryKey);
  if (parentCat) return `${parentCat.emoji} ${parentCat[language]}`;
  // Search in parent category children and special sections
  const allParents = [...parentCategories, ...specialSectionCategories];
  for (const parent of allParents) {
    const sub = parent.children.find(c => c.key === filter.categoryKey);
    if (sub) return `${sub.emoji} ${sub[language]}`;
  }
  return filter.categoryKey;
}

/** Get detailed list of selected items in a multi filter */
export function getMultiFilterDetails(filter: WordFilter, language: "sv" | "en" | "sr"): string[] {
  if (filter.type !== "multi") return [];
  return filter.selections.map(sub => {
    if (sub.type === "wordclass") {
      return getWordClassLabel(sub.wordClass,language);
    }
    const cat = thematicCategories.find(c => c.key === sub.categoryKey);
    if (cat) return `${cat.emoji} ${cat[language]}`;
    const allParents = [...parentCategories, ...specialSectionCategories];
    for (const parent of allParents) {
      const s = parent.children.find(c => c.key === sub.categoryKey);
      if (s) return `${s.emoji} ${s[language]}`;
    }
    return sub.categoryKey;
  });
}

/** Get section title */
export function getClassCategoryTitle(language: "sv" | "en" | "sr"): string {
  if (language === "sv") return "Ordklass eller kategori";
  if (language === "en") return "Word class or category";
  return "Врста или категорија";
}


