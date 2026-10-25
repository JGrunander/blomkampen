import {gameText} from '@/content/gameLocale';
// Utility for transforming hints and categories based on hint difficulty

export type HintDifficulty = "easy" | "hard";

// Mapping from specific categories to vague categories
const vagueCategories: Record<string, { sv: string; en: string }> = {
  "🐾 Djur": { sv: "🔍 Något levande", en: "🔍 Something living" },
  "🐾 Animals": { sv: "🔍 Något levande", en: "🔍 Something living" },
  "🎨 Färger": { sv: "🎯 Ett ord", en: "🎯 A word" },
  "🎨 Colors": { sv: "🎯 Ett ord", en: "🎯 A word" },
  "🍎 Mat": { sv: "🔍 Något ätbart", en: "🔍 Something edible" },
  "🍎 Food": { sv: "🔍 Något ätbart", en: "🔍 Something edible" },
  "🌿 Natur": { sv: "🌍 I naturen", en: "🌍 In nature" },
  "🌿 Nature": { sv: "🌍 I naturen", en: "🌍 In nature" },
  "🎯 Saker": { sv: "📦 En sak", en: "📦 A thing" },
  "🎯 Things": { sv: "📦 En sak", en: "📦 A thing" },
  "👋 Kroppen": { sv: "🔍 Något på dig", en: "🔍 Something on you" },
  "👋 Body": { sv: "🔍 Något på dig", en: "🔍 Something on you" },
  "🏠 Hemmet": { sv: "🏠 Hemma", en: "🏠 At home" },
  "🏠 Home": { sv: "🏠 Hemma", en: "🏠 At home" },
  "👨‍👩‍👧 Familj": { sv: "👥 En person", en: "👥 A person" },
  "👨‍👩‍👧 Family": { sv: "👥 En person", en: "👥 A person" },
  "🏫 Skolan": { sv: "📚 I skolan", en: "📚 At school" },
  "🏫 School": { sv: "📚 I skolan", en: "📚 At school" },
  "👕 Kläder": { sv: "👔 Något du bär", en: "👔 Something you wear" },
  "👕 Clothes": { sv: "👔 Något du bär", en: "👔 Something you wear" },
  "⚽ Sport": { sv: "🎮 En aktivitet", en: "🎮 An activity" },
  "⚽ Sports": { sv: "🎮 En aktivitet", en: "🎮 An activity" },
  "😊 Känslor": { sv: "💭 Något du känner", en: "💭 Something you feel" },
  "😊 Feelings": { sv: "💭 Något du känner", en: "💭 Something you feel" },
  "🌤️ Väder": { sv: "🌍 I naturen", en: "🌍 In nature" },
  "🌤️ Weather": { sv: "🌍 I naturen", en: "🌍 In nature" },
};

