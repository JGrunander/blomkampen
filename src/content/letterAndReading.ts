import type { SoundPlayRound } from "./swedishSoundPlayWords";
import { isAmericanSoundWord } from "./britishSoundWords";
import { soundPlayWordPictureIds } from "./soundPlayWordPictureIds";

// "Hitta bokstaven" and "Läs ordet" (owner's yes 27 December 2026). Only words with a picture of
// their own, so new pictures give new exercises. A word is left out when its first letter is not
// read with that letter's usual sound, because then the picture and the letter do not agree.
type Language = "sv" | "en";

const otherFirstSound: Record<Language, RegExp> = {
  // sj-, tj- and j-sounds, soft g and k, c, q, w, x and z.
  sv: /^(?:[cqwxz]|s[jh]|stj|skj|sch|sk[eiyäö]|[tkhdlg]j|k[eiyäö]|g[eiyäö]|ch|ph|th)/u,
  // Two letters with one sound, silent letters, soft c and g, and the letters q, x and y.
  en: /^(?:[qxy]|[cgkpwrt]h|sh|[kgp]n|wr|ps|[cg][eiy]|ho[nu])/u,
};
const otherSoundWords: Record<Language, ReadonlySet<string>> = {
  sv: new Set(["orangutang", "aubergine"]),
  // English vowels only with their short sound: ant, egg, octopus.
  en: new Set(["airplane", "apricot", "eagle", "ear", "ice cream", "island", "onion", "orange", "orangutan", "oven", "owl", "unicorn", "uniform"]),
};
// Never offered together: they sound or look alike to a child who is learning them.
const alike: Record<Language, readonly string[]> = {
  sv: ["bpd", "dt", "gk", "gj", "vf", "mn", "nh", "eäi", "aå", "oåu", "öuy", "iyj", "li", "szc"],
  en: ["bpd", "dt", "gkc", "gj", "vf", "vw", "mw", "mn", "nh", "aeiou", "li", "sz", "jy"],
};
const alternatives: Record<Language, readonly string[]> = {
  sv: [..."smlrfbktnvhgpdaoieåäöu"], en: [..."smtpbfrlnhcdgwkaeiou"],
};
// Short words that are still hard to read: the letters do not have their usual sounds.
const hardToRead: Record<Language, RegExp> = {
  sv: /^(?:bagel|chili|citron|cykel|dusch|giraff|gitarr|zebra|get|gem|hjort|kiwi|pizza|kedja|kjol|varg|korg|älg|skunk|sked|manet|persika)$/u,
  en: /^(?:heart|island|knot|lamb|piano|pigeon|eyes|soup|phone|orange|honey|glove|bowl|crow|leaves|onion|eagle|guitar|monkey|trophy|beaver|ear|whale|school|sword|knife|knee|lizard|castle|onions|peach|llama|bread|bear|pear|swan|mouth|horse|house|nose|mouse|bagel|shower|koala|waffle|turkey|cookie|cherry|goose|moose|violin|toilet|tomato|potato|orange|juice|zebra|spider|tiger|lion|mango|pizza|rocket)$/u,
};
// Pictures that may be taken for each other are never two answers to the same word.
const lookAlike: Record<Language, readonly (readonly string[])[]> = {
  sv: [["anka", "svan", "gås", "duva", "höna", "tupp", "örn", "fågel", "uggla"], ["ros", "solros", "tulpan"], ["mask", "orm", "larv"], ["räv", "varg", "hund"], ["mus", "råtta"],
    ["lama", "får", "get", "kamel"], ["skål", "tekopp", "kopp"], ["sten", "potatis"], ["apa", "gorilla"], ["fluga", "bi", "mygga", "myra", "geting"], ["stol", "soffa"], ["sko", "känga"], ["haj", "val", "fisk", "delfin", "säl"],
    ["bil", "polisbil"], ["ödla", "drake"], ["krabba", "hummer"], ["hus", "slott", "skola"], ["glass", "kaka", "tårta"], ["näsa", "öra", "mun"], ["groda", "padda"], ["gran", "träd"], ["tåg", "ånglok", "spårvagn"], ["pojke", "flicka", "barn", "bebis"], ["ko", "häst", "hjort", "älg"]],
  en: [["boy", "girl", "child", "baby", "man", "woman"], ["fork", "spoon"], ["bowl", "soup", "rice", "salad", "plate"], ["hat", "cap"], ["sheep", "lamb", "goat", "llama"], ["boot", "shoe", "sneaker"], ["chick", "hen", "crow", "pigeon", "bird", "duck"], ["stone", "rock", "potato"], ["milk", "water", "waves", "stream", "pool", "sea"], ["car", "bus", "lorry", "minibus", "tram", "train"], ["cake", "muffin", "pie"], ["jacket", "coat", "jumper", "blouse"], ["tower", "castle"], ["prince", "king"], ["apple", "peach", "orange", "tomato"], ["parcel", "gift", "box"], ["tree", "forest", "leaf"], ["sofa", "chair"], ["ball", "globe"], ["bird", "duck", "swan", "goose", "owl", "eagle", "hen", "rooster", "turkey"], ["bat", "bird"], ["fox", "dog", "wolf"], ["bee", "beetle", "ant", "fly"], ["fish", "whale", "shark", "seal", "dolphin"],
    ["bed", "chair", "sofa"], ["frog", "lizard"], ["crab", "shrimp", "lobster"], ["bus", "car", "train"], ["goat", "sheep", "llama"], ["snake", "worm", "snail"], ["cat", "tiger", "lion"], ["cow", "horse", "goat", "moose"], ["foot", "sock", "shoe"], ["tent", "house", "castle"], ["sun", "moon"]],
};
const single = (word: string) => /^\p{L}+$/u.test(word);
const first = (word: string) => [...word][0];
// Swedish writes these in one word (cykelhjälm), English often in two (bike helmet).
const named = (word: string) => /^\p{L}+(?: \p{L}+)?$/u.test(word);
const words = (language: Language, fits: (word: string) => boolean) => Object.keys(soundPlayWordPictureIds[language]).filter(word => fits(word) && !(language === "en" && isAmericanSoundWord(word)))
  .map(word => word.toLocaleLowerCase(language)).filter((word, i, all) => all.indexOf(word) === i && word in soundPlayWordPictureIds[language]);
