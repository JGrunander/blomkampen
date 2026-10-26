import {Dialog,DialogTrigger,DialogContent,DialogTitle} from './ui/dialog';
import hej from '@/assets/teckensprak/hej_new.png';
import hejda from '@/assets/teckensprak/hejda.png';
import tack from '@/assets/teckensprak/tack_new.png';
import snall from '@/assets/teckensprak/snall_new.png';
import forlat from '@/assets/teckensprak/forlat.png';
import ja from '@/assets/teckensprak/ja_new.png';
const wordImages:Record<string,string>={HEJ:hej,HEJDÅ:hejda,TACK:tack,SNÄLL:snall,FÖRLÅT:forlat,JA:ja};
import HandAlphabetLetter from './HandAlphabetLetter';
import {handAlphabetCell} from '@/content/handAlphabet';
interface Props { word:string; category:string; visible:boolean; }
export default function SignLanguageCharacter({word,category,visible}:Props) {
 if(visible&&category.includes('Teckenspråk Vanliga')){
 const image=wordImages[word.toUpperCase()];
 if(!image)return null;
 return <Dialog><DialogTrigger asChild><button type="button" aria-label="Förstora teckenbild" className="sign-character pointer-events-auto mx-2 rounded-xl border-2 border-primary/30 bg-white p-2"><img data-testid="word-sign-image" src={image} alt="Svenskt ordtecken" className="h-36 w-36 sm:h-48 sm:w-48 object-contain"/></button></DialogTrigger><DialogContent className="max-w-lg"><DialogTitle>Svenskt ordtecken</DialogTitle><img src={image} alt="Svenskt ordtecken i förstoring" className="max-h-[75vh] w-full object-contain"/></DialogContent></Dialog>;
 }
 if(!visible||!handAlphabetCell(word)||!category.includes('Teckenspråk Alfabet'))return null;
 return <div className="sign-character pointer-events-auto mx-2 w-44 rounded-xl border-2 border-primary/30 bg-white p-2 sm:w-56"><HandAlphabetLetter letter={word} className="h-44 w-full sm:h-52"/></div>;
}
