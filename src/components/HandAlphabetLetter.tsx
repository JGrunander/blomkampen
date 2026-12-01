import SignImageZoom from './SignImageZoom';
import {handAlphabetCell} from '@/content/handAlphabet';
export default function HandAlphabetLetter({letter,showLabel=false,className}:{letter:string;showLabel?:boolean;className?:string}){
 const cell=handAlphabetCell(letter);
 if(!cell)return null;
 const slug=({'Å':'aa','Ä':'ae','Ö':'oe'} as Record<string,string>)[cell.letter]??cell.letter.toLowerCase();
 return <SignImageZoom testId="hand-alphabet-letter" letter={cell.letter} imageClassName={className} src={'/sign-language/alphabet/'+slug+'.png'} size={512} title="Svenska handalfabetet" alt={showLabel?'Svenska handalfabetet: '+cell.letter:'Handform ur det svenska handalfabetet'}/>;
}
