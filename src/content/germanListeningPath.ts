/** German Bornholmslek spoken word-count and clap-syllable foundations.
 * Explicit de-DE oral segmentation: diphthongs, sch, and compounds counted by
 * spoken syllables, not letters. Actual voice/browser/iPad acceptance OPEN.
 * These exercises are separate from ordinary word catalog and grammar. */
import type {SoundPlayRound} from "./swedishSoundPlayWords";
const sentenceWords: readonly (readonly string[])[] = [["Mia","lacht"],["Tim","rennt"],["Lena","malt"],["Papa","liest"],["Mama","singt"],["Opa","winkt"],["Oma","tanzt"],["Ben","springt"],["Lina","schläft"],["Max","spielt"],["Ella","hilft"],["Lea","zeichnet"],["Die","Katze","schläft"],["Der","Hund","bellt"],["Das","Licht","leuchtet"],["Der","Vogel","singt"],["Die","Sonne","scheint"],["Der","Regen","fällt"],["Die","Uhr","klingelt"],["Meine","Schwester","liest"],["Das","Kind","lacht"],["Die","Mutter","kocht"],["Der","Vater","winkt"],["Ein","Auto","fährt"],["Das","kleine","Kind","lacht"],["Der","rote","Ball","rollt"],["Eine","gelbe","Blume","wächst"],["Der","Hund","frisst","Futter"],["Mein","Bruder","spielt","draußen"],["Das","Mädchen","liest","leise"],["Unser","Lehrer","malt","Sterne"],["Der","Frosch","springt","hoch"],["Die","Katze","trinkt","Wasser"],["Die","Kinder","bauen","Türme"],["Der","Bus","hält","an"],["Ein","Vogel","singt","draußen"],["Der","kleine","Hund","schläft","heute"],["Meine","Schwester","liest","ein","Buch"],["Die","Kinder","spielen","im","Garten"],["Der","Vogel","sitzt","im","Baum"],["Mein","Bruder","baut","einen","Turm"],["Die","rote","Katze","trinkt","Wasser"],["Die","Mutter","kocht","eine","Suppe"],["Ein","kleiner","Hase","hüpft","draußen"],["Die","Kinder","malen","bunte","Bilder"],["Mein","Opa","fährt","ein","Fahrrad"],["Der","Lehrer","öffnet","die","Tür"],["Die","Oma","backt","einen","Kuchen"]];
const syllableSegments: readonly (readonly string[])[] = [["Haus"],["Maus"],["Ball"],["Fisch"],["Hund"],["Brot"],["Tisch"],["Baum"],["Stern"],["Zug"],["Mond"],["Stein"],["Ha","se"],["Blu","me"],["Kat","ze"],["Son","ne"],["Was","ser"],["Schu","le"],["Ta","sche"],["Lam","pe"],["Vo","gel"],["Ap","fel"],["Re","gen"],["Win","ter"],["Som","mer"],["Ku","chen"],["Pa","pa"],["Ma","ma"],["Fahr","rad"],["Au","to"],["Ba","na","ne"],["To","ma","te"],["E","le","fant"],["Ka","me","ra"],["A","mei","se"],["Zi","tro","ne"],["Kar","tof","fel"],["Schmet","ter","ling"],["Kro","ko","dil"],["Pa","pa","gei"],["Scho","ko","la","de"],["Re","gen","bo","gen"],["Son","nen","blu","me"],["He","li","kop","ter"],["Ta","schen","lam","pe"],["Kin","der","wa","gen"],["Ba","na","nen","brot"],["Gum","mi","stie","fel"]];
export const germanSentenceSource=sentenceWords.map(words=>({text:words.join(" "),count:words.length,words}));
export const germanSyllableSource=syllableSegments.map(segments=>({word:segments.join(""),count:segments.length,segments}));
export const germanModes=[
 {value:"course",label:"Schritt für Schritt"},{value:"all",label:"Spiele mischen"},
 {value:"listen",label:"Geräusche erkennen"},{value:"rhyme",label:"Reime finden"},
 {value:"sentence",label:"Wörter zählen"},{value:"syllables",label:"Silben klatschen"},
 {value:"blend",label:"Wörter zusammensetzen"},{value:"removePart",label:"Nimm einen Wortteil weg"},
 {value:"onset",label:"Anfangslaute"},{value:"oddOnset",label:"Welches Wort beginnt anders?"},
 {value:"memory",label:"Separates Spiel · Hörgedächtnis"},
 {value:"first",label:"Hören: zuerst"},{value:"middle",label:"Hören: in der Mitte"},
 {value:"last",label:"Hören: zuletzt"}
] as const;
export function germanSentenceRounds():SoundPlayRound[]{return germanSentenceSource.map(row=>[row.text+".",String(row.count),[],{taps:row.count,unit:"words",stage:"sentence"}]);}
export function germanSyllableRounds():SoundPlayRound[]{return germanSyllableSource.map(row=>[row.word,String(row.count),[],{taps:row.count,unit:"syllables",stage:"syllables"}]);}
