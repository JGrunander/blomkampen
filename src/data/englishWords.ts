import { Difficulty, WordData } from "./swedishWords";

export const englishWords: WordData[] = [
  // Animals - Easy
  { word: "CAT", hint: "It meows and purrs", category: "🐾 Animals", difficulty: "easy" },
  { word: "DOG", hint: "Man's best friend", category: "🐾 Animals", difficulty: "easy" },
  { word: "HORSE", hint: "You can ride on it", category: "🐾 Animals", difficulty: "easy" },
  { word: "FISH", hint: "It swims in water", category: "🐾 Animals", difficulty: "easy" },
  { word: "DUCK", hint: "It says quack quack", category: "🐾 Animals", difficulty: "easy" },
  
  // Animals - Hard
  { word: "BEAR", hint: "Furry sleeper in winter", category: "🐾 Animals", difficulty: "hard" },
  { word: "RABBIT", hint: "Hops with long ears", category: "🐾 Animals", difficulty: "hard" },
  { word: "OWL", hint: "Night's silent hunter", category: "🐾 Animals", difficulty: "hard" },
  { word: "TIGER", hint: "Striped hunter from Asia", category: "🐾 Animals", difficulty: "hard" },
  { word: "MOOSE", hint: "Majestic antlered forest dweller", category: "🐾 Animals", difficulty: "hard" },
  
  // Colors - Easy
  { word: "RED", hint: "Color of Santa's clothes", category: "🎨 Colors", difficulty: "easy" },
  { word: "BLUE", hint: "Color of the sky", category: "🎨 Colors", difficulty: "easy" },
  { word: "YELLOW", hint: "Color of the sun", category: "🎨 Colors", difficulty: "easy" },
  { word: "WHITE", hint: "Color of snow", category: "🎨 Colors", difficulty: "easy" },
  
  // Colors - Hard
  { word: "GREEN", hint: "Nature's calm shade", category: "🎨 Colors", difficulty: "hard" },
  { word: "PINK", hint: "Blush from mixing", category: "🎨 Colors", difficulty: "hard" },
  { word: "PURPLE", hint: "Royal shade from fruit", category: "🎨 Colors", difficulty: "hard" },
  
  // Food - Easy
  { word: "APPLE", hint: "Round fruit growing on trees", category: "🍎 Food", difficulty: "easy" },
  { word: "BANANA", hint: "Yellow and curved fruit", category: "🍎 Food", difficulty: "easy" },
  { word: "PIZZA", hint: "Round with cheese and tomato", category: "🍎 Food", difficulty: "easy" },
  { word: "CAKE", hint: "Sweet treat for parties", category: "🍎 Food", difficulty: "easy" },
  { word: "BREAD", hint: "Baked from flour", category: "🍎 Food", difficulty: "easy" },
  
  // Food - Hard
  { word: "CARROT", hint: "Bunny's orange favorite", category: "🍎 Food", difficulty: "hard" },
  { word: "SOUP", hint: "Warm bowl meal", category: "🍎 Food", difficulty: "hard" },
  { word: "COOKIE", hint: "Small sweet baked treat", category: "🍎 Food", difficulty: "hard" },
  
  // Nature - Easy
  { word: "SUN", hint: "It shines in the sky", category: "🌿 Nature", difficulty: "easy" },
  { word: "MOON", hint: "You see it at night", category: "🌿 Nature", difficulty: "easy" },
  { word: "TREE", hint: "It has leaves and branches", category: "🌿 Nature", difficulty: "easy" },
  { word: "RAIN", hint: "Water falling from sky", category: "🌿 Nature", difficulty: "easy" },
  { word: "SNOW", hint: "White and cold in winter", category: "🌿 Nature", difficulty: "easy" },
  
  // Nature - Hard
  { word: "FLOWER", hint: "Fragrant garden beauty", category: "🌿 Nature", difficulty: "hard" },
  { word: "FOREST", hint: "Wilderness green home", category: "🌿 Nature", difficulty: "hard" },
  { word: "LAKE", hint: "Still water mirror", category: "🌿 Nature", difficulty: "hard" },
  
  // Things - Easy
  { word: "BALL", hint: "Round thing you can throw", category: "🎯 Things", difficulty: "easy" },
  { word: "BOOK", hint: "You can read it", category: "🎯 Things", difficulty: "easy" },
  { word: "CHAIR", hint: "You sit on it", category: "🎯 Things", difficulty: "easy" },
  { word: "BED", hint: "You sleep in it", category: "🎯 Things", difficulty: "easy" },
  
  // Things - Hard
  { word: "LAMP", hint: "Room's shining friend", category: "🎯 Things", difficulty: "hard" },
  { word: "DOLL", hint: "Small playful person", category: "🎯 Things", difficulty: "hard" },
  { word: "BICYCLE", hint: "Two-wheeled transporter", category: "🎯 Things", difficulty: "hard" },
  { word: "LEGO", hint: "Creative building blocks", category: "🎯 Things", difficulty: "hard" },
  
  // Body - Easy
  { word: "HAND", hint: "It has five fingers", category: "👋 Body", difficulty: "easy" },
  { word: "FOOT", hint: "You walk with it", category: "👋 Body", difficulty: "easy" },
  { word: "MOUTH", hint: "You eat with it", category: "👋 Body", difficulty: "easy" },
  
  // Body - Hard
  { word: "EAR", hint: "Sound's receiver", category: "👋 Body", difficulty: "hard" },
  { word: "EYE", hint: "Window to the world", category: "👋 Body", difficulty: "hard" },
  { word: "NOSE", hint: "Scent's guardian", category: "👋 Body", difficulty: "hard" },
];

export const getRandomEnglishWord = (difficulty?: Difficulty): WordData => {
  const filteredWords = difficulty 
    ? englishWords.filter(w => w.difficulty === difficulty)
    : englishWords;
  const randomIndex = Math.floor(Math.random() * filteredWords.length);
  return filteredWords[randomIndex];
};
