import {useId, type CSSProperties} from 'react';
import {availableFlagCodes} from './LocalFlag';

/**
 * Word-language flag: the same softly waving, illustrated flag on a golden
 * wooden pole for every country code. The flag itself stays sourced from the
 * local country SVG, so detailed emblems and crosses are not redrawn.
 * Clue-language flags use the separate CrayonFlag component.
 */
const fabricOutline='M18 13 C32 7 44 12 56 15 C69 18 77 11 84 14 L87 52 C74 48 66 58 53 54 C40 50 30 51 18 57 Z';

export default function PoleFlag({countryCode,style,className,title}:{countryCode:string;style?:CSSProperties;className?:string;title?:string}) {
  const id=`pole-${useId().replace(/:/g,'')}`,code=countryCode.toLowerCase();
  if(!availableFlagCodes.has(code)) return <span>{countryCode}</span>;

  return <svg data-word-flag="pole" data-flag-design="waving-cartoon" viewBox="0 0 96 70"
    role="img" aria-label={title??`Flagga ${countryCode}`} className={className}
    style={{display:'inline-block',verticalAlign:'middle',flexShrink:0,overflow:'visible',...style}}>
    <title>{title??`Flagga ${countryCode}`}</title>
    <defs>
      <linearGradient id={`${id}-pole`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0" stopColor="#75502c"/>
        <stop offset=".36" stopColor="#e1ab55"/>
        <stop offset=".62" stopColor="#f9cb78"/>
        <stop offset="1" stopColor="#8d5830"/>
      </linearGradient>
      <linearGradient id={`${id}-folds`} x1="0%" y1="0%" x2="100%" y2="16%">
        <stop offset="0" stopColor="#fff" stopOpacity=".32"/>
        <stop offset=".2" stopColor="#fff" stopOpacity=".05"/>
        <stop offset=".42" stopColor="#142047" stopOpacity=".14"/>
        <stop offset=".64" stopColor="#fff" stopOpacity=".23"/>
        <stop offset=".83" stopColor="#142047" stopOpacity=".09"/>
        <stop offset="1" stopColor="#050b2d" stopOpacity=".15"/>
      </linearGradient>
      <clipPath id={`${id}-wave`}><path d={fabricOutline}/></clipPath>
    </defs>
    {/* Warm, rounded flagpole and finial, matching option 2. */}
    <path d="M12 11 L15 65" stroke="#56341f" strokeWidth="7" strokeLinecap="round"/>
    <path d="M12 11 L15 65" stroke={`url(#${id}-pole)`} strokeWidth="4.7" strokeLinecap="round"/>
    <circle cx="11.5" cy="8" r="5.5" fill="#f3b343" stroke="#9b6026" strokeWidth="1.8"/>
    <circle cx="10.1" cy="6.7" r="1.65" fill="#fff3b8" opacity=".9"/>
    {/* The clipping contour and folding glaze give every country's actual flag a fabric wave. */}
    <g clipPath={`url(#${id}-wave)`}>
      <image href={`/flags/${code}.svg`} x="18" y="10" width="69" height="48" preserveAspectRatio="none"/>
      <path d={fabricOutline} fill={`url(#${id}-folds)`}/>
    </g>
    <path d={fabricOutline} fill="none" stroke="#392746" strokeWidth="2.5" strokeLinejoin="round"/>
    <path d="M21 16 C35 11 45 16 56 19 C70 21 77 15 82 17" fill="none"
      stroke="#fff" strokeWidth="1.8" strokeOpacity=".35" strokeLinecap="round"/>
  </svg>;
}
