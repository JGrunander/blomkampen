export interface WordData {
  word: string;
  hint: string;
  category: string;
}

export const swedishWords: WordData[] = [
  // Djur (Animals)
  { word: "KATT", hint: "Den jamar och spinner", category: "🐾 Djur" },
  { word: "HUND", hint: "Människans bästa vän", category: "🐾 Djur" },
  { word: "HÄST", hint: "Man kan rida på den", category: "🐾 Djur" },
  { word: "FISK", hint: "Den simmar i vattnet", category: "🐾 Djur" },
  { word: "BJÖRN", hint: "Stor och lurvig skogsdjur", category: "🐾 Djur" },
  { word: "KANIN", hint: "Den har långa öron", category: "🐾 Djur" },
  { word: "UGGLA", hint: "Den är vaken på natten", category: "🐾 Djur" },
  { word: "TIGER", hint: "Stor katt med ränder", category: "🐾 Djur" },
  { word: "ÄLGEN", hint: "Skogens kung med horn", category: "🐾 Djur" },
  { word: "ANKA", hint: "Den säger kvack kvack", category: "🐾 Djur" },
  
  // Färger (Colors)
  { word: "RÖD", hint: "Färgen på tomtens kläder", category: "🎨 Färger" },
  { word: "BLÅ", hint: "Färgen på himlen", category: "🎨 Färger" },
  { word: "GUL", hint: "Färgen på solen", category: "🎨 Färger" },
  { word: "GRÖN", hint: "Färgen på gräset", category: "🎨 Färger" },
  { word: "VIT", hint: "Färgen på snö", category: "🎨 Färger" },
  { word: "ROSA", hint: "Blandning av rött och vitt", category: "🎨 Färger" },
  { word: "LILA", hint: "Färgen på en vindruva", category: "🎨 Färger" },
  
  // Mat (Food)
  { word: "ÄPPLE", hint: "Rund frukt som växer på träd", category: "🍎 Mat" },
  { word: "BANAN", hint: "Gul och böjd frukt", category: "🍎 Mat" },
  { word: "GLASS", hint: "Kall och söt efterrätt", category: "🍎 Mat" },
  { word: "PIZZA", hint: "Rund med ost och tomat", category: "🍎 Mat" },
  { word: "KORV", hint: "Man äter den med bröd", category: "🍎 Mat" },
  { word: "MOROT", hint: "Orange grönsak kaniner älskar", category: "🍎 Mat" },
  { word: "SOPPA", hint: "Varm rätt man äter med sked", category: "🍎 Mat" },
  { word: "KAKA", hint: "Söt efterrätt på födelsedagar", category: "🍎 Mat" },
  
  // Natur (Nature)
  { word: "SOL", hint: "Den lyser på himlen", category: "🌿 Natur" },
  { word: "MÅNE", hint: "Den syns på natten", category: "🌿 Natur" },
  { word: "TRÄD", hint: "Det har löv och grenar", category: "🌿 Natur" },
  { word: "BLOMMA", hint: "Den doftar gott i trädgården", category: "🌿 Natur" },
  { word: "REGN", hint: "Vatten som faller från himlen", category: "🌿 Natur" },
  { word: "SNÖ", hint: "Vitt och kallt på vintern", category: "🌿 Natur" },
  { word: "SKOG", hint: "Där bor björnar och älgar", category: "🌿 Natur" },
  { word: "SJÖN", hint: "Stort vatten man kan bada i", category: "🌿 Natur" },
  
  // Saker (Things)
  { word: "BOLL", hint: "Rund sak man kan kasta", category: "🎯 Saker" },
  { word: "BOK", hint: "Den kan man läsa", category: "🎯 Saker" },
  { word: "LAMPA", hint: "Den ger ljus i rummet", category: "🎯 Saker" },
  { word: "STOL", hint: "Man sitter på den", category: "🎯 Saker" },
  { word: "SÄNG", hint: "Man sover i den", category: "🎯 Saker" },
  { word: "DOCKA", hint: "Leksak som ser ut som en bebis", category: "🎯 Saker" },
  { word: "CYKEL", hint: "Den har två hjul", category: "🎯 Saker" },
  { word: "LEGO", hint: "Klossar man bygger med", category: "🎯 Saker" },
  
  // Kroppen (Body)
  { word: "HAND", hint: "Den har fem fingrar", category: "👋 Kroppen" },
  { word: "FOT", hint: "Man går med den", category: "👋 Kroppen" },
  { word: "ÖRA", hint: "Man hör med den", category: "👋 Kroppen" },
  { word: "ÖGA", hint: "Man ser med det", category: "👋 Kroppen" },
  { word: "NÄSA", hint: "Man luktar med den", category: "👋 Kroppen" },
  { word: "MUN", hint: "Man äter med den", category: "👋 Kroppen" },
];

export const getRandomWord = (): WordData => {
  const randomIndex = Math.floor(Math.random() * swedishWords.length);
  return swedishWords[randomIndex];
};
