import {useId, type CSSProperties} from 'react';
import {availableFlagCodes} from './LocalFlag';

/** Word-language flag: a visible pole and clean fabric, distinct from clue crayons. */
export default function PoleFlag({countryCode,style,className,title}:{countryCode:string;style?:CSSProperties;className?:string;title?:string}) {
  const id=`pole-${useId().replace(/:/g,'')}`, code=countryCode.toLowerCase();
  if(!availableFlagCodes.has(code)) return <span>{countryCode}</span>;
  return <svg data-word-flag="pole" viewBox="0 0 90 70" role="img" aria-label={title??`Flagga ${countryCode}`} className={className}
    style={{display:'inline-block',verticalAlign:'middle',flexShrink:0,overflow:'visible',...style}}>
    <title>{title??`Flagga ${countryCode}`}</title>
    <defs><linearGradient id={`${id}-cloth`}><stop offset="0" stopColor="#fff" stopOpacity=".18"/><stop offset=".35" stopColor="#000" stopOpacity=".12"/><stop offset=".68" stopColor="#fff" stopOpacity=".2"/><stop offset="1" stopColor="#000" stopOpacity=".08"/></linearGradient></defs>
    <path d="M10 9L14 65" stroke="#64482f" strokeWidth="4.5" strokeLinecap="round"/>
    <path d="M9.3 10L13.3 64" stroke="#ad8555" strokeWidth="1.3" strokeLinecap="round"/>
    <circle cx="10" cy="8" r="4.2" fill="#a78150" stroke="#64482f" strokeWidth="1.5"/>
    <g transform="translate(13 14) skewY(-6)">
      <image href={`/flags/${code}.svg`} width="69" height="43" preserveAspectRatio="none"/>
      <path d="M0 0H69V43H0Z" fill={`url(#${id}-cloth)`} stroke="#392742" strokeOpacity=".32" strokeWidth=".7"/>
    </g>
  </svg>;
}
