import listeningPictures from "./swedishListeningPictures.json";

export const soundPlayModes = [
  { value: "all", label: "Alla lägen" },
  { value: "rhyme", label: "Rim" },
  { value: "onset", label: "Första ljudet" },
  { value: "blend", label: "Sätt ihop ord" },
  { value: "first", label: "Lyssna – först" },
  { value: "middle", label: "Lyssna – i mitten" },
  { value: "last", label: "Lyssna – sist" },
] as const;
export type SoundPlayMode = typeof soundPlayModes[number]["value"];

// Format visible/spoken text without changing stable picture names or answer keys.
export function soundPlayText(text: string): string {
  return text.replace(/\bdvd\b/giu, "DVD")
    .replace(/(^|[.!?]\s+)(\p{Ll})/gu, (_, prefix: string, letter: string) => prefix + letter.toLocaleUpperCase("sv"));
}
export function soundPlayRoundMode(question: string): SoundPlayMode {
  if (question.startsWith("Vad rimmar")) return "rhyme";
  if (question.startsWith("Vilket ord börjar")) return "onset";
  if (question.startsWith("Vilket ord hör")) return "blend";
  if (question.startsWith("Vilken bild nämns först")) return "first";
  if (question.startsWith("Vilken bild nämns i mitten")) return "middle";
  if (question.startsWith("Vilken bild nämns sist")) return "last";
  throw new Error("Okänt träningssätt i Bornholmslek: " + question);
}


