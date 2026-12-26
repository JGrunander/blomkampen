import { swedishProgressiveBlendRounds } from "./soundPlayAdaptive";
import type { ContentLanguage } from "./validation";

// Use written segments only. Compound parts, phonetic prompts and Japanese mora
// drills can describe different boundaries from those painted on these labels.
const writtenSyllables: Partial<Record<ContentLanguage, readonly string[]>> = {
  // Only clearly segmented, child-friendly words are colored. Unknown words stay one color.
  sv: [
    "mo|tor|cy|kel", "a|pa", "e|kor|re", "cy|kel", "spin|del", "pi|a|no", "gi|tarr", "ka|nin", "pa|pe|go|ja", "ba|nan", "ra|ket", "le|jon", "ti|ger", "ze|bra", "gi|raff", "e|le|fant", "ka|mel", "la|ma", "pan|da", "ko|a|la", "go|ril|la", "kro|ko|dil", "gro|da", "du|va", "an|ka", "krab|ba", "my|ra", "myg|ga", "flu|ga", "sni|gel", "äpp|le", "pä|ron", "a|pel|sin", "ci|tron", "me|lon", "a|na|nas", "ki|wi", "per|si|ka", "a|vo|ka|do", "to|mat", "gur|ka", "mo|rot", "po|ta|tis", "pap|ri|ka", "tår|ta", "ka|ka", "go|dis", "sop|pa", "vat|ten", "flas|ka", "lam|pa", "pen|na", "sko|la", "da|tor", "te|le|fon", "ka|me|ra", "ra|di|o", "mik|ro|fon", "trum|ma", "fi|ol", "trum|pet", "bal|long", "he|li|kop|ter", "trak|tor", "am|bu|lans", "ka|not", "blom|ma", "tul|pan", "fär|ja", "kak|tus", "vul|kan",
    // Approved by Joakim 26 December 2026.
    "må|ne", "rä|ka", "vat|ten|me|lon", "nyc|kel", "piz|za", "vind|ru|va", "regn|bå|ge", "jord|gub|be", "nä|sa", "ö|ra", "ång|lok", "körs|bär",
    "ping|vin", "dra|ke", "ugg|la", "ring|kloc|ka", "flyg|plan", "fjä|ril", "böc|ker", "hand|ske", "strum|pa", "ham|ma|re", "väc|kar|kloc|ka", "få|gel",
    "hand|klapp|ning", "nyck|lar", "ba|gel", "väs|ka", "lin|jal", "bläck|fisk", "bas|ket|boll", "jac|ka", "flod|häst", "sol|ros", "tand|bors|te", "spark|cy|kel",
    "glas|ö|gon", "stjär|na", "nos|hör|ning", "nal|le", "flad|der|mus", "ko|kos|nöt", "te|kopp", "jord|nöt", "po|lis|bil", "guld|me|dalj", "jord|glob", "blå|bär",
    "bad|boll", "sköld|pad|da", "hals|duk", "bad|dräkt", "last|bil", "tvätt|björn", "vit|lök", "sim|byx|or", "snö|gub|be", "kloc|ka", "bad|kar", "våff|la",
    "föns|ter", "brand|bil", "tra|fik|ljus", "trö|ja", "fot|boll", "sol|glas|ö|gon", "snö|fling|a", "da|tor|mus", "film|ka|me|ra", "byx|or", "svamp|korg", "ten|nis|boll",
    "flyg|dra|ke", "pil|bå|ge", "fall|skärm", "ma|net", "dyk|mask", "skol|väs|ka", "sjuk|hus", "fla|min|go", "hum|mer", "pus|sel", "jul|gran", "post|lå|da",
    "hö|na", "gaf|fel", "stö|vel", "kaf|fe", "broc|co|li", "nyc|kel|pi|ga", "sal|lad", "tall|rik", "man|go", "sof|fa", "is|bit", "spe|gel",
    "pop|corn", "snäc|ka", "ham|bur|ga|re", "chok|lad", "doc|ka", "pann|ka|ka", "öd|la", "kän|gu|ru", "kyck|ling", "is|hoc|key", "bä|ver", "ut|ter",
    "rull|skrid|sko", "pre|sent", "spa|get|ti",
  ],
  en: ["mo|tor|cy|cle", "cat|er|pil|lar", "ba|na|na", "el|e|phant", "rab|bit", "ti|ger", "pan|da"],
  fi: ["va|lo", "suk|ka", "tuo|li", "saa|ri", "ka|la", "kuk|ka", "vuo|ri", "kis|sa"],
  nb: ["ba|nan", "lø|ve", "ti|ger", "rot|te"],
  da: ["ba|nan", "lø|ve", "ro|se", "ti|ger", "rot|te"],
  de: ["Lö|we", "Sei|fe", "Kat|ze", "Scho|ko|la|de", "So|fa", "So|cke", "Lu|pe"],
  es: ["ga|to", "lu|na", "co|ne|jo", "li|món", "man|za|na", "si|lla", "pe|rro", "tor|tu|ga", "mo|to|ci|cle|ta"],
  fr: ["ba|teau", "la|pin", "mou|ton", "pan|da", "va|lise", "me|lon", "pois|son", "tor|tue", "mo|to"],
  sr: ["о|са", "тра|ва", "сун|це", "пе|ро", "ру|ка", "со|ва", "ма|чка", "ли|си|ца", "лу|бе|ни|ца"],
  ja: ["ね|こ", "さ|か|な", "う|ま", "あ|り", "り|す", "か|め", "く|ま", "ゆ|き", "く|る|ま", "さ|く|ら"],
  "zh-Hans": ["白|菜", "星|星", "大|象", "杯|子", "飞|机", "帽|子", "桃|子", "风|筝", "狮|子", "太|阳"],
};

const swedishBlendSyllables = new Map(
  swedishProgressiveBlendRounds().map(([, word, , activity]) => [word, activity?.spokenSegments]),
);
const byLanguage = new Map(Object.entries(writtenSyllables).map(([language, entries]) => [
  language,
  new Map(entries.map(entry => {
    const parts = entry.split("|");
    return [parts.join("").toLowerCase(), parts.map(part => part.length)];
  })),
]));

export function soundPictureSyllables(language: ContentLanguage, text: string): string[] {
  // A precomposed Hangul block represents one written syllable.
  if (language === "ko" && /^[\uAC00-\uD7A3]+$/u.test(text)) return Array.from(text);

  const key = text.toLowerCase();
  const lengths = byLanguage.get(language)?.get(key) ??
    (language === "sv" ? swedishBlendSyllables.get(key)?.map(part => part.length) : undefined);
  if (!lengths || lengths.reduce((total, length) => total + length, 0) !== text.length) return [text];

  let offset = 0;
  return lengths.map(length => {
    const part = text.slice(offset, offset + length);
    offset += length;
    return part;
  });
}
