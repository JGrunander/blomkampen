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

// Category-specific vague hint templates
const categoryHintTemplates: Record<string, { sv: string[]; en: string[] }> = {
  "🐾 Djur": {
    sv: ["Det har ben", "Det lever och andas", "Ett djur du kanske sett", "Det kan röra sig", "Finns i naturen"],
    en: ["It has legs", "It lives and breathes", "An animal you might have seen", "It can move", "Found in nature"]
  },
  "🐾 Animals": {
    sv: ["Det har ben", "Det lever och andas", "Ett djur du kanske sett", "Det kan röra sig", "Finns i naturen"],
    en: ["It has legs", "It lives and breathes", "An animal you might have seen", "It can move", "Found in nature"]
  },
  "🎨 Färger": {
    sv: ["Du kan se den överallt", "Titta runt omkring dig", "En färg du känner till", "Finns i regnbågen"],
    en: ["You can see it everywhere", "Look around you", "A color you know", "Found in the rainbow"]
  },
  "🎨 Colors": {
    sv: ["Du kan se den överallt", "Titta runt omkring dig", "En färg du känner till", "Finns i regnbågen"],
    en: ["You can see it everywhere", "Look around you", "A color you know", "Found in the rainbow"]
  },
  "🍎 Mat": {
    sv: ["Du kan äta det", "Finns i köket", "Något gott kanske", "Du har smakat det"],
    en: ["You can eat it", "Found in the kitchen", "Maybe something tasty", "You've tasted it"]
  },
  "🍎 Food": {
    sv: ["Du kan äta det", "Finns i köket", "Något gott kanske", "Du har smakat det"],
    en: ["You can eat it", "Found in the kitchen", "Maybe something tasty", "You've tasted it"]
  },
  "🌿 Natur": {
    sv: ["Finns utomhus", "I naturen", "Du kan se det ute", "Naturen har det"],
    en: ["Found outside", "In nature", "You can see it outdoors", "Nature has it"]
  },
  "🌿 Nature": {
    sv: ["Finns utomhus", "I naturen", "Du kan se det ute", "Naturen har det"],
    en: ["Found outside", "In nature", "You can see it outdoors", "Nature has it"]
  },
  "🎯 Saker": {
    sv: ["Du kan använda det", "En sak du känner igen", "Finns hemma kanske", "Du har sett det"],
    en: ["You can use it", "A thing you recognize", "Maybe at home", "You've seen it"]
  },
  "🎯 Things": {
    sv: ["Du kan använda det", "En sak du känner igen", "Finns hemma kanske", "Du har sett det"],
    en: ["You can use it", "A thing you recognize", "Maybe at home", "You've seen it"]
  },
  "👋 Kroppen": {
    sv: ["En del av dig", "Du har det på dig", "Titta på dig själv", "Alla har det"],
    en: ["Part of you", "You have it on you", "Look at yourself", "Everyone has it"]
  },
  "👋 Body": {
    sv: ["En del av dig", "Du har det på dig", "Titta på dig själv", "Alla har det"],
    en: ["Part of you", "You have it on you", "Look at yourself", "Everyone has it"]
  },
  "🏠 Hemmet": {
    sv: ["Finns hemma", "I ditt hus", "Du ser det varje dag", "Hemma har du det"],
    en: ["Found at home", "In your house", "You see it every day", "You have it at home"]
  },
  "🏠 Home": {
    sv: ["Finns hemma", "I ditt hus", "Du ser det varje dag", "Hemma har du det"],
    en: ["Found at home", "In your house", "You see it every day", "You have it at home"]
  },
  "👨‍👩‍👧 Familj": {
    sv: ["Någon du känner", "En person nära dig", "I din familj kanske", "Någon viktig"],
    en: ["Someone you know", "A person close to you", "Maybe in your family", "Someone important"]
  },
  "👨‍👩‍👧 Family": {
    sv: ["Någon du känner", "En person nära dig", "I din familj kanske", "Någon viktig"],
    en: ["Someone you know", "A person close to you", "Maybe in your family", "Someone important"]
  },
  "🏫 Skolan": {
    sv: ["Finns i skolan", "Du använder det där", "I klassrummet", "Skolan har det"],
    en: ["Found at school", "You use it there", "In the classroom", "School has it"]
  },
  "🏫 School": {
    sv: ["Finns i skolan", "Du använder det där", "I klassrummet", "Skolan har det"],
    en: ["Found at school", "You use it there", "In the classroom", "School has it"]
  },
  "👕 Kläder": {
    sv: ["Du kan ha det på dig", "I garderoben", "Något du bär", "Klär dig i det"],
    en: ["You can wear it", "In the closet", "Something you wear", "You dress in it"]
  },
  "👕 Clothes": {
    sv: ["Du kan ha det på dig", "I garderoben", "Något du bär", "Klär dig i det"],
    en: ["You can wear it", "In the closet", "Something you wear", "You dress in it"]
  },
  "⚽ Sport": {
    sv: ["Du kan göra det", "En aktivitet", "Rör på kroppen", "Träning kanske"],
    en: ["You can do it", "An activity", "Move your body", "Maybe exercise"]
  },
  "⚽ Sports": {
    sv: ["Du kan göra det", "En aktivitet", "Rör på kroppen", "Träning kanske"],
    en: ["You can do it", "An activity", "Move your body", "Maybe exercise"]
  },
  "😊 Känslor": {
    sv: ["Något du känner", "Inuti dig", "En känsla", "Hur mår du?"],
    en: ["Something you feel", "Inside you", "A feeling", "How do you feel?"]
  },
  "😊 Feelings": {
    sv: ["Något du känner", "Inuti dig", "En känsla", "Hur mår du?"],
    en: ["Something you feel", "Inside you", "A feeling", "How do you feel?"]
  },
  "🌤️ Väder": {
    sv: ["Titta ut genom fönstret", "Hur är det ute?", "Vädret gör det", "Utomhus"],
    en: ["Look out the window", "How is it outside?", "The weather does it", "Outdoors"]
  },
  "🌤️ Weather": {
    sv: ["Titta ut genom fönstret", "Hur är det ute?", "Vädret gör det", "Utomhus"],
    en: ["Look out the window", "How is it outside?", "The weather does it", "Outdoors"]
  },
};