// A separate listening bank: these words never enter the ordinary All words pool.
// The optional parts are spoken syllables or the two constituents of a compound.
// Single-syllable words use an explicitly reviewed consonant-onset comparison.
export const soundPlayWords: [word: string, picture: string, parts?: string][] = [
  ["stol", "🪑"], ["bil", "🚗"], ["katt", "🐈"], ["hatt", "🎩"],
  ["hus", "🏠"], ["mus", "🐭"], ["sol", "☀️"], ["sko", "👟"],
  ["fisk", "🐟"], ["får", "🐑"], ["banan", "🍌", "ba|nan"],
  ["raket", "🚀", "ra|ket"], ["apa", "🐒", "a|pa"],
  ["hund", "🐕"], ["häst", "🐎"], ["ko", "🐄"], ["gris", "🐖"],
  ["get", "🐐"], ["lamm", "🐑"], ["räv", "🦊"], ["varg", "🐺"],
  ["björn", "🐻"], ["lejon", "🦁", "le|jon"], ["tiger", "🐅", "ti|ger"],
  ["zebra", "🦓", "ze|bra"], ["giraff", "🦒", "gi|raff"],
  ["elefant", "🐘", "e|le|fant"], ["kanin", "🐇", "ka|nin"],
  ["igelkott", "🦔", "igel|kott"], ["ekorre", "🐿️", "e|kor|re"],
  ["fladdermus", "🦇", "fladder|mus"], ["kamel", "🐪", "ka|mel"],
  ["lama", "🦙", "la|ma"], ["panda", "🐼", "pan|da"],
  ["koala", "🐨", "ko|a|la"], ["känguru", "🦘", "käng|u|ru"],
  ["flodhäst", "🦛", "flod|häst"], ["noshörning", "🦏", "nos|hörning"],
  ["hjort", "🦌"], ["ren", "🦌❄️"], ["älg", "🫎", "älg"],
  ["bäver", "🦫", "bä|ver"], ["utter", "🦦", "ut|ter"],
  ["skunk", "🦨"], ["tvättbjörn", "🦝", "tvätt|björn"],
  ["gorilla", "🦍", "go|ril|la"], ["orangutang", "🦧", "o|rang|u|tang"],
  ["krokodil", "🐊", "kro|ko|dil"], ["ödla", "🦎", "öd|la"],
  ["orm", "🐍", "orm"], ["sköldpadda", "🐢", "sköld|padda"],
  ["groda", "🐸", "gro|da"], ["drake", "🐉", "dra|ke"],
  ["dinosaurie", "🦕", "di|no|sau|ri|e"], ["pingvin", "🐧", "ping|vin"],
  ["uggla", "🦉", "ugg|la"], ["örn", "🦅", "örn"],
  ["anka", "🦆", "an|ka"], ["svan", "🦢"], ["duva", "🕊️", "du|va"],
  ["papegoja", "🦜", "pa|pe|go|ja"], ["flamingo", "🦩", "fla|ming|o"],
  ["påfågel", "🦚", "på|fågel"], ["tupp", "🐓"],
  ["höna", "🐔", "hö|na"], ["kyckling", "🐥", "kyck|ling"],
  ["kalkon", "🦃", "kal|kon"], ["gås", "🪿"],
  ["val", "🐋"], ["delfin", "🐬", "del|fin"], ["haj", "🦈"],
  ["säl", "🦭"], ["bläckfisk", "🐙", "bläck|fisk"],
  ["manet", "🪼", "ma|net"], ["krabba", "🦀", "krab|ba"],
  ["hummer", "🦞", "hum|mer"], ["räka", "🦐", "rä|ka"],
  ["snäcka", "🐚", "snäck|a"], ["snigel", "🐌", "sni|gel"],
  ["fjäril", "🦋", "fjä|ril"], ["nyckelpiga", "🐞", "nyckel|piga"],
  ["myra", "🐜", "my|ra"], ["bi", "🐝"],
  ["mygga", "🦟", "myg|ga"], ["fluga", "🪰", "flu|ga"],
  ["spindel", "🕷️", "spin|del"], ["skorpion", "🦂", "skor|pi|on"],
  ["mask", "🪱"], ["skalbagge", "🪲", "skal|bagge"],
  ["syrsa", "🦗", "syr|sa"], ["äpple", "🍎", "äpp|le"],
  ["päron", "🍐", "pä|ron"], ["apelsin", "🍊", "a|pel|sin"],
  ["citron", "🍋", "ci|tron"], ["melon", "🍈", "me|lon"],
  ["vattenmelon", "🍉", "vatten|melon"], ["ananas", "🍍", "a|na|nas"],
  ["mango", "🥭", "mang|o"], ["kiwi", "🥝", "ki|wi"],
  ["persika", "🍑", "per|si|ka"], ["körsbär", "🍒", "körs|bär"],
  ["jordgubbe", "🍓", "jord|gubbe"], ["blåbär", "🫐", "blå|bär"],
  ["vindruva", "🍇", "vin|druva"], ["kokosnöt", "🥥", "kokos|nöt"],
  ["avokado", "🥑", "a|vo|ka|do"], ["tomat", "🍅", "to|mat"],
  ["gurka", "🥒", "gur|ka"], ["morot", "🥕", "mo|rot"],
  ["potatis", "🥔", "po|ta|tis"], ["lök", "🧅"],
  ["vitlök", "🧄", "vit|lök"], ["broccoli", "🥦", "broc|co|li"],
  ["majs", "🌽"], ["paprika", "🫑", "pap|ri|ka"],
  ["chili", "🌶️", "chi|li"], ["aubergine", "🍆", "au|ber|gine"],
  ["sallad", "🥗", "sal|lad"], ["svamp", "🍄"],
  ["bröd", "🍞"], ["bagel", "🥯"], ["pannkaka", "🥞", "pann|kaka"],
  ["våffla", "🧇", "våff|la"], ["ost", "🧀", "ost"],
  ["ägg", "🥚", "ägg"], ["smör", "🧈"], ["mjölk", "🥛"],
  ["glass", "🍦"], ["tårta", "🎂", "tår|ta"], ["kaka", "🍪", "ka|ka"],
  ["choklad", "🍫", "cho|klad"], ["godis", "🍬", "go|dis"],
  ["klubba", "🍭", "klub|ba"], ["honung", "🍯", "ho|nung"],
  ["popcorn", "🍿", "pop|corn"], ["pizza", "🍕", "piz|za"],
  ["hamburgare", "🍔", "ham|bur|ga|re"], ["korv", "🌭"],
  ["pommes", "🍟"], ["spagetti", "🍝", "spa|get|ti"],
  ["soppa", "🍲", "sop|pa"], ["ris", "🍚"],
  ["sushi", "🍣", "su|shi"], ["smörgås", "🥪", "smör|gås"],
  ["kringla", "🥨", "kring|la"], ["jordnöt", "🥜", "jord|nöt"],
  ["kastanj", "🌰", "kas|tanj"], ["kaffe", "☕", "kaf|fe"],
  ["tekopp", "🍵", "te|kopp"], ["juicepaket", "🧃", "juice|paket"],
  ["vatten", "💧", "vat|ten"], ["isbit", "🧊", "is|bit"],
  ["sked", "🥄"], ["gaffel", "🍴", "gaff|el"], ["kniv", "🔪"],
  ["tallrik", "🍽️", "tall|rik"], ["skål", "🥣"],
  ["flaska", "🍼", "flas|ka"], ["kastrull", "🍲🥄", "kas|trull"],
  ["stekpanna", "🍳", "stek|panna"], ["salt", "🧂"],
  ["klocka", "🕰️", "klock|a"], ["nyckel", "🔑", "nyck|el"],
  ["dörr", "🚪"], ["fönster", "🪟", "föns|ter"],
  ["säng", "🛏️"], ["soffa", "🛋️", "soff|a"],
  ["lampa", "💡", "lam|pa"], ["ljus", "🕯️"],
  ["spegel", "🪞", "spe|gel"], ["badkar", "🛁", "bad|kar"],
  ["dusch", "🚿"], ["tvål", "🧼"], ["tandborste", "🪥", "tand|borste"],
  ["toalett", "🚽", "to|a|lett"], ["hink", "🪣"],
  ["kvast", "🧹"], ["svampkorg", "🧺🍄", "svamp|korg"],
  ["korg", "🧺"], ["sax", "✂️"], ["penna", "✏️", "pen|na"],
  ["bok", "📕"], ["linjal", "📏", "lin|jal"],
  ["skolväska", "🎒", "skol|väska"], ["dator", "💻", "da|tor"],
  ["telefon", "☎️", "te|le|fon"], ["kamera", "📷", "ka|me|ra"],
  ["radio", "📻", "ra|di|o"], ["teve", "📺", "te|ve"],
  ["hörlurar", "🎧", "hör|lurar"], ["mikrofon", "🎤", "mik|ro|fon"],
  ["gitarr", "🎸", "gi|tarr"], ["trumma", "🥁", "trum|ma"],
  ["fiol", "🎻", "fi|ol"], ["trumpet", "🎺", "trum|pet"],
  ["piano", "🎹", "pi|a|no"], ["flöjt", "🪈"],
  ["boll", "⚽"], ["tennisboll", "🎾", "tennis|boll"],
  ["basketboll", "🏀", "basket|boll"], ["tärning", "🎲", "tär|ning"],
  ["pussel", "🧩", "puss|el"], ["nalle", "🧸", "nal|le"],
  ["jojo", "🪀", "jo|jo"], ["flygdrake", "🪁", "flyg|drake"],
  ["ballong", "🎈", "bal|long"], ["present", "🎁", "pre|sent"],
  ["docka", "🪆", "dock|a"], ["cykel", "🚲", "cy|kel"],
  ["buss", "🚌"], ["tåg", "🚆"], ["båt", "⛵"],
  ["flygplan", "✈️", "flyg|plan"], ["helikopter", "🚁", "he|li|kop|ter"],
  ["traktor", "🚜", "trak|tor"], ["lastbil", "🚚", "last|bil"],
  ["brandbil", "🚒", "brand|bil"], ["polisbil", "🚓", "polis|bil"],
  ["ambulans", "🚑", "am|bu|lans"], ["taxi", "🚕", "tax|i"],
  ["motorcykel", "🏍️", "motor|cykel"], ["sparkcykel", "🛴", "spark|cykel"],
  ["skateboard", "🛹", "skate|board"], ["rullskridsko", "🛼", "rull|skridsko"],
  ["släde", "🛷", "slä|de"], ["kanot", "🛶", "ka|not"],
  ["färja", "⛴️", "fär|ja"], ["skepp", "🚢"],
  ["trafikljus", "🚦", "trafik|ljus"], ["ankare", "⚓", "an|ka|re"],
  ["bro", "🌉"], ["tält", "⛺"], ["slott", "🏰"],
  ["kyrka", "⛪", "kyr|ka"], ["skola", "🏫", "sko|la"],
  ["sjukhus", "🏥", "sjuk|hus"], ["fabrik", "🏭", "fa|brik"],
  ["torn", "🗼"], ["berg", "⛰️"], ["vulkan", "🌋", "vul|kan"],
  ["strand", "🏖️"], ["ö", "🏝️", "ö"], ["skog", "🌲🌲"],
  ["träd", "🌳"], ["gran", "🌲"], ["palm", "🌴"],
  ["kaktus", "🌵", "kak|tus"], ["blomma", "🌼", "blom|ma"],
  ["ros", "🌹"], ["tulpan", "🌷", "tul|pan"],
  ["solros", "🌻", "sol|ros"], ["löv", "🍁"], ["sten", "🪨"],
  ["regnbåge", "🌈", "regn|båge"], ["moln", "☁️"],
  ["regn", "🌧️"], ["snö", "🌨️"], ["snögubbe", "⛄", "snö|gubbe"],
  ["blixt", "⚡"], ["måne", "🌙", "må|ne"],
  ["stjärna", "⭐", "stjär|na"], ["jordglob", "🌍", "jord|glob"],
  ["eld", "🔥", "eld"], ["våg", "🌊"],
  ["paraply", "☂️", "pa|ra|ply"], ["stövel", "👢", "stö|vel"],
  ["strumpa", "🧦", "strum|pa"], ["byxor", "👖", "byx|or"],
  ["klänning", "👗", "klän|ning"], ["tröja", "👕", "trö|ja"],
  ["jacka", "🧥", "jack|a"], ["handske", "🧤", "hand|ske"],
  ["halsduk", "🧣", "hals|duk"], ["keps", "🧢"],
  ["krona", "👑", "kro|na"], ["glasögon", "👓", "glas|ögon"],
  ["ring", "💍"], ["väska", "👜", "väs|ka"],
  ["hjärta", "❤️", "hjär|ta"], ["hand", "✋"], ["fot", "🦶"],
  ["näsa", "👃", "nä|sa"], ["öra", "👂", "ö|ra"],
  ["öga", "👁️", "ö|ga"], ["tand", "🦷"], ["mun", "👄"],
  ["fotboll", "⚽🥅", "fot|boll"], ["ishockey", "🏒", "is|hockey"],
  ["badboll", "🏖️🏐", "bad|boll"], ["fiskespö", "🎣", "fiske|spö"],
  ["simbyxor", "🩳", "sim|byxor"], ["baddräkt", "🩱", "bad|dräkt"],
  ["simbassäng", "🏊", "sim|bassäng"], ["guldmedalj", "🥇", "guld|medalj"],
  ["pokal", "🏆", "po|kal"], ["pilbåge", "🏹", "pil|båge"],
  ["skidor", "🎿", "ski|dor"], ["skridsko", "⛸️", "skrid|sko"],
  ["fallskärm", "🪂", "fall|skärm"], ["dykmask", "🤿", "dyk|mask"],
];

