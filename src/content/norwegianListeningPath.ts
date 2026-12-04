/** Språkegna norska bokmålsuppgifter (nb-NO). Muntliga ordgränser och
 * stavelser är redaktionellt angivna; ingen svensk bokstavsräkning används.
 * Verklig nb-NO TTS/dialekt, webbläsare och iPad återstår.
 * Separat från vanliga ordkatalogen och ledtrådarna.
 */
import type {SoundPlayRound} from "./swedishSoundPlayWords";
const sentenceWords: readonly (readonly string[])[] = [["Katten","sover"],["Hunden","bjeffer"],["Solen","skinner"],["Fuglen","synger"],["Fisken","svømmer"],["Klokken","ringer"],["Bilen","stopper"],["Barnet","ler"],["Regnet","faller"],["Lampen","lyser"],["Jeg","ser","katten"],["Vi","finner","nøkkelen"],["Du","hører","fuglen"],["Pappa","åpner","døren"],["Mamma","leser","boka"],["Hunden","drikker","vann"],["Jenta","kaster","ballen"],["Gutten","tegner","huset"],["Bussen","kommer","snart"],["Vinden","blåser","ute"],["En","liten","fugl","synger"],["Den","blå","bilen","stopper"],["Vi","spiser","brød","sammen"],["Jenta","finner","en","stein"],["Hunden","løper","mot","døren"],["Jeg","hører","en","bjelle"],["Pappa","lager","varm","suppe"],["To","barn","bygger","tårn"],["Katten","ligger","under","bordet"],["Solen","skinner","over","vannet"],["Jeg","ser","en","liten","kanin"],["Vi","legger","bøkene","på","bordet"],["Den","store","hunden","sover","ute"],["Tre","barn","leker","i","hagen"],["En","fugl","sitter","på","taket"],["Jeg","finner","ballen","bak","stolen"]];
const syllableSegments: readonly (readonly string[])[] = [["sol"],["bil"],["hus"],["katt"],["hund"],["båt"],["sko"],["bok"],["fisk"],["tre"],["ka","ke"],["ha","re"],["ba","nan"],["ma","ge"],["sko","le"],["vin","ter"],["som","mer"],["lam","pe"],["pæ","re"],["syk","kel"],["jen","te"],["bø","ker"],["mas","ke"],["vot","ter"],["e","le","fant"],["pa","ra","ply"],["do","mi","no"],["ka","len","der"],["ba","na","ner"],["to","ma","ter"],["ka","ni","ner"],["a","pe","katt"],["si","tro","ner"],["ju","le","tre"],["kro","ko","dil","le"],["sjo","ko","la","de"],["he","li","kop","ter"],["ba","na","ne","ne"],["ka","ni","ne","ne"],["to","ma","te","ne"]];
export const norwegianSentenceSource=sentenceWords.map(words=>({text:words.join(" "),count:words.length,words}));
export const norwegianSyllableSource=syllableSegments.map(segments=>({word:segments.join(""),count:segments.length,segments}));
export const norwegianModes=[
 {value:"course",label:"Øv trinnvis"},{value:"all",label:"Blandet øving"},
 {value:"listen",label:"Kjenn igjen lyden"},{value:"rhyme",label:"Rim"},
 {value:"sentence",label:"Tell ordene"},{value:"syllables",label:"Klapp stavelser"},
 {value:"blend",label:"Sett sammen ord"},{value:"removePart",label:"Ta bort en del"},
 {value:"onset",label:"Første lyd"},{value:"oddOnset",label:"Hvilket ord begynner annerledes?"},
 {value:"memory",label:"Egen lek · Lytteminne"},
 {value:"first",label:"Lytt – først"},{value:"middle",label:"Lytt – i midten"},
 {value:"last",label:"Lytt – sist"},
] as const;
export function norwegianSentenceRounds():SoundPlayRound[]{
 return norwegianSentenceSource.map(row=>[row.text+".",String(row.count),[],{taps:row.count,unit:"words",stage:"sentence"}]);
}
export function norwegianSyllableRounds():SoundPlayRound[]{
 return norwegianSyllableSource.map(row=>[row.word,String(row.count),[],{taps:row.count,unit:"syllables",stage:"syllables"}]);
}
