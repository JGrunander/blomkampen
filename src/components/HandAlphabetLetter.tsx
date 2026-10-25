import {handAlphabetCell} from '@/content/handAlphabet';
export default function HandAlphabetLetter({letter,showLabel=false,className}:{letter:string;showLabel?:boolean;className?:string}){
 const cell=handAlphabetCell(letter);
 if(!cell)return null;
 const slug=({'Å':'aa','Ä':'ae','Ö':'oe'} as Record<string,string>)[cell.letter]??cell.letter.toLowerCase();
 return <img data-testid="hand-alphabet-letter" data-letter={cell.letter} className={className} src={'/sign-language/alphabet/'+slug+'.png'} width={512} height={512} style={{objectFit:'contain'}} alt={showLabel?'Svenska handalfabetet: '+cell.letter:'Handform ur det svenska handalfabetet'}/>;
}