export type SoundPlayRound = [question: string, answer: string, options: string[], activity?: { clip?: string; taps?: number; unit?: "ord" | "stavelser" | "words" | "syllables" | "mora"; stage?: string; blendLevel?: "easy" | "medium" | "hard"; spokenSegments?: string[]; sequence?: string[]; position?: 0 | 1 | 2; oralTaskId?: string; compoundWord?: string; removedPart?: string; answerExplanation?: string }];
export const soundPlayPictures: Record<string, string> = Object.fromEntries(
  [...soundPlayWords.map(([word, picture]) => [word, picture]), ...listeningPictures],
);

// Reviewed gesture families: a neutral person and a gendered rendering can
// both fit the same spoken description. Keep them out of one memory question.
const related: Record<string,string> = { får: 'sheep-family', lamm: 'sheep-family', hjort: 'deer-family', ren: 'deer-family', korg: 'basket-family', svampkorg: 'basket-family' };
export function soundPictureContrastKey(word: string): string {
  // A plant/snowflake does not make the same animal outline a safe competitor.
  // The generic basket can also describe the mushroom basket.
  if (related[word]) return related[word];
  const picture = soundPlayPictures[word]?.replace(/\uFE0F/g, "") ?? word;
  const neutral = picture.replace(/\u200d[♂♀]/g, "");
  return ["💁", "🤵", "🧎", "🧟", "🦹", "🧛"].includes(neutral) ? neutral : picture;
}

