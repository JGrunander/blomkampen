/** Spanish Bornholmslek: explicitly segmented spoken words and syllables.
 * Hiato: rí-o, pa-ís, ca-í-da, o-í-do. Diptongo: hue-vo, cui-da,
 * fue-go, es-cue-la. The ch, ll and rr digraphs stay within a syllable.
 * Editorial text review only; no actual Spanish TTS/native/iPad acceptance.
 * Not ordinary catalog entries. */
import type {SoundPlayRound} from "./swedishSoundPlayWords";
const sentenceWords: readonly (readonly string[])[] = [["Ana","canta"],["Luis","corre"],["Marta","salta"],["Pablo","ríe"],["Lola","baila"],["Pedro","lee"],["Sofía","pinta"],["Diego","camina"],["Nora","escucha"],["Elena","sonríe"],["Alba","juega"],["Mario","descansa"],["La","gata","duerme"],["El","perro","ladra"],["Una","niña","canta"],["Mi","hermano","salta"],["El","viento","sopla"],["La","puerta","cruje"],["La","lluvia","cae"],["Mi","abuela","sonríe"],["Una","campana","suena"],["El","pájaro","vuela"],["Mi","amigo","lee"],["La","luna","brilla"],["La","niña","bebe","agua"],["El","gato","mira","fuera"],["Mi","amiga","trae","flores"],["El","perro","busca","comida"],["La","maestra","abre","libros"],["Mi","padre","lava","platos"],["Las","hojas","caen","despacio"],["El","tren","llega","pronto"],["Los","niños","cantan","juntos"],["La","ardilla","sube","rápido"],["Mi","hermana","dibuja","estrellas"],["La","rana","salta","alto"],["La","niña","juega","con","bloques"],["El","gato","bebe","agua","fresca"],["Mi","perro","duerme","muy","tranquilo"],["Los","niños","comen","fruta","juntos"],["Una","mariposa","vuela","sobre","flores"],["Mi","madre","lee","un","cuento"],["El","pájaro","canta","cada","mañana"],["La","lluvia","moja","las","hojas"],["Mi","abuelo","prepara","una","sopa"],["El","tren","llega","muy","temprano"],["Una","niña","dibuja","tres","estrellas"],["Los","peces","nadan","en","círculos"]];
const syllableSegments: readonly (readonly string[])[] = [["sol"],["pan"],["luz"],["mar"],["pez"],["flor"],["tren"],["sal"],["voz"],["tres"],["gris"],["cruz"],["ca","sa"],["me","sa"],["ga","to"],["pe","rro"],["ni","ño"],["lu","na"],["co","che"],["bar","co"],["ár","bol"],["rí","o"],["pa","ís"],["hue","vo"],["cui","da"],["fue","go"],["ca","mi","sa"],["plá","ta","no"],["pá","ja","ro"],["es","cue","la"],["co","mi","da"],["za","pa","to"],["pe","lo","ta"],["ven","ta","na"],["man","za","na"],["to","ma","te"],["ca","í","da"],["o","í","do"],["ma","ri","po","sa"],["cho","co","la","te"],["bi","ci","cle","ta"],["te","lé","fo","no"],["a","ve","lla","na"],["ca","ra","me","lo"],["ca","la","ba","za"],["se","má","fo","ro"],["pa","na","de","ro"],["re","lo","je","ro"]];
export const spanishSentenceSource=sentenceWords.map(words=>({text:words.join(" "),count:words.length,words}));
export const spanishSyllableSource=syllableSegments.map(segments=>({word:segments.join(""),count:segments.length,segments}));
export const spanishModes=[
 {value:"course",label:"Practicar paso a paso"},{value:"all",label:"Juegos variados"},
 {value:"listen",label:"Reconoce el sonido"},{value:"rhyme",label:"Rimas"},
 {value:"sentence",label:"Cuenta las palabras"},{value:"syllables",label:"Da palmas a las sílabas"},
 {value:"blend",label:"Forma palabras"},{value:"removePart",label:"Quita una parte"},{value:"onset",label:"Sonido inicial"},
 {value:"oddOnset",label:"¿Qué palabra empieza diferente?"},
 {value:"memory",label:"Juego aparte · Memoria auditiva"},
 {value:"first",label:"Escucha: primero"},{value:"middle",label:"Escucha: en medio"},
 {value:"last",label:"Escucha: al final"}
] as const;
export function spanishSentenceRounds():SoundPlayRound[]{return spanishSentenceSource.map(row=>[row.text+".",String(row.count),[],{taps:row.count,unit:"words",stage:"sentence"}]);}
export function spanishSyllableRounds():SoundPlayRound[]{return spanishSyllableSource.map(row=>[row.word,String(row.count),[],{taps:row.count,unit:"syllables",stage:"syllables"}]);}
