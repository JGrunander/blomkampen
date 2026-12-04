import {useId, type CSSProperties} from 'react';
import {availableFlagCodes} from './LocalFlag';

/** Shared crayon treatment preserves every country's original symbols and colours. */
export default function CrayonFlag({countryCode,style,className,title}:{countryCode:string;style?:CSSProperties;className?:string;title?:string}){
 const id=`crayon-${useId().replace(/:/g,'')}`,code=countryCode.toLowerCase();
 if(!availableFlagCodes.has(code))return <span>{countryCode}</span>;
 const edge='M5 5 L26 3 L49 5 L72 3 L95 5 L96 23 L94 43 L96 60 L73 62 L49 60 L26 62 L4 60 L5 42 L3 24 Z';
 return <svg viewBox="0 0 100 66" role="img" aria-label={title??`Flagga ${countryCode}`} className={className} style={{display:'inline-block',verticalAlign:'middle',flexShrink:0,overflow:'visible',...style}}>
  <title>{title??`Flagga ${countryCode}`}</title>
  <defs>
   <clipPath id={`${id}-clip`}><path d={edge}/></clipPath>
   <filter id={`${id}-wax`} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".65 .32" numOctaves="3" seed="12" result="grain"/>
    <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 2.5 -1.15" result="paper"/>
    <feComposite in="paper" in2="SourceGraphic" operator="in" result="tooth"/>
    <feBlend in="SourceGraphic" in2="tooth" mode="screen"/>
   </filter>
   <pattern id={`${id}-strokes`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(42)"><path d="M1 0V6 M5 4V9" stroke="#fffdf2" strokeWidth=".7" opacity=".38"/></pattern>
  </defs>
  <g clipPath={`url(#${id}-clip)`}>
   <image href={`/flags/${code}.svg`} x="3" y="3" width="94" height="60" preserveAspectRatio="none" filter={`url(#${id}-wax)`}/>
   <path d="M0 0H100V66H0Z" fill={`url(#${id}-strokes)`}/>
  </g>
  <path d={edge} fill="none" stroke="#622778" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="1.6 .9 3 .5"/>
  <path d="M5 6L26 4L49 6L72 4L94 6M5 59L26 61L49 59L73 61L95 59" fill="none" stroke="#622778" strokeWidth=".8" opacity=".65"/>
 </svg>;
}