// Conservative groups exclude even potentially similar distractor onsets.
// They are only a distractor filter, never a pronunciation rule or a question generator.
function onsetGroup(word: string): string {
  if (/^(s|k|c|z|ch|tj)/u.test(word)) return "s-k";
  if (/^(g|j|hj|lj|dj)/u.test(word)) return "g-j";
  return word[0];
}

const onsetAnchors: Record<string, string> = {
  b: "boll", d: "duva", f: "fot", h: "hare", k: "kopp", l: "lampa",
  m: "mat", n: "nål", p: "päron", r: "rep", s: "saft", t: "tak",
  v: "vanlig", g: "gata",
  hjort: "hjul", ljus: "ljung", get: "ge", skepp: "sjö", sked: "sjö",
  älg: "älva", orm: "ormbunke", örn: "örngott", ost: "osthyvel",
  ägg: "äpple", ö: "öga", eld: "eldstad",
};

const originalRounds: SoundPlayRound[] = [
  ["Vad rimmar på sol?", "stol", ["bil", "stol", "katt"]],
  ["Vilket ord börjar med samma ljud som fot?", "fisk", ["hus", "sol", "fisk"]],
  ["Vilket ord hör du? Ba … nan.", "banan", ["banan", "mus", "sko"]],
  ["Vad rimmar på katt?", "hatt", ["hatt", "får", "bil"]],
  ["Vilket ord börjar med samma ljud som saft?", "sol", ["mus", "sol", "bil"]],
  ["Vilket ord hör du? Ra … ket.", "raket", ["katt", "hus", "raket"]],
  ["Vad rimmar på hus?", "mus", ["sol", "mus", "sko"]],
  ["Vilket ord börjar med samma ljud som boll?", "bil", ["bil", "får", "katt"]],
  ["Vilket ord hör du? A … pa.", "apa", ["raket", "sol", "apa"]],
];

