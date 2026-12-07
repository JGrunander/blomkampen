import ThreeStepSign from "./ThreeStepSign";
import { commonSignCards } from '@/content/media';
import hej from '@/assets/teckensprak/hej_new.png';
import hejda from '@/assets/teckensprak/hejda.png';
import tack from '@/assets/teckensprak/tack.webp';
import snall from '@/assets/teckensprak/snall_new.png';
import forlat from '@/assets/teckensprak/forlat.png';
import ja from '@/assets/teckensprak/ja_new.png';
const wordImages:Record<string,string>={HEJ:hej,HEJDÅ:hejda,TACK:tack,SNÄLL:snall,FÖRLÅT:forlat,JA:ja};
import HandAlphabetLetter, {ZoomableSignImage} from './HandAlphabetLetter';
import {handAlphabetCell} from '@/content/handAlphabet';
interface Props { actionLabel?:string; word:string; category:string; visible:boolean; }
export default function SignLanguageCharacter({word,category,visible,actionLabel}:Props) {
 if(visible&&category.includes('Teckenspråk Vanliga')){
 const action=actionLabel ? <button type="button" className="pointer-events-auto inline-flex min-h-10 items-center rounded-full bg-teal-700 px-3 text-sm font-bold text-white">{actionLabel}</button> : undefined;
 const answer=word.toUpperCase();
 const card=commonSignCards.find(item => item.word === answer);
 const image=wordImages[answer] ?? (card && `/sign-language/words/${card.image}`);
 if(!image)return null;
 if(card && ["blackfisk.webp","sjostjarna.webp"].includes(card.image))return <ThreeStepSign action={action} key={word} src={image} mobileSrc={`/sign-language/${card.image.replace(".webp","-mobile.webp")}`}/>;
 return <ZoomableSignImage action={action} key={word} triggerClassName="common-sign-card rounded-xl border-2 border-primary/30 bg-white p-2" data-testid="word-sign-image" src={image} alt="Svenskt ordtecken" className="common-sign-card-image w-full object-contain" zoomImageClassName="max-w-[min(48rem,calc(100vw-3rem))] p-2" title={answer==="TACK"?"För L-handen framåt från hakan.":"Svenskt ordtecken"} zoomAlt={answer==="TACK"?"L-handen rör vid hakan och förs framåt.":"Svenskt ordtecken i förstoring"}/>;
 }
 if(!visible||!handAlphabetCell(word)||!category.includes('Teckenspråk Alfabet'))return null;
 return <div className="sign-character pointer-events-auto mx-2 w-44 rounded-xl border-2 border-primary/30 bg-white p-2 sm:w-56"><HandAlphabetLetter letter={word} className="h-44 w-full sm:h-52"/></div>;
}
