/** Serbian Cyrillic Bornholmslek oral practice foundation.
 * Word tokens and syllable boundaries are explicit, not extrapolated from
 * written characters; local Serbian native-speaker/TTS/browser QA remains open.
 * Separate from ordinary word/clue catalog. */
import type {SoundPlayRound} from "./swedishSoundPlayWords";
const sentenceWords: readonly (readonly string[])[] = [["Маша","пева"],["Ана","чита"],["Лука","трчи"],["Ива","црта"],["Нина","скаче"],["Мама","кува"],["Тата","чита"],["Бака","плете"],["Деда","спава"],["Пас","лаје"],["Мачка","спава"],["Птица","лети"],["Мала","мачка","спава"],["Пас","пије","воду"],["Дете","црта","кућу"],["Птица","пева","гласно"],["Мама","чита","књигу"],["Тата","вози","ауто"],["Бака","прави","колаче"],["Деда","носи","торбу"],["Риба","плива","брзо"],["Сунце","јако","сија"],["Киша","тихо","пада"],["Лука","пере","руке"],["Мала","птица","лети","високо"],["Ана","чита","лепу","књигу"],["Деца","играју","нову","игру"],["Мама","носи","плаву","торбу"],["Тата","отвара","велика","врата"],["Пас","спава","испод","стола"],["Мачка","гледа","кроз","прозор"],["Деда","шета","поред","реке"],["Бака","сади","лепо","цвеће"],["Мали","дечак","баца","лопту"],["Црвени","ауто","стоји","напољу"],["Риба","плива","кроз","воду"],["Деца","се","играју","у","парку"],["Мама","чита","причу","пре","спавања"],["Тата","носи","хлеб","из","продавнице"],["Пас","трчи","по","зеленом","дворишту"],["Мачка","лежи","на","меком","јастуку"],["Деда","сваког","дана","шета","пса"],["Бака","данас","прави","укусну","супу"],["Девојчица","црта","велику","жуту","звезду"],["Мали","дечак","гради","високу","кулу"],["Птица","седи","на","старом","дрвету"],["Ана","и","Лука","беру","јабуке"],["Наша","учитељица","пише","ново","слово"]];
// Serbian syllabic р forms a spoken nucleus (прст/ср-це), unlike
// vowel-adjacent р in тра-ва. Audio/native-speaker signoff remains open.
const syllableSegments: readonly (readonly string[])[] = [["пас"],["мак"],["сат"],["нос"],["миш"],["зуб"],["дом"],["сок"],["лав"],["слон"],["цвет"],["брод"],["ма","ма"],["та","та"],["ба","ка"],["де","да"],["во","да"],["ри","ба"],["ру","ка"],["но","га"],["пе","ро"],["мо","ре"],["ја","је"],["жа","ба"],["ба","на","на"],["ра","ке","та"],["ли","си","ца"],["ја","го","да"],["ја","бу","ка"],["о","лов","ка"],["ма","ли","на"],["те","ле","фон"],["по","мо","ран","џа"],["лу","бе","ни","ца"],["ма","ра","ми","ца"],["би","ци","кли","ста"],
  ["прст"],
  ["врх"],
  ["трг"],
  ["крв"],
  ["црн"],
  ["грм"],
  ["врт"],
  ["брз"],
  ["ср","це"],
  ["др","во"],
  ["пр","ви"],
  ["гр","ло"],
  ["бр","до"],
  ["вр","ба"],
  ["кр","па"],
  ["тр","ка"],
  ["Ср","би","ја"],
  ["др","жа","ти"],
  ["цр","ве","но"],
  ["тр","го","ви","на"],
  ["тра","ва"],
  ["кра","ва"],
  ["гра","на"],
  ["вра","та"],
  ["ру","жа"],
  ["про","зор"],
  ["ра","ме"],
  ["кра","љи","ца"]
];
export const serbianSentenceSource=sentenceWords.map(words=>({text:words.join(" "),count:words.length,words}));
export const serbianSyllableSource=syllableSegments.map(segments=>({word:segments.join(""),count:segments.length,segments}));
export const serbianModes=[
 {value:"course",label:"Вежбај корак по корак"},{value:"all",label:"Мешане игре"},
 {value:"listen",label:"Препознај звук"},{value:"rhyme",label:"Пронађи риму"},
 {value:"sentence",label:"Преброј речи"},{value:"syllables",label:"Пљесни слогове"},
 {value:"blend",label:"Споји слогове"},{value:"removePart",label:"Уклони део речи"},
 {value:"onset",label:"Први глас"},{value:"oddOnset",label:"Која реч почиње другачије?"},
 {value:"memory",label:"Посебна игра · Слушно памћење"},
 {value:"first",label:"Слушај: прво"},{value:"middle",label:"Слушај: у средини"},
 {value:"last",label:"Слушај: последње"}
] as const;
export function serbianSentenceRounds():SoundPlayRound[]{return serbianSentenceSource.map(row=>[row.text+".",String(row.count),[],{taps:row.count,unit:"words",stage:"sentence"}]);}
export function serbianSyllableRounds():SoundPlayRound[]{return serbianSyllableSource.map(row=>[row.word,String(row.count),[],{taps:row.count,unit:"syllables",stage:"syllables"}]);}