// Ost and post have different stressed vowels. Ost uses the explicit
// osthyvel onset anchor instead of an orthographic pseudo-rhyme.
const rhymePrompts: Record<string, string> = {
  katt: "hatt", hatt: "katt", hus: "mus", mus: "hus", stol: "sol", sol: "stol",
  bil: "pil", sko: "bro", ko: "sko", får: "hår", lamm: "damm", räv: "gräv",
  haj: "paj", val: "skal", bi: "fri", lök: "sök", bröd: "röd",
  ägg: "vägg", glass: "vass", ris: "gris", skål: "mål", bok: "lok",
  boll: "troll", buss: "puss", tåg: "såg", båt: "låt", bro: "bo",
  tält: "fält", slott: "blått", gran: "svan", ros: "mos", sten: "ren",
  snö: "frö", ö: "snö", ring: "spring", fot: "rot", tand: "sand", mun: "tunn",
};

// Fifty individually authored Swedish rhyme source tasks. Only source/picture consistency
// is checked here; actual spoken Swedish, browser and child acceptance remain open.
export const additionalSwedishRhymeSourceRounds: SoundPlayRound[] = [
  ["Vad rimmar på luva?", "duva", ["duva","fisk","stol"]],
  ["Vad rimmar på stuga?", "fluga", ["bil","fluga","hatt"]],
  ["Vad rimmar på sand?", "hand", ["katt","båt","hand"]],
  ["Vad rimmar på landa?", "panda", ["panda","skola","hund"]],
  ["Vad rimmar på sång?", "ballong", ["sko","ballong","elefant"]],
  ["Vad rimmar på is?", "gris", ["hus","räv","gris"]],
  ["Vad rimmar på hus?", "ljus", ["ljus","katt","morot"]],
  ["Vad rimmar på torg?", "korg", ["fisk","korg","sol"]],
  ["Vad rimmar på form?", "orm", ["hund","båt","orm"]],
  ["Vad rimmar på horn?", "torn", ["torn","katt","banan"]],
  ["Vad rimmar på hand?", "strand", ["bil","strand","fluga"]],
  ["Vad rimmar på plan?", "svan", ["hund","sol","svan"]],
  ["Vad rimmar på kärna?", "stjärna", ["stjärna","banan","tåg"]],
  ["Vad rimmar på tåg?", "våg", ["fisk","våg","katt"]],
  ["Vad rimmar på köra?", "öra", ["hund","sol","öra"]],
  ["Vad rimmar på läsa?", "näsa", ["näsa","bil","korg"]],
  ["Vad rimmar på hoppa?", "soppa", ["fisk","soppa","hatt"]],
  ["Vad rimmar på baka?", "kaka", ["hund","sol","kaka"]],
  ["Vad rimmar på Kalle?", "nalle", ["nalle","bil","fisk"]],
  ["Vad rimmar på känna?", "penna", ["ko","penna","äpple"]],
  ["Vad rimmar på bred?", "sked", ["katt","elefant","sked"]],
  ["Vad rimmar på vink?", "hink", ["hink","sol","fisk"]],
  ["Vad rimmar på rund?", "hund", ["katt","hund","båt"]],
  ["Vad rimmar på hörn?", "björn", ["fisk","sol","björn"]],
  // November 17, cohort 2: fourteen independent targets; no answer-order permutations.
  ["Vad rimmar på mönster?", "fönster", ["fönster","boll","häst"]],
  ["Vad rimmar på rampa?", "lampa", ["hund","lampa","fisk"]],
  ["Vad rimmar på rocka?", "klocka", ["klocka","morot","sol"]],
  ["Vad rimmar på äng?", "säng", ["båt","säng","tomat"]],
  ["Vad rimmar på paket?", "raket", ["raket","sko","häst"]],
  ["Vad rimmar på kant?", "elefant", ["mus","elefant","ägg"]],
  ["Vad rimmar på fin?", "kanin", ["kanin","hatt","bil"]],
  ["Vad rimmar på mat?", "tomat", ["tomat","varg","skola"]],
  ["Vad rimmar på tango?", "mango", ["glass","mango","bil"]],
  ["Vad rimmar på bäst?", "häst", ["häst","katt","sko"]],
  ["Vad rimmar på svan?", "banan", ["banan","hund","äpple"]],
  ["Vad rimmar på summa?", "trumma", ["trumma","stol","tomat"]],
  ["Vad rimmar på snabba?", "krabba", ["sko","krabba","lejon"]],
  ["Vad rimmar på toffla?", "våffla", ["våffla","stol","fisk"]],
  // November 22: third cohort, independent pictured rhyme targets. Native speech pending.
  ["Vad rimmar på bo?", "ko", ["ko","katt","trumma"]],
  ["Vad rimmar på rök?", "lök", ["lök","bil","träd"]],
  ["Vad rimmar på krok?", "bok", ["bok","hund","sol"]],
  ["Vad rimmar på nål?", "skål", ["skål","traktor","mus"]],
  ["Vad rimmar på sil?", "bil", ["kanin","bil","hus"]],
  ["Vad rimmar på fyra?", "myra", ["hatt","myra","tomat"]],
  ["Vad rimmar på ratt?", "katt", ["katt","äpple","tåg"]],
  ["Vad rimmar på kjol?", "sol", ["sol","hatt","fisk"]],
  ["Vad rimmar på natt?", "hatt", ["hatt","buss","skål"]],
  ["Vad rimmar på gråt?", "båt", ["båt","nyckel","ko"]],
  ["Vad rimmar på macka?", "jacka", ["jacka","trumma","orm"]],
  ["Vad rimmar på planka?", "anka", ["anka","bok","cykel"]],
];