const capital = (word: string) => first(word).toLocaleUpperCase("sv") + word.slice(first(word).length);

/** Three choices with the answer moved from place to place. The deck shuffles them again. */
const place = (answer: string, others: readonly string[], index: number) => {
  const out = [...others];
  out.splice(index % 3, 0, answer);
  return out;
};
// A prime number, so that the choices come from the whole list and not only from the neighbours.
const SPREAD = 43;
/** Two others, taken in turn so that every one is used. */
const pick = (from: readonly string[], index: number, fits: (candidate: string, chosen: readonly string[]) => boolean) => {
  const chosen: string[] = [];
  for (let step = 0; step < from.length && chosen.length < 2; step++) {
    const candidate = from[(index * 3 + step * SPREAD) % from.length];
    if (!chosen.includes(candidate) && fits(candidate, chosen)) chosen.push(candidate);
  }
  return chosen;
};

export function letterRounds(language: Language): SoundPlayRound[] {
  const mixed = (a: string, b: string) => a === b || alike[language].some(group => group.includes(a) && group.includes(b));
  return words(language, language === "en" ? named : single).filter(word => !otherFirstSound[language].test(word) && !otherSoundWords[language].has(word) && !otherSoundWords[language].has(word.split(" ")[0]) && alternatives[language].concat(["j", "z", "v"]).includes(first(word)))
    .flatMap((word, index): SoundPlayRound[] => {
      const answer = first(word);
      const others = pick(alternatives[language], index, (candidate, chosen) => ![answer, ...chosen].some(letter => mixed(letter, candidate)));
      return others.length < 2 ? [] : [[word, answer, place(answer, others, index), { stage: "letter",
        answerExplanation: language === "sv" ? `${capital(word)} börjar på ${answer.toLocaleUpperCase("sv")}.` : `${capital(word)} starts with ${answer.toUpperCase()}.` }]];
    });
}

export const MAX_READ_LENGTH = 6;
export function readWordRounds(language: Language): SoundPlayRound[] {
  const bank = words(language, single).filter(word => [...word].length <= MAX_READ_LENGTH && !hardToRead[language].test(word));
  const mixed = (a: string, b: string) => first(a) === first(b) || lookAlike[language].some(group => group.includes(a) && group.includes(b));
  return bank.flatMap((word, index): SoundPlayRound[] => {
    const others = pick(bank, index + 7, (candidate, chosen) => ![word, ...chosen].some(other => mixed(other, candidate)));
    return others.length < 2 ? [] : [[word, word, place(word, others, index), { stage: "readWord", answerExplanation: capital(word) + "." }]];
  });
}
