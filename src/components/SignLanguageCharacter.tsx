import * as Dialog from '@radix-ui/react-dialog';
import { ArrowRight, Search, X } from 'lucide-react';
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
// Only populate with individually verified, answer-free illustrations.
const verifiedSequences: Readonly<Record<string, readonly string[]>> = {};
function SignSequence({steps}:{steps:readonly string[]}) {
 const renderSteps = () => <div className="common-sign-sequence flex items-center justify-center gap-1 bg-white rounded-xl">
  {steps.map((src,i)=><div key={i} className="flex items-center gap-1 flex-1 min-w-0">
   <div className="relative flex-1 min-w-0 pt-7">
    {steps.length>1&&<span className="absolute top-1 left-1 rounded-full bg-blue-700 text-white w-6 h-6 grid place-items-center font-bold">{i+1}</span>}
    <img src={src} alt={steps.length>1?'Rörelsesteg '+(i+1):'Svenskt ordtecken'} className="block w-full object-contain object-center max-h-[65dvh]"/>
   </div>
   {i<steps.length-1&&<ArrowRight aria-hidden="true" className="shrink-0 w-4 sm:w-7 text-purple-700"/>}
  </div>)}
 </div>;
 return <Dialog.Root><Dialog.Trigger asChild><button type="button" aria-label="Förstora teckenbild" data-testid="word-sign-image" className="relative common-sign-card rounded-xl border-2 border-primary/30 bg-white p-2 pointer-events-auto cursor-zoom-in">{renderSteps()}<Search aria-hidden="true" className="absolute bottom-1 right-1 w-5 h-5 text-slate-700"/></button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay data-testid="sign-image-zoom-overlay" className="fixed inset-0 z-[11000] bg-black/80"/><Dialog.Content data-testid="sign-image-zoom" aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-[11001] w-[min(90vw,64rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-4 pt-12 max-h-[90dvh] overflow-auto"><Dialog.Title className="sr-only">Svenskt ordtecken</Dialog.Title>{renderSteps()}<Dialog.Close asChild><button type="button" aria-label="Stäng förstoring" className="absolute right-2 top-2 rounded-full bg-slate-900 text-white p-2"><X/></button></Dialog.Close></Dialog.Content></Dialog.Portal></Dialog.Root>;
}
interface Props { word:string; category:string; visible:boolean; }
export default function SignLanguageCharacter({word,category,visible}:Props) {
 if(visible&&category.includes('Teckenspråk Vanliga')){
 const answer=word.toUpperCase();
 const steps=verifiedSequences[answer];
 if(steps && steps.length>=1 && steps.length<=3)return <SignSequence key={answer} steps={steps}/>;
 const card=commonSignCards.find(item => item.word === answer);
 const image=wordImages[answer] ?? (card && `/sign-language/words/${card.image}`);
 if(!image)return null;
 return <ZoomableSignImage key={word} triggerClassName="common-sign-card rounded-xl border-2 border-primary/30 bg-white p-2" data-testid="word-sign-image" src={image} alt="Svenskt ordtecken" className="common-sign-card-image mx-auto w-full object-contain object-center" zoomImageClassName="mx-auto max-w-[min(48rem,calc(100vw-3rem))] object-center p-2" title="Svenskt ordtecken" zoomAlt="Svenskt ordtecken i förstoring"/>;
 }
 if(!visible||!handAlphabetCell(word)||!category.includes('Teckenspråk Alfabet'))return null;
 return <div className="sign-character pointer-events-auto mx-2 w-44 rounded-xl border-2 border-primary/30 bg-white p-2 sm:w-56"><HandAlphabetLetter letter={word} className="h-44 w-full sm:h-52"/></div>;
}