// One new round per unique picture word. Keep the nine original rounds intact.
const originalSoundPlayRounds: SoundPlayRound[] = [
  ...originalRounds,
  ...additionalSwedishRhymeSourceRounds,
  ...soundPlayWords.map(([word, picture, parts], index): SoundPlayRound => {
    const rhyme = rhymePrompts[word];
    const anchor = onsetAnchors[word] ?? onsetAnchors[word[0]];
    const split = parts?.split("|");
    const question = rhyme ? `Vad rimmar på ${rhyme}?`
      : split && split.length > 1 ? `Vilket ord hör du? ${split.join(" … ")}.`
      : `Vilket ord börjar med samma ljud som ${anchor}?`;
    if (!rhyme && (!split || split.length === 1) && !anchor) {
      throw new Error(`Bornholmslek saknar granskad ljudfråga för ${word}`);
    }
    // All distractors have a different onset group and a different picture.
    // In rhyme rounds, also require a different final written vowel/consonant pair;
    // reviewed below with a stricter rhyme-tail filter for short spellings.
    const rhymeTail = (value: string) => value.replace(/.*([aeiouyåäö][^aeiouyåäö]*)$/u, "$1");
    const candidates = soundPlayWords.filter(([other, icon]) =>
      other !== word && icon !== picture && onsetGroup(other) !== onsetGroup(word)
      && (!rhyme || rhymeTail(other) !== rhymeTail(word)),
    );
    const first = candidates[(index * 7) % candidates.length][0];
    const second = candidates[(index * 7 + 17) % candidates.length][0];
    const options = [first, second];
    options.splice(index % 3, 0, word);
    return [question, word, options];
  }),
];

