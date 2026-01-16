export type Difficulty = "easy" | "hard";

export interface WordData {
  word: string;
  hint: string;
  category: string;
  difficulty: Difficulty;
}

export const swedishWords: WordData[] = [
  // Djur (Animals) - Enkla
  { word: "KATT", hint: "Den jamar och spinner", category: "🐾 Djur", difficulty: "easy" },
  { word: "HUND", hint: "Människans bästa vän", category: "🐾 Djur", difficulty: "easy" },
  { word: "HÄST", hint: "Man kan rida på den", category: "🐾 Djur", difficulty: "easy" },
  { word: "FISK", hint: "Den simmar i vattnet", category: "🐾 Djur", difficulty: "easy" },
  { word: "ANKA", hint: "Den säger kvack kvack", category: "🐾 Djur", difficulty: "easy" },
  
  // Djur (Animals) - Svåra
  { word: "BJÖRN", hint: "Lurvig sovare på vintern", category: "🐾 Djur", difficulty: "hard" },
  { word: "KANIN", hint: "Hoppar med långa öron", category: "🐾 Djur", difficulty: "hard" },
  { word: "UGGLA", hint: "Nattens tysta jägare", category: "🐾 Djur", difficulty: "hard" },
  { word: "TIGER", hint: "Randig jägare från Asien", category: "🐾 Djur", difficulty: "hard" },
  { word: "ÄLGEN", hint: "Majestätisk hornprydd skogsinvånare", category: "🐾 Djur", difficulty: "hard" },
  
  // Färger (Colors) - Enkla
  { word: "RÖD", hint: "Färgen på tomtens kläder", category: "🎨 Färger", difficulty: "easy" },
  { word: "BLÅ", hint: "Färgen på himlen", category: "🎨 Färger", difficulty: "easy" },
  { word: "GUL", hint: "Färgen på solen", category: "🎨 Färger", difficulty: "easy" },
  { word: "VIT", hint: "Färgen på snö", category: "🎨 Färger", difficulty: "easy" },
  
  // Färger (Colors) - Svåra
  { word: "GRÖN", hint: "Naturens lugna nyans", category: "🎨 Färger", difficulty: "hard" },
  { word: "ROSA", hint: "Rodnad av blandning", category: "🎨 Färger", difficulty: "hard" },
  { word: "LILA", hint: "Kunglig nyans från frukt", category: "🎨 Färger", difficulty: "hard" },
  
  // Mat (Food) - Enkla
  { word: "ÄPPLE", hint: "Rund frukt som växer på träd", category: "🍎 Mat", difficulty: "easy" },
  { word: "BANAN", hint: "Gul och böjd frukt", category: "🍎 Mat", difficulty: "easy" },
  { word: "GLASS", hint: "Kall och söt efterrätt", category: "🍎 Mat", difficulty: "easy" },
  { word: "PIZZA", hint: "Rund med ost och tomat", category: "🍎 Mat", difficulty: "easy" },
  { word: "KORV", hint: "Man äter den med bröd", category: "🍎 Mat", difficulty: "easy" },
  
  // Mat (Food) - Svåra
  { word: "MOROT", hint: "Gnagarens orange favorit", category: "🍎 Mat", difficulty: "hard" },
  { word: "SOPPA", hint: "Varm skålad måltid", category: "🍎 Mat", difficulty: "hard" },
  { word: "KAKA", hint: "Festens söta höjdpunkt", category: "🍎 Mat", difficulty: "hard" },
  
  // Natur (Nature) - Enkla
  { word: "SOL", hint: "Den lyser på himlen", category: "🌿 Natur", difficulty: "easy" },
  { word: "MÅNE", hint: "Den syns på natten", category: "🌿 Natur", difficulty: "easy" },
  { word: "TRÄD", hint: "Det har löv och grenar", category: "🌿 Natur", difficulty: "easy" },
  { word: "REGN", hint: "Vatten som faller från himlen", category: "🌿 Natur", difficulty: "easy" },
  { word: "SNÖ", hint: "Vitt och kallt på vintern", category: "🌿 Natur", difficulty: "easy" },
  
  // Natur (Nature) - Svåra
  { word: "BLOMMA", hint: "Doftande trädgårdsskönhet", category: "🌿 Natur", difficulty: "hard" },
  { word: "SKOG", hint: "Vildmarkens gröna hem", category: "🌿 Natur", difficulty: "hard" },
  { word: "SJÖN", hint: "Stilla vattenspegel", category: "🌿 Natur", difficulty: "hard" },
  
  // Saker (Things) - Enkla
  { word: "BOLL", hint: "Rund sak man kan kasta", category: "🎯 Saker", difficulty: "easy" },
  { word: "BOK", hint: "Den kan man läsa", category: "🎯 Saker", difficulty: "easy" },
  { word: "STOL", hint: "Man sitter på den", category: "🎯 Saker", difficulty: "easy" },
  { word: "SÄNG", hint: "Man sover i den", category: "🎯 Saker", difficulty: "easy" },
  
  // Saker (Things) - Svåra
  { word: "LAMPA", hint: "Rummets lysande vän", category: "🎯 Saker", difficulty: "hard" },
  { word: "DOCKA", hint: "Liten lekfull människa", category: "🎯 Saker", difficulty: "hard" },
  { word: "CYKEL", hint: "Tvåhjulig transportör", category: "🎯 Saker", difficulty: "hard" },
  { word: "LEGO", hint: "Kreativa byggstenar", category: "🎯 Saker", difficulty: "hard" },
  
  // Kroppen (Body) - Enkla
  { word: "HAND", hint: "Den har fem fingrar", category: "👋 Kroppen", difficulty: "easy" },
  { word: "FOT", hint: "Man går med den", category: "👋 Kroppen", difficulty: "easy" },
  { word: "MUN", hint: "Man äter med den", category: "👋 Kroppen", difficulty: "easy" },
  
  // Kroppen (Body) - Svåra
  { word: "ÖRA", hint: "Ljudets mottagare", category: "👋 Kroppen", difficulty: "hard" },
  { word: "ÖGA", hint: "Världens fönster", category: "👋 Kroppen", difficulty: "hard" },
  { word: "NÄSA", hint: "Dofternas väktare", category: "👋 Kroppen", difficulty: "hard" },
];

export const getRandomWord = (difficulty?: Difficulty): WordData => {
  const filteredWords = difficulty 
    ? swedishWords.filter(w => w.difficulty === difficulty)
    : swedishWords;
  const randomIndex = Math.floor(Math.random() * filteredWords.length);
  return filteredWords[randomIndex];
};