/**
 * Get a vague category based on the original category
 */
export const getVagueCategory = (
  category: string,
  language: "sv" | "en"
): string => {
  const vague = vagueCategories[category];
  if (vague) {
    return vague[language];
  }
  // Default fallback
  return language === "sv" ? "🔍 Gissa!" : "🔍 Guess!";
};

/**
 * Extract a partial clue from the original hint
 * Takes the first meaningful part or creates a word-length hint
 */
const extractPartialClue = (
  originalHint: string,
  word: string,
  language: "sv" | "en"
): string => {
  // Get word length hint
  const lengthHint = language === "sv" 
    ? `${word.length} bokstäver` 
    : `${word.length} letters`;
  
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
    const hash = word.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    letterPosition = possiblePositions[hash % possiblePositions.length];
  }
  
  const letterHint = language === "sv"
    ? `bokstav ${letterPosition + 1} är "${word[letterPosition]}"`
    : `letter ${letterPosition + 1} is "${word[letterPosition]}"`;
  
  // Combine for a helpful but vague hint
  return `${lengthHint}, ${letterHint}`;
};

/**
 * Get a vague hint based on the category and word
 * Provides more derivable clues than before
 */
export const getVagueHint = (
  originalHint: string,
  category: string,
  word: string,
  language: "sv" | "en"
): string => {
  // Get category-specific templates
  const templates = categoryHintTemplates[category];
  
  // Create word-based clue
  const wordClue = extractPartialClue(originalHint, word, language);
  
  if (templates) {
    // Use a hash to consistently pick the same template for the same word
    const hash = word.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const templateList = templates[language];
    const template = templateList[hash % templateList.length];
    
    // Combine category hint with word clue
    return `${template}. ${wordClue}`;
  }
  
  // Fallback
  return wordClue;
};

/**
 * Transform hint and category based on hint difficulty setting
 */
export const transformHintData = (
  hint: string,
  category: string,
  word: string,
  hintDifficulty: HintDifficulty,
  language: "sv" | "en"
): { hint: string; category: string } => {
  if (hintDifficulty === "easy") {
    // Easy mode: show original detailed hints and categories
    return { hint, category };
  }
  
  // Hard mode: show vague hints and categories
  return {
    hint: getVagueHint(hint, category, word, language),
    category: getVagueCategory(category, language),
  };
};
