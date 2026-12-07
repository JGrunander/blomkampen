import ThreeStepSign from "./ThreeStepSign";
import { Search } from 'lucide-react';
import PortraitSignSequence, { usePortraitSignSequence } from './PortraitSignSequence';
import { commonSignCards } from '@/content/media';
import hej from '@/assets/teckensprak/hej_new.png';
import hejda from '@/assets/teckensprak/hejda.png';
import tack from '@/assets/teckensprak/tack_new.png';
import snall from '@/assets/teckensprak/snall_new.png';
import forlat from '@/assets/teckensprak/forlat.png';
import ja from '@/assets/teckensprak/ja_new.png';
const wordImages:Record<string,string>={HEJ:hej,HEJDÅ:hejda,TACK:tack,SNÄLL:snall,FÖRLÅT:forlat,JA:ja};
import HandAlphabetLetter, {ZoomableSignImage} from './HandAlphabetLetter';
import {handAlphabetCell} from '@/content/handAlphabet';
interface Props { word:string; category:string; visible:boolean; }
export default function SignLanguageCharacter({word,category,visible}:Props) {
 const portrait = usePortraitSignSequence();
 if(visible&&category.includes('Teckenspråk Vanliga')){
 const answer=word.toUpperCase();
 const card=commonSignCards.find(item => item.word === answer);
 const image=wordImages[answer] ?? (card && `/sign-language/words/${card.image}`);
 if(!image)return null;
 // HAV is the existing 1536×864 two-pose composite. These inspected regions
 // include the full pose, its number and any movement arrow, but not the
 // horizontal transition arrow; the portrait component supplies a down arrow.
 if(portrait && card?.image==='hav.webp') return <PortraitSignSequence key={word}
   source={image} sourceWidth={1536} sourceHeight={864} embeddedNumbers
   frames={[{x:80,y:24,width:610,height:804},{x:840,y:24,width:610,height:804}]}
   zoom={<ZoomableSignImage src={image} alt="Svenskt ordtecken" title="Svenskt ordtecken" zoomAlt="Svenskt ordtecken i förstoring"
     triggerClassName="portrait-sign-zoom-button" triggerContent={<Search aria-hidden="true"/>}
     zoomImageClassName="max-w-[min(48rem,calc(100vw-3rem))] p-2"/>}/>;
 if(card && ["blackfisk.webp","sjostjarna.webp"].includes(card.image))return <ThreeStepSign key={word} src={image} mobileSrc={`/sign-language/${card.image.replace(".webp","-mobile.webp")}`}/>;
 return <ZoomableSignImage key={word} triggerClassName="common-sign-card rounded-xl border-2 border-primary/30 bg-white p-2" data-testid="word-sign-image" src={image} alt="Svenskt ordtecken" className="common-sign-card-image w-full object-contain" zoomImageClassName="max-w-[min(48rem,calc(100vw-3rem))] p-2" title="Svenskt ordtecken" zoomAlt="Svenskt ordtecken i förstoring"/>;
 }
 if(!visible||!handAlphabetCell(word)||!category.includes('Teckenspråk Alfabet'))return null;
 return <div className="sign-character pointer-events-auto mx-2 w-44 rounded-xl border-2 border-primary/30 bg-white p-2 sm:w-56"><HandAlphabetLetter letter={word} className="h-44 w-full sm:h-52"/></div>;
}
