import {useId} from 'react';
import {handAlphabetCell} from '@/content/handAlphabet';
export default function HandAlphabetLetter({letter,showLabel=false,className}:{letter:string;showLabel?:boolean;className?:string}){
 const cell=handAlphabetCell(letter),id=useId().replace(/:/g,'');
 if(!cell)return null;
 return <svg data-testid="hand-alphabet-letter" data-letter={cell.letter} className={className} viewBox={[cell.x,cell.y,cell.width,cell.height].join(' ')} role="img" aria-label={showLabel?'Svenska handalfabetet: '+cell.letter:'Handform ur det svenska handalfabetet'}>
  <defs><clipPath id={id}><rect x={cell.x} y={cell.y} width={cell.width} height={cell.height}/></clipPath></defs>
  <g clipPath={'url(#'+id+')'}><image href="/sign-language/swedish-handalphabet-reference.png" x="0" y="0" width="1536" height="1024"/>{!showLabel&&<rect data-testid="hidden-letter-label" x={cell.maskX} y={cell.maskY} width={cell.maskWidth} height={cell.maskHeight} fill="white"/>}</g>
 </svg>;
}
