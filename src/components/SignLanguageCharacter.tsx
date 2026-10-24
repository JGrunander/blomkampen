import HandAlphabetLetter from './HandAlphabetLetter';
import {handAlphabetCell} from '@/content/handAlphabet';
interface Props { word:string; category:string; visible:boolean; }
export default function SignLanguageCharacter({word,category,visible}:Props) {
 if(!visible||!handAlphabetCell(word)||!category.includes('Teckenspråk Alfabet'))return null;
 return <div className="pointer-events-auto mx-2 w-44 rounded-xl border-2 border-primary/30 bg-white p-2 sm:w-56"><HandAlphabetLetter letter={word} className="h-44 w-full sm:h-52"/></div>;
}
