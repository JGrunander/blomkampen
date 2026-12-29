import ThreeStepSign from "./ThreeStepSign";
import { commonSignCards } from '@/content/media';
import tack from '@/assets/teckensprak/tack-trimmad.png';
import ja from '@/assets/teckensprak/ja_new.png';
const words='/sign-language/words/';
const wordImages:Record<string,string>={HEJ:words+'hej.webp',HEJDÅ:words+'hejda.webp',TACK:tack,SNÄLL:words+'snall.webp',FÖRLÅT:words+'forlat.webp',JA:ja};
import HandAlphabetLetter, {ZoomableSignImage} from './HandAlphabetLetter';
import {handAlphabetCell} from '@/content/handAlphabet';
const threeStepSigns = new Set(["BLÄCKFISK", "SJÖSTJÄRNA", "DELFIN", "HAJ", "FÖRLÅT", "ELEFANT"]);
// Two steps in one picture, drawn for Blomkampen with an arrow for the movement (29 December 2026).
const twoStepSigns = new Set(["HAV", "HEJ", "HEJDÅ", "SNÄLL", "VAL", "BADA",
  // One step, in the same card size.
  "TRE", "FYRA", "FEM", "SEX", "SOVA",
  "BÅT", "ZEBRA", "GIRAFF", "MÅNGA", "FÄRGER", "RÖD", "BLÅ", "BRUN", "ROSA", "ORANGE", "SVART", "VIT", "GRÅ", "MAMMA", "PAPPA", "BARN", "HJÄLP", "GRÖN", "LILA", "HUND", "KATT", "HÄST", "SKOLA", "LÄRARE", "BOK", "HUS", "ÄTA", "VATTEN", "DRICKA", "LEKA", "GLAD", "LEDSEN", "NEJ", "FISK", "FISKA", "KÄNGURU", "GUL"]);

export function usesThreeStepSign(word: string, category: string) {
  return category.includes("Teckenspråk Vanliga") && threeStepSigns.has(word.toUpperCase());
}

interface Props { word:string; category:string; visible:boolean; }
export default function SignLanguageCharacter({word,category,visible}:Props) {
 if(visible&&category.includes('Teckenspråk Vanliga')){
 const answer=word.toUpperCase();
 const card=commonSignCards.find(item => item.word === answer);
 const image=wordImages[answer] ?? (card && `/sign-language/words/${card.image}`);
 if(!image)return null;
 if(usesThreeStepSign(word, category))return <ThreeStepSign key={word} src={image} sideInset={answer === "DELFIN" ? 7 : answer === "SJÖSTJÄRNA" ? undefined : 5} mobileSideInset={answer === "DELFIN" ? 0.14 : 0.07} mobileSrc={image.replace("/words/","/").replace(".webp","-mobile.webp")}/>;
 return <ZoomableSignImage key={word} triggerClassName="common-sign-card rounded-xl border-2 border-primary/30 bg-white p-2" data-testid="word-sign-image" src={image} alt="Svenskt ordtecken" className={`common-sign-card-image w-full object-contain${answer === "TACK" || twoStepSigns.has(answer) ? ` common-sign-card-image--tack${answer === "TACK" ? "" : " common-sign-card-image--wide"}` : ""}`} fitWordZoom title={answer==="TACK"?"För L-handen framåt från hakan.":"Svenskt ordtecken"} zoomAlt={answer==="TACK"?"L-handen rör vid hakan och förs framåt.":"Svenskt ordtecken i förstoring"}/>;
 }
 if(!visible||!handAlphabetCell(word)||!category.includes('Teckenspråk Alfabet'))return null;
 return <div className="sign-character pointer-events-auto mx-2 w-44 rounded-xl border-2 border-primary/30 bg-white p-2 sm:w-56"><HandAlphabetLetter letter={word} className="h-44 w-full sm:h-52"/></div>;
}