// Category-specific vague hint templates - finurliga och varierade
const categoryHintTemplates: Record<string, { sv: string[]; en: string[] }> = {
  "🐾 Djur": {
    sv: [
      "Har fötter men inga skor",
      "Kan inte prata men gör ljud",
      "Bor inte i hus som vi",
      "Har ögon men läser aldrig böcker",
      "Äter men använder inte gaffel",
      "Har hjärta men skickar inga kärleksbrev",
      "Vaknar på morgonen utan väckarklocka"
    ],
    en: [
      "Has feet but no shoes",
      "Can't talk but makes sounds",
      "Doesn't live in houses like us",
      "Has eyes but never reads books",
      "Eats but doesn't use a fork",
      "Has a heart but sends no love letters",
      "Wakes up without an alarm clock"
    ]
  },
  "🐾 Animals": {
    sv: [
      "Har fötter men inga skor",
      "Kan inte prata men gör ljud",
      "Bor inte i hus som vi",
      "Har ögon men läser aldrig böcker",
      "Äter men använder inte gaffel"
    ],
    en: [
      "Has feet but no shoes",
      "Can't talk but makes sounds",
      "Doesn't live in houses like us",
      "Has eyes but never reads books",
      "Eats but doesn't use a fork"
    ]
  },
  "🎨 Färger": {
    sv: [
      "Syns överallt men går inte att fånga",
      "Finns i regnbågen men väger ingenting",
      "Kan målas men syns inte i mörker",
      "Blandas med andra av sitt slag",
      "Har ett namn men inget ansikte",
      "Finns på blommor, bilar och ballonger"
    ],
    en: [
      "Seen everywhere but can't be caught",
      "Found in rainbows but weighs nothing",
      "Can be painted but invisible in darkness",
      "Mixes with others of its kind",
      "Has a name but no face",
      "Found on flowers, cars and balloons"
    ]
  },
  "🎨 Colors": {
    sv: [
      "Syns överallt men går inte att fånga",
      "Finns i regnbågen men väger ingenting",
      "Kan målas men syns inte i mörker"
    ],
    en: [
      "Seen everywhere but can't be caught",
      "Found in rainbows but weighs nothing",
      "Can be painted but invisible in darkness"
    ]
  },
  "🍎 Mat": {
    sv: [
      "Försvinner när man tycker om det",
      "Bra för magen men inte för fickan",
      "Finns i kylskåp och drömmar",
      "Luktar gott men kan inte sjunga",
      "Serveras på tallrik men gillar inte att vänta",
      "Kan vara varmt eller kallt men aldrig argt",
      "Gör dig glad i magen"
    ],
    en: [
      "Disappears when you like it",
      "Good for the belly but not for pockets",
      "Found in fridges and dreams",
      "Smells nice but can't sing",
      "Served on plates but hates to wait",
      "Can be hot or cold but never angry",
      "Makes your tummy happy"
    ]
  },
  "🍎 Food": {
    sv: [
      "Försvinner när man tycker om det",
      "Bra för magen men inte för fickan",
      "Finns i kylskåp och drömmar"
    ],
    en: [
      "Disappears when you like it",
      "Good for the belly but not for pockets",
      "Found in fridges and dreams"
    ]
  },
  "🌿 Natur": {
    sv: [
      "Finns ute men kommer aldrig in själv",
      "Växer utan att gå på gym",
      "Har varit här längre än alla hus",
      "Mår bäst i regn och sol",
      "Kan inte prata men viskar i vinden",
      "Har inga fötter men sprider sig ändå"
    ],
    en: [
      "Found outside but never comes in alone",
      "Grows without going to the gym",
      "Has been here longer than any house",
      "Loves both rain and sunshine",
      "Can't talk but whispers in the wind",
      "Has no feet but spreads anyway"
    ]
  },
  "🌿 Nature": {
    sv: [
      "Finns ute men kommer aldrig in själv",
      "Växer utan att gå på gym",
      "Har varit här längre än alla hus"
    ],
    en: [
      "Found outside but never comes in alone",
      "Grows without going to the gym",
      "Has been here longer than any house"
    ]
  },
  "🎯 Saker": {
    sv: [
      "Kan inte gå men blir flyttad",
      "Har ett jobb men får ingen lön",
      "Stannar där du lägger den",
      "Nyttig men klagar aldrig",
      "Finns i nästan alla hem",
      "Hjälper dig men säger aldrig tack"
    ],
    en: [
      "Can't walk but gets moved",
      "Has a job but earns no salary",
      "Stays where you put it",
      "Useful but never complains",
      "Found in almost every home",
      "Helps you but never says thanks"
    ]
  },
  "🎯 Things": {
    sv: [
      "Kan inte gå men blir flyttad",
      "Har ett jobb men får ingen lön",
      "Stannar där du lägger den"
    ],
    en: [
      "Can't walk but gets moved",
      "Has a job but earns no salary",
      "Stays where you put it"
    ]
  },
  "👋 Kroppen": {
    sv: [
      "Du har det med dig överallt",
      "Följer med dig även när du sover",
      "Samma som alla andra har",
      "Kan inte tappas bort",
      "Du föddes med det",
      "Spegeln visar dig det"
    ],
    en: [
      "You carry it everywhere",
      "Follows you even when you sleep",
      "Same as what everyone else has",
      "Can't be lost",
      "You were born with it",
      "The mirror shows you this"
    ]
  },
  "👋 Body": {
    sv: [
      "Du har det med dig överallt",
      "Följer med dig även när du sover",
      "Samma som alla andra har"
    ],
    en: [
      "You carry it everywhere",
      "Follows you even when you sleep",
      "Same as what everyone else has"
    ]
  },
  "🏠 Hemmet": {
    sv: [
      "Finns där du bor men betalar ingen hyra",
      "Ser dig varje dag men hälsar aldrig",
      "Stannar hemma när du går ut",
      "Har sin plats men flyttar sig inte",
      "Du går förbi det utan att tänka",
      "Hemma vore konstigt utan det"
    ],
    en: [
      "Lives where you live but pays no rent",
      "Sees you daily but never says hi",
      "Stays home when you go out",
      "Has its place but doesn't move",
      "You pass it without thinking",
      "Home would be weird without it"
    ]
  },
  "🏠 Home": {
    sv: [
      "Finns där du bor men betalar ingen hyra",
      "Ser dig varje dag men hälsar aldrig",
      "Stannar hemma när du går ut"
    ],
    en: [
      "Lives where you live but pays no rent",
      "Sees you daily but never says hi",
      "Stays home when you go out"
    ]
  },
  "👨‍👩‍👧 Familj": {
    sv: [
      "Någon med samma släktträd",
      "Delar middag men kanske inte åsikter",
      "Har känt dig hela livet",
      "Finns på familjefotot",
      "Kommer på din födelsedag",
      "Har samma eftersnamn kanske"
    ],
    en: [
      "Someone in your family tree",
      "Shares dinner but maybe not opinions",
      "Has known you all your life",
      "Appears in family photos",
      "Comes to your birthday",
      "Maybe has the same last name"
    ]
  },
  "👨‍👩‍👧 Family": {
    sv: [
      "Någon med samma släktträd",
      "Delar middag men kanske inte åsikter",
      "Har känt dig hela livet"
    ],
    en: [
      "Someone in your family tree",
      "Shares dinner but maybe not opinions",
      "Has known you all your life"
    ]
  },
  "🏫 Skolan": {
    sv: [
      "Finns där man lär sig saker",
      "Stannar kvar när eleverna går hem",
      "Läraren känner till det",
      "Hör hemma i klassrummet",
      "Har sett många läxor",
      "Väntar på dig efter rasten"
    ],
    en: [
      "Found where you learn things",
      "Stays when the students go home",
      "The teacher knows about it",
      "Belongs in the classroom",
      "Has seen many homework assignments",
      "Waits for you after recess"
    ]
  },
  "🏫 School": {
    sv: [
      "Finns där man lär sig saker",
      "Stannar kvar när eleverna går hem",
      "Läraren känner till det"
    ],
    en: [
      "Found where you learn things",
      "Stays when the students go home",
      "The teacher knows about it"
    ]
  },
  "👕 Kläder": {
    sv: [
      "Hänger i garderoben och väntar",
      "Följer med dig ut men stannar inte ute",
      "Har din storlek men ingen egen kropp",
      "Blir tvättat men blir aldrig rent för alltid",
      "Du väljer det på morgonen",
      "Skyddar dig men är inte en vägg"
    ],
    en: [
      "Hangs in the closet waiting",
      "Comes with you outside but doesn't stay there",
      "Has your size but no body of its own",
      "Gets washed but never stays clean forever",
      "You choose it in the morning",
      "Protects you but isn't a wall"
    ]
  },
  "👕 Clothes": {
    sv: [
      "Hänger i garderoben och väntar",
      "Följer med dig ut men stannar inte ute",
      "Har din storlek men ingen egen kropp"
    ],
    en: [
      "Hangs in the closet waiting",
      "Comes with you outside but doesn't stay there",
      "Has your size but no body of its own"
    ]
  },
  "⚽ Sport": {
    sv: [
      "Gör dig svettig men glad",
      "Har regler men ingen regelbok i handen",
      "Kräver kroppen men ger energi",
      "Kan spelas men är inget spel i TV:n",
      "Bättre med vänner än ensam",
      "Vinner ibland, förlorar ibland"
    ],
    en: [
      "Makes you sweaty but happy",
      "Has rules but no rulebook in hand",
      "Needs your body but gives energy",
      "Can be played but isn't a video game",
      "Better with friends than alone",
      "Sometimes you win, sometimes you lose"
    ]
  },
  "⚽ Sports": {
    sv: [
      "Gör dig svettig men glad",
      "Har regler men ingen regelbok i handen",
      "Kräver kroppen men ger energi"
    ],
    en: [
      "Makes you sweaty but happy",
      "Has rules but no rulebook in hand",
      "Needs your body but gives energy"
    ]
  },
  "😊 Känslor": {
    sv: [
      "Finns inuti men syns ibland utanpå",
      "Kommer och går som vädret",
      "Kan inte röras men känns ändå",
      "Har inget ljud men hörs ibland",
      "Alla har det men ingen ser det",
      "Kan delas utan att bli mindre"
    ],
    en: [
      "Inside you but sometimes shows outside",
      "Comes and goes like the weather",
      "Can't be touched but still felt",
      "Has no sound but is sometimes heard",
      "Everyone has it but no one sees it",
      "Can be shared without getting smaller"
    ]
  },
  "😊 Feelings": {
    sv: [
      "Finns inuti men syns ibland utanpå",
      "Kommer och går som vädret",
      "Kan inte röras men känns ändå"
    ],
    en: [
      "Inside you but sometimes shows outside",
      "Comes and goes like the weather",
      "Can't be touched but still felt"
    ]
  },
  "🌤️ Väder": {
    sv: [
      "Bestämmer vad du ska ha på dig",
      "Kan inte beställas men kan förutspås",
      "Samma för alla utomhus just nu",
      "Tidningen skriver om det varje dag",
      "Fråga fönstret så får du veta",
      "Molnen vet mer om detta än du"
    ],
    en: [
      "Decides what you should wear",
      "Can't be ordered but can be predicted",
      "Same for everyone outside right now",
      "The newspaper writes about it daily",
      "Ask the window and you'll know",
      "The clouds know more about this than you"
    ]
  },
  "🌤️ Weather": {
    sv: [
      "Bestämmer vad du ska ha på dig",
      "Kan inte beställas men kan förutspås",
      "Samma för alla utomhus just nu"
    ],
    en: [
      "Decides what you should wear",
      "Can't be ordered but can be predicted",
      "Same for everyone outside right now"
    ]
  },
};

