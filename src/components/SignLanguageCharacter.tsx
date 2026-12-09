import ThreeStepSign from "./ThreeStepSign";
import { commonSignCards } from '@/content/media';
import hej from '@/assets/teckensprak/hej_new.png';
import hejda from '@/assets/teckensprak/hejda.png';
import tack from '@/assets/teckensprak/tack-trimmad.png';
import snall from '@/assets/teckensprak/snall_new.png';
import forlat from '@/assets/teckensprak/forlat.png';
import ja from '@/assets/teckensprak/ja_new.png';
const wordImages:Record<string,string>={HEJ:hej,HEJDÅ:hejda,TACK:tack,SNÄLL:snall,FÖRLÅT:forlat,JA:ja};
import HandAlphabetLetter, {ZoomableSignImage} from './HandAlphabetLetter';
import {handAlphabetCell} from '@/content/handAlphabet';
const threeStepSigns = new Set(["BLÄCKFISK", "SJÖSTJÄRNA", "DELFIN"]);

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
 if(card && usesThreeStepSign(word, category))return <ThreeStepSign key={word} src={image} sideInset={answer === "DELFIN" ? 7 : undefined} mobileSideInset={answer === "DELFIN" ? 0.14 : 0.07} mobileSrc={`/sign-language/${card.image.replace(".webp","-mobile.webp")}`}/>;
 return <ZoomableSignImage key={word} triggerClassName="common-sign-card rounded-xl border-2 border-primary/30 bg-white p-2" data-testid="word-sign-image" src={image} alt="Svenskt ordtecken" className={`common-sign-card-image w-full object-contain${answer === "TACK" ? " common-sign-card-image--tack" : ""}`} zoomImageClassName="max-w-[min(48rem,calc(100vw-3rem))] p-2" title={answer==="TACK"?"För L-handen framåt från hakan.":"Svenskt ordtecken"} zoomAlt={answer==="TACK"?"L-handen rör vid hakan och förs framåt.":"Svenskt ordtecken i förstoring"}/>;
 }
 if(!visible||!handAlphabetCell(word)||!category.includes('Teckenspråk Alfabet'))return null;
 return <div className="sign-character pointer-events-auto mx-2 w-44 rounded-xl border-2 border-primary/30 bg-white p-2 sm:w-56"><HandAlphabetLetter letter={word} className="h-44 w-full sm:h-52"/></div>;
}