// Each picture is a target once. Alternate listening for the first and last
// name, independently rotating the answer position on the three buttons.
const listeningRounds = listeningPictures.map(([answer], index): SoundPlayRound => {
  const used = new Set([soundPictureContrastKey(answer)]);
  const selectOther = (start: number) => {
    for (let n = 0; n < listeningPictures.length; n++) {
      const name = listeningPictures[(start + n) % listeningPictures.length][0];
      const key = soundPictureContrastKey(name);
      if (!used.has(key)) { used.add(key); return name; }
    }
    throw new Error("För få tydligt skilda minnesbilder");
  };
  const other = selectOther(index + 137);
  const third = selectOther(index + 579);
  const first = index % 2 === 0;
  const sequence = first ? [answer, other, third] : [other, third, answer];
  const options = [third, other];
  options.splice(index % 3, 0, answer);
  return [
    `Vilken bild nämns ${first ? "först" : "sist"}? ${sequence.join(". ")}.`,
    answer,
    options,
    {sequence, position: first ? 0 : 2},
  ];
});

// Introduce the first new picture after the three introductory sound games.
const existingRounds: SoundPlayRound[] = originalSoundPlayRounds.flatMap((round, index) => {
  if (index < 2) return [round];
  const count = originalSoundPlayRounds.length - 2;
  const from = Math.floor((index - 2) * listeningRounds.length / count);
  const to = Math.floor((index - 1) * listeningRounds.length / count);
  return [round, ...listeningRounds.slice(from, to)];
}).map(([question, answer, options, activity]): SoundPlayRound => [soundPlayText(question), answer, options, activity]);

const pictureNames = Object.keys(soundPlayPictures);
const middleRounds = existingRounds.map(([, answer], index): SoundPlayRound => {
  // Step through the picture bank from a different starting point each round.
  const others: string[] = [];
  for (let offset = 0; others.length < 2; offset++) {
    const name = pictureNames[(index * 17 + offset) % pictureNames.length];
    if (name !== answer && soundPictureContrastKey(name) !== soundPictureContrastKey(answer)
      && others.every(other => soundPictureContrastKey(other) !== soundPictureContrastKey(name))) {
      others.push(name);
    }
  }
  const sequence = [others[0], answer, others[1]];
  const options = [others[1], others[0]];
  options.splice(index % 3, 0, answer);
  return [soundPlayText(`Vilken bild nämns i mitten? ${sequence.join(". ")}.`), answer, options, {sequence, position: 1}];
});

export const soundPlayRounds = existingRounds.flatMap((round, index) =>
  index < 3 ? [round] : [round, middleRounds[index - 3]],
).concat(middleRounds.slice(-3));