/**
 * Get a vague category based on the original category
 */
export const getVagueCategory = (
  category: string,
  language: "sv" | "en" | "sr"
): string => {
  const vague = vagueCategories[category];
  if (vague) {
    if (language === 'sr') return '🔍 Погоди!';
    return vague[language];
  }
  // Default fallback
  if (language === "sv") return "🔍 Gissa!";
  if (language === "en") return "🔍 Guess!";
  return "🔍 Погоди!";
};

/**
 * Extract a partial clue from the original hint
 * Takes the first meaningful part or creates a word-length hint
 */
const extractPartialClue = (
  word: string,
  language: "sv" | "en" | "sr"
): string | null => {
  // 25% chance to show a letter hint
  const hash = word.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const showLetterHint = (hash % 4) === 0; // 25% of words will show letter hint
  
  if (!showLetterHint) {
    return null;
  }
  
  // Pick a letter from position 3, 4, or 5 (never the first letter)
  // For short words, pick a letter from the middle/end
  const wordLength = word.length;
  let letterPosition: number;
  
  if (wordLength <= 3) {
    // For very short words (3 letters or less), use the last letter
    letterPosition = wordLength - 1;
  } else if (wordLength === 4) {
    // For 4-letter words, use position 2 or 3 (index 1 or 2)
    letterPosition = 2; // 3rd letter
  } else {
    // For longer words, pick from position 3, 4, or 5 (index 2, 3, or 4)
    const possiblePositions = [2, 3, 4].filter(pos => pos < wordLength);
    letterPosition = possiblePositions[hash % possiblePositions.length];
  }
  
  let letterHint: string;
  if (language === "sv") {
    letterHint = `Bokstav ${letterPosition + 1} är "${word[letterPosition].toUpperCase()}"`;
  } else if (language === "en") {
    letterHint = `Letter ${letterPosition + 1} is "${word[letterPosition].toUpperCase()}"`;
  } else {
    letterHint = `Слово ${letterPosition + 1} је "${word[letterPosition].toUpperCase()}"`;
  }
  
  return letterHint;
};

