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
  // Asked for by Joakim 27 December 2026: the same colours as in Swedish.
  en: [
    // British names, 28 December 2026.
    "aer|o|plane", "lor|ry", "cock|er|el", "au|ber|gine", "span|ner",
    "mo|tor|cy|cle", "cat|er|pil|lar", "ba|na|na", "el|e|phant", "rab|bit", "ti|ger", "pan|da", "ac|cor|di|on", "si|ren", "lo|co|mo|tive", "snow|board|er", "sea|wa|ter", "ab|a|cus", "a|corn", "ac|tor", "ad|ven|ture",
    "af|ter|noon", "air|plane", "air|port", "al|ien", "al|mond", "am|bu|lance", "am|pho|ra", "an|chor", "an|i|mal", "ant|eat|er", "ant|e|lope",
    "ap|ple", "a|pri|cot", "a|pron", "arm|chair", "ar|row", "ar|ti|choke", "art|ist", "as|par|a|gus", "as|tro|naut", "au|tumn", "av|o|ca|do", "ba|by",
    "back|bone", "back|pack", "back|yard", "ba|con", "badg|er", "bad|min|ton", "ba|gel", "ba|ker", "bal|co|ny", "bal|loon", "bam|boo", "ban|jo",
    "bar|be|cue", "bare|foot", "base|ball", "bas|ket", "bas|ket|ball", "bath|room", "bath|tub", "bat|ter|y", "bea|ver", "bed|bug", "bed|post",
    "bed|room", "bed|side", "bed|spread", "bed|time", "bee|hive", "bee|keep|er", "beet|root", "ber|ry", "bi|cy|cle", "bird|bath", "bird|cage",
    "bird|call", "bird|house", "bird|seed", "bird|song", "birth|day", "bis|cuit", "bi|son", "black|ber|ry", "black|bird", "blan|ket", "blos|som",
    "blow|fish", "blue|ber|ry", "boat|house", "bob|cat", "book|case", "book|end", "book|mark", "book|shelf", "book|shop", "book|worm", "boom|er|ang",
    "bot|tle", "bot|tle|brush", "bou|quet", "bread|bas|ket", "bread|stick", "break|fast", "brief|case", "broc|co|li", "broth|er", "bub|ble",
    "buck|et", "bud|gie", "buf|fa|lo", "bull|frog", "bur|ri|to", "but|ter", "but|ter|cup", "but|ter|fly", "but|ter|scotch", "but|ton", "cab|bage",
    "cab|in", "cac|tus", "cal|en|dar", "cam|el", "cam|er|a", "camp|fire", "can|dle", "can|dle|stick", "can|dy", "ca|noe", "can|teen", "can|yon",
    "cap|tain", "car|a|van", "car|ou|sel", "car|pet", "car|riage", "car|rot", "cart|wheel", "cas|tle", "cat|fish", "cat|nap", "cen|ti|pede",
    "chair|lift", "chalk|board", "chee|tah", "cher|ry", "chest|nut", "chick|en", "chil|dren", "chim|ney", "chip|munk", "chop|stick", "chop|sticks",
    "cin|e|ma", "cin|na|mon", "cir|cle", "cit|y", "clap|ping", "class|mate", "class|room", "clip|board", "clov|er", "clown|fish", "cob|web",
    "cock|a|too", "cock|roach", "co|coa", "co|co|nut", "com|et", "com|pass", "cook|book", "cook|ie", "cor|al", "cor|ner", "cot|ton", "cous|in",
    "cow|bell", "cow|boy", "crick|et", "croc|o|dile", "crois|sant", "crum|pet", "cu|cum|ber", "cup|board", "cup|cake", "cur|tain", "cush|ion",
    "cus|tard", "cut|tle|fish", "daf|fo|dil", "dai|sy", "den|tist", "des|ert", "din|ner", "di|no|saur", "dish|cloth", "div|er", "doc|tor", "dol|phin",
    "dom|i|no", "don|key", "door|bell", "door|frame", "door|knob", "door|mat", "door|step", "door|stop", "door|way", "dough|nut", "drag|on",
    "drag|on|fly", "driv|er", "drop|let", "drum|mer", "dump|ling", "dust|er", "ear|ache", "ear|drum", "ear|lobe", "ear|phone", "ear|plug", "ear|ring",
    "ear|wax", "ea|sel", "egg|plant", "egg|shell", "el|bow", "el|e|va|tor", "en|er|gy", "en|gine", "en|ve|lope", "eye|ball", "eye|brow", "eye|lash",
    "eye|lid", "fab|ric", "fac|to|ry", "fair|y", "fam|i|ly", "farm|er", "farm|house", "fa|ther", "feath|er", "fer|ry", "fight|er", "fin|ger",
    "fin|ger|nail", "fin|ger|print", "fin|ger|tip", "fire|ball", "fire|crack|er", "fire|fight|er", "fire|fly", "fire|light", "fire|place",
    "fire|wood", "fire|work", "fire|works", "fish|bone", "fish|hook", "fish|pond", "fish|tail", "fla|min|go", "flash|light", "flow|er", "foot|ball",
    "foot|bridge", "foot|path", "foot|print", "foot|prints", "foot|rest", "foot|step", "foot|steps", "foot|stool", "foot|wear", "for|est",
    "foun|tain", "freez|er", "frog|spawn", "gar|den", "gar|den|er", "gar|lic", "gec|ko", "gin|ger", "gin|ger|bread", "gi|raffe", "glass|es",
    "gob|lin", "gog|gles", "gold|fish", "go|ril|la", "grand|dad", "grand|ma", "grand|pa", "grass|hop|per", "green|house", "gui|tar", "gum|boot",
    "hair|brush", "hall|way", "ham|bur|ger", "ham|mer", "ham|ster", "hand|bag", "hand|bell", "hand|shake", "har|bour", "har|mo|ny", "har|mon|i|ca",
    "hatch|ling", "hay|stack", "head|phones", "head|stone", "heat|er", "hedge|hog", "hel|i|cop|ter", "hel|met", "hi|bis|cus", "hip|po",
    "hip|po|pot|a|mus", "hock|ey", "hon|ey", "hon|ey|bee", "hon|ey|comb", "horse|fly", "horse|shoe", "hos|pi|tal", "ho|tel", "house|boat",
    "house|plant", "hum|ming|bird", "ig|loo", "i|gua|na", "in|sect", "is|land", "jack|et", "jel|ly", "jel|ly|fish", "jig|saw", "jok|er", "joy|stick",
    "jump|er", "kan|ga|roo", "ket|chup", "ket|tle", "key|board", "key|hole", "key|pad", "key|ring", "kit|chen", "kit|ten", "knee|cap", "ko|a|la",
    "lad|der", "la|dy", "la|dy|bird", "la|dy|bug", "la|goon", "lan|tern", "lap|top", "laugh|ter", "la|va", "lav|en|der", "leap|frog", "lem|on",
    "lem|on|ade", "leop|ard", "let|ter", "let|ter|box", "let|tuce", "li|brar|y", "life|boat", "life|guard", "light|house", "light|ning", "li|on",
    "lip|stick", "liz|ard", "lla|ma", "lob|ster", "lock|er", "lock|et", "lol|li|pop", "lo|tus", "loud|speak|er", "lul|la|by", "lunch|box",
    "lunch|time", "mag|ic", "mag|ma", "mag|net", "mag|pie", "mam|moth", "man|go", "ma|ra|cas", "mar|i|gold", "mar|ker", "marsh|mal|low", "match|box",
    "mat|tress", "mead|ow", "me|chan|ic", "med|al", "meg|a|phone", "mel|o|dy", "mel|on", "mer|maid", "mer|man", "mi|cro|phone", "mi|cro|scope",
    "mi|cro|wave", "mid|night", "milk|shake", "min|i|bus", "mir|ror", "mit|ten", "mon|key", "mon|o|rail", "mon|ster", "moon|beam", "moon|light",
    "morn|ing", "mos|qui|to", "moth|er", "mo|tor", "mo|tor|bike", "mo|tor|boat", "mo|tor|way", "moun|tain", "mouse|trap", "mouth|wash", "muf|fin",
    "mush|room", "mu|sic", "mus|tard", "nap|kin", "neck|lace", "neck|tie", "neigh|bour", "net|ball", "news|pa|per", "night|mare", "note|book",
    "note|pad", "nut|meg", "o|cean", "oc|to|pus", "ol|ive", "on|ion", "or|ange", "o|rang|u|tan", "or|chard", "or|chid", "os|trich", "ot|ter", "ov|en",
    "o|ver|coat", "oys|ter", "pad|dle", "paint|brush", "paint|er", "pal|ace", "pan|cake", "pan|cakes", "pan|ther", "pa|per", "pa|per|clip",
    "par|a|chute", "par|cel", "par|rot", "pars|ley", "pars|nip", "pas|ta", "pas|try", "pea|cock", "pea|nut", "pel|i|can", "pen|cil", "pen|guin",
    "pep|per", "per|fume", "pet|al", "phoe|nix", "pi|an|o", "pic|nic", "pig|eon", "pig|sty", "pil|low", "pil|low|case", "pi|lot", "pine|ap|ple",
    "pine|cone", "pi|rate", "piz|za", "plan|et", "plat|y|pus", "play|ground", "plun|ger", "pock|et", "pop|corn", "pop|py", "pos|sum", "post|box",
    "post|card", "post|man", "po|ta|to", "pret|zel", "prin|cess", "prin|ter", "pud|dle", "puf|fin", "pump|kin", "pup|py", "rac|coon", "race|horse",
    "ra|di|o", "rad|ish", "rain|bow", "rain|coat", "rain|drop", "rain|drops", "rain|for|est", "rai|sin", "ra|zor", "rhi|noc|er|os", "rib|bon",
    "riv|er", "riv|er|bank", "rob|in", "ro|bot", "rock|et", "roost|er", "rose|bud", "ro|sette", "row|boat", "rub|ber", "sad|dle", "sail|boat",
    "sal|a|man|der", "sal|mon", "sand|cas|tle", "sand|pit", "sand|wich", "sat|el|lite", "sax|o|phone", "school|bag", "school|yard", "sci|en|tist",
    "scis|sors", "scor|pi|on", "screw|driv|er", "sea|bird", "sea|gull", "sea|horse", "sea|shell", "sea|weed", "seed|ling", "shad|ow", "sham|rock",
    "sheep|dog", "shell|fish", "ship|wreck", "shoe|box", "shoe|lace", "shov|el", "show|er", "sing|er", "sis|ter", "skate|board", "snow|ball",
    "snow|board", "snow|flake", "snow|man", "snow|shoe", "snow|storm", "so|fa", "soft|ball", "space|ship", "spa|ghet|ti", "spar|kler", "speed|boat",
    "spi|der", "spi|der|web", "squir|rel", "sta|di|um", "star|dust", "star|fish", "star|light", "sta|tion", "steth|o|scope", "sting|ray",
    "stop|watch", "sto|ry", "sto|ry|book", "straw|ber|ry", "suit|case", "sun|beam", "sun|burn", "sun|flow|er", "sun|glass|es", "sun|hat", "sun|rise",
    "sun|screen", "sun|set", "sun|shine", "surf|board", "surf|er", "su|shi", "sword|fish", "ta|co", "tad|pole", "tam|bou|rine", "tan|ger|ine",
    "tar|get", "tax|i", "teach|er", "tea|cup", "tea|pot", "tel|e|phone", "tel|e|scope", "tel|e|vi|sion", "ten|nis", "ther|mom|e|ter", "thun|der",
    "tick|et", "to|ma|to", "toas|ter", "toi|let", "tool|box", "tooth|ache", "tooth|brush", "tooth|paste", "tooth|pick", "tor|na|do", "tow|el",
    "tow|er", "trac|tor", "traf|fic", "tram|po|line", "tree|house", "tri|cer|a|tops", "trol|ley", "tro|phy", "trum|pet", "tug|boat", "tu|lip",
    "tun|nel", "tur|key", "tur|tle", "u|ku|le|le", "um|brel|la", "un|der|wear", "u|ni|corn", "vac|u|um", "val|ley", "vam|pire", "vi|o|lin",
    "vol|ca|no", "vol|ley|ball", "wal|la|by", "wal|let", "wash|cloth", "waste|bas|ket", "watch|dog", "wa|ter", "wa|ter|bed", "wa|ter|fall",
    "wa|ter|mel|on", "wheel|chair", "whis|tle", "win|dow", "wom|an", "wom|bat", "wood|peck|er", "work|shop", "wrist|watch", "xy|lo|phone", "yo-|yo",
    "ze|bra", "zom|bie", "zoo|keep|er", "sneez|ing", "snor|ing", "drink|ing", "chop|ping",
  ],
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
