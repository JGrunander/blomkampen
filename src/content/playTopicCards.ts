import type { WordClassCard } from "./wordClassCards";

/**
 * Explanations of the other activities (owner request 29 December 2026: "text till fler som saknar"), in the same card
 * as the word classes. Written by Claude, reviewed by ChatGPT (O02). The examples are read as the second text says.
 */
export type PlayTopic = "rhyme" | "syllables" | "compounds" | "removePart" | "onset" | "oddOnset" | "ending" | "phonemes" | "commonExpressions" | "signAlphabet" | "commonSigns" | "ordinals";
export type TopicCard = WordClassCard & { title: string };

export const playTopicCards: Record<"sv" | "en", Record<PlayTopic, TopicCard>> = {
  sv: {
    rhyme: {
      title: "Hitta rim",
      text: "Två ord rimmar när de låter lika på slutet.",
      examples: [["katt – hatt", "katt, hatt"], ["sol – stol", "sol, stol"]],
      tip: "Säg orden högt. Början låter olika, men slutet låter lika.",
    },
    syllables: {
      title: "Klappa stavelser",
      text: "En stavelse är en del av ett ord som du kan höra när du säger det. Klappa en gång för varje stavelse.",
      examples: [["sol (1)", "sol"], ["ba-nan (2)", "ba, nan"], ["e-le-fant (3)", "e, le, fant"]],
      tip: "Säg ba-nan. Klappa på ba och klappa på nan. Då får du två klappar.",
    },
    compounds: {
      title: "Sätt ihop ord",
      text: "Två ord kan bli ett nytt ord när du sätter ihop dem.",
      examples: [["sol + ros = solros", "sol och ros blir solros"], ["fot + boll = fotboll", "fot och boll blir fotboll"]],
      tip: "Säg det första ordet, sedan det andra. Säg dem sedan utan paus.",
    },
    removePart: {
      title: "Ta bort en del",
      text: "Här har orden två delar. Ta bort den ena delen och säg ordet som blir kvar.",
      examples: [["fotboll utan fot = boll", "fotboll utan fot blir boll"], ["solros utan sol = ros", "solros utan sol blir ros"]],
      tip: "Säg fotboll. Ta bort fot. Vilket ord hör du då?",
    },
    onset: {
      title: "Första ljudet",
      text: "Det första ljudet är det du hör allra först i ett ord.",
      examples: [["bil – boll", "bil, boll"], ["sol – cykel", "sol, cykel"]],
      tip: "Lyssna på ljudet, inte på bokstaven. Sol och cykel börjar med samma ljud.",
    },
    oddOnset: {
      title: "Vilket ord börjar annorlunda?",
      text: "Två av orden börjar med samma ljud. Ett ord börjar med ett annat ljud.",
      examples: [["bil, boll, katt: katt börjar annorlunda", "bil, boll, katt. katt börjar annorlunda"]],
      tip: "Säg början av varje ord långsamt och jämför.",
    },
    ending: {
      title: "Sista ljudet",
      text: "Det sista ljudet är det du hör allra sist i ett ord.",
      examples: [["boll – sal", "boll, sal"], ["katt – fot", "katt, fot"]],
      tip: "Säg ordet långsamt och lyssna på slutet.",
    },
    phonemes: {
      title: "Ljuda ihop",
      text: "Ord består av ljud. När du sätter ihop ljuden hör du ett ord.",
      examples: [["m – a – t = mat", "mat"], ["s – i – l = sil", "sil"]],
      tip: "Säg ljuden, inte bokstävernas namn. Låt ljuden komma närmare varandra tills du hör ordet.",
    },
    commonExpressions: {
      title: "Vanliga uttryck",
      text: "Vanliga uttryck är ord eller fraser som vi ofta använder när vi pratar med varandra.",
      examples: [["Hej!"], ["God natt!"], ["Tack så mycket!"]],
      tip: "Lär dig hela uttrycket och tänk på när du kan använda det.",
    },
    signAlphabet: {
      title: "Teckenspråk: alfabetet",
      text: "I det svenska handalfabetet har varje bokstav en handform. Du kan till exempel stava ditt namn med handen.",
      examples: [],
      tip: "Bilderna visar din egen högra hand. Titta på handformen och gör likadant.",
    },
    commonSigns: {
      title: "Teckenspråk: vanliga tecken",
      text: "I svenskt teckenspråk visar tecken vad du vill berätta. Du använder händerna, ansiktet och ibland kroppen.",
      examples: [],
      tip: "Titta på bilderna i ordning. Pilar vid handen visar åt vilket håll handen rör sig.",
    },
    ordinals: {
      title: "Ordningstal",
      text: "Ett ordningstal berättar vilken plats något har.",
      examples: [["första"], ["andra"], ["tredje"]],
      tip: "Tänk på en kö. Vem står först? Vem är den andra?",
    },
  },
  en: {
    rhyme: {
      title: "Find rhymes",
      text: "Words rhyme when they sound the same at the end.",
      examples: [["cat – hat", "cat, hat"], ["blue – shoe", "blue, shoe"], ["cake – snake", "cake, snake"]],
      tip: "Say the words aloud. Listen to the matching sound at the end.",
    },
    syllables: {
      title: "Clap the syllables",
      text: "A syllable is a beat you hear in a word. Clap once for each beat.",
      examples: [["dog (1)", "dog"], ["rab-bit (2)", "rab, bit"], ["el-e-phant (3)", "el, e, phant"]],
      tip: "Say rabbit slowly. Clap on rab and clap on bit. That makes two claps.",
    },
    compounds: {
      title: "Join words",
      text: "You can join two words to make a new word.",
      examples: [["cup + cake = cupcake", "cup and cake make cupcake"], ["snow + man = snowman", "snow and man make snowman"]],
      tip: "Say cup, then cake. Now say them together: cupcake.",
    },
    removePart: {
      title: "Take away a part",
      text: "These words have two parts. Take one away and say the word that is left.",
      examples: [["football without foot = ball", "football without foot is ball"], ["snowman without snow = man", "snowman without snow is man"]],
      tip: "Say snowman. Take away snow. What word is left?",
    },
    onset: {
      title: "First sound",
      text: "The first sound is the sound you hear at the very start of a word.",
      examples: [["dog – duck", "dog, duck"], ["sun – city", "sun, city"]],
      tip: "Listen to the sound, not the letter. Sun and city start with the same sound.",
    },
    oddOnset: {
      title: "Which word starts differently?",
      text: "Two words start with the same sound. One word starts with a different sound.",
      examples: [["fish, fan, dog: dog starts differently", "fish, fan, dog. dog starts differently"], ["cat, cap, sun: sun starts differently", "cat, cap, sun. sun starts differently"]],
      tip: "Say each word slowly. Listen to its first sound.",
    },
    ending: {
      title: "Last sound",
      text: "The last sound is the sound you hear at the very end of a word.",
      examples: [["cat – boat", "cat, boat"], ["fish – dish", "fish, dish"], ["dog – bag", "dog, bag"]],
      tip: "Say each word slowly. Listen for the very last sound.",
    },
    phonemes: {
      title: "Blend the sounds",
      text: "Words are made of sounds. Put the sounds together to hear a word.",
      examples: [["m – a – p = map", "map"], ["s – i – t = sit", "sit"]],
      tip: "Say the sounds, not the letter names. Bring them closer together until you hear the word.",
    },
    commonExpressions: {
      title: "Common expressions",
      text: "Common expressions are words or phrases we often use when talking to each other.",
      examples: [["Hello!"], ["Good night!"], ["Thank you!"]],
      tip: "Learn the whole expression. Think about when you could use it.",
    },
    signAlphabet: {
      title: "Sign language: the alphabet",
      text: "In the Swedish fingerspelling alphabet, each letter has its own handshape. You can spell your name with your hand.",
      examples: [],
      tip: "The pictures show your own right hand. Look at the handshape and copy it.",
    },
    commonSigns: {
      title: "Sign language: common signs",
      text: "Here you practise Swedish Sign Language. You use your hands, face and sometimes your body to communicate.",
      examples: [],
      tip: "Look at the pictures in order. Arrows next to the hand show which way it moves.",
    },
    ordinals: {
      title: "Ordinal numbers",
      text: "An ordinal number tells you where something comes in a line or a list.",
      examples: [["first"], ["second"], ["third"]],
      tip: "Think of a queue. Who is first? Who is second?",
    },
  },
};
export const playTopics = Object.keys(playTopicCards.sv) as PlayTopic[];
export const isPlayTopic = (value: string | null | undefined): value is PlayTopic => playTopics.includes(value as PlayTopic);

/** The sign categories and the ordinal numbers are chosen as categories, the other activities as a mode in Språklekar. */
const categories: Record<string, PlayTopic> = { "Teckenspråk Alfabet": "signAlphabet", "Teckenspråk Vanliga": "commonSigns", "math-ordinals": "ordinals" };
export const topicForCategory = (categoryKey: string): PlayTopic | null => categories[categoryKey] ?? null;
