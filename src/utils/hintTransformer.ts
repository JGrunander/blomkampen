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
  "📚 Skolan": { sv: "📚 I skolan", en: "📚 At school" },
  "📚 School": { sv: "📚 I skolan", en: "📚 At school" },
  "👕 Kläder": { sv: "👔 Något du bär", en: "👔 Something you wear" },
  "👕 Clothes": { sv: "👔 Något du bär", en: "👔 Something you wear" },
  "⚽ Sport": { sv: "🎮 En aktivitet", en: "🎮 An activity" },
  "⚽ Sports": { sv: "🎮 En aktivitet", en: "🎮 An activity" },
  "😊 Känslor": { sv: "💭 Något du känner", en: "💭 Something you feel" },
  "😊 Emotions": { sv: "💭 Något du känner", en: "💭 Something you feel" },
  "🌤️ Väder": { sv: "🌍 I naturen", en: "🌍 In nature" },
  "🌤️ Weather": { sv: "🌍 I naturen", en: "🌍 In nature" },
};

// Hard hint templates (Swedish)
const hardHintsSv = [
  "Tänk efter...",
  "Kan du lista ut det?",
  "Något att fundera på",
  "Vad kan det vara?",
  "Ett mysterium",
];

// Hard hint templates (English)
const hardHintsEn = [
  "Think about it...",
  "Can you figure it out?",
  "Something to ponder",
  "What could it be?",
  "A mystery",
];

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
 * Get a vague hint based on the original hint
 * For hard hints, we give a much less helpful clue
 */
export const getVagueHint = (
  originalHint: string,
  language: "sv" | "en"
): string => {
  // Extract just the first word or give a generic hint
  const templates = language === "sv" ? hardHintsSv : hardHintsEn;
  
  // Use a hash of the original hint to consistently pick the same template
  const hash = originalHint.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const template = templates[hash % templates.length];
  
  // Give a very minimal clue - just the word length hint
  const wordLengthHint = language === "sv" 
    ? `${template}` 
    : `${template}`;
  
  return wordLengthHint;
};

/**
 * Transform hint and category based on hint difficulty setting
 */
export const transformHintData = (
  hint: string,
  category: string,
  hintDifficulty: HintDifficulty,
  language: "sv" | "en"
): { hint: string; category: string } => {
  if (hintDifficulty === "easy") {
    // Easy mode: show original detailed hints and categories
    return { hint, category };
  }
  
  // Hard mode: show vague hints and categories
  return {
    hint: getVagueHint(hint, language),
    category: getVagueCategory(category, language),
  };
};