/**
 * Get a vague hint based on the category and word
 * Provides more derivable clues than before
 */
export const getVagueHint = (
  originalHint: string,
  category: string,
  word: string,
  language: "sv" | "en" | "sr"
): string => {
  // Get category-specific templates
  const templates = categoryHintTemplates[category];
  
  // Get optional letter clue (25% chance)
  const letterClue = extractPartialClue(word, language);
  
  // Serbian uses English templates as fallback
  if (language === 'sr') return letterClue ?? 'Погоди реч!';
  const templateLang = language;
  
  if (templates) {
    // Use a hash to consistently pick the same template for the same word
    const hash = word.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const templateList = templates[templateLang];
    const template = templateList[hash % templateList.length];
    
    // Combine category hint with letter clue if available
    return letterClue ? `${template}. ${letterClue}` : template;
  }
  
  // Fallback
  if (letterClue) return letterClue;
  if (language === "sv") return "Gissa ordet!";
  if (language === "en") return "Guess the word!";
  return "Погоди реч!";
};

/**
 * Transform hint and category based on hint difficulty setting
 */
/**
 * Transform hint and category based on hint difficulty setting
 * Now accepts optional vagueHint parameter for Swedish words
 */
export const transformHintData = (
  hint: string,
  category: string,
  word: string,
  hintDifficulty: HintDifficulty,
  language: import("@/content/validation").ContentLanguage,
  vagueHint?: string
): { hint: string; category: string } => {
  if(language!=='sv'&&language!=='en'&&language!=='sr')return {hint:hintDifficulty==='hard'?(vagueHint??hint):hint,category:hintDifficulty==='hard'?gameText(language,'Gissa!','Guess!','Погоди!'):category};
  if (hintDifficulty === "easy") {
    // Easy mode: show original detailed hints and categories
    return { hint, category };
  }
  
  // Hard mode: use the provided vagueHint if available (for Swedish)
  // Otherwise generate a vague hint (for English/Serbian)
  return {
    hint: vagueHint || getVagueHint(hint, category, word, language),
    category: getVagueCategory(category, language),
  };
};

