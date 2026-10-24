import type {CSSProperties} from 'react';
interface Props{countryCode:string;svg?:boolean;style?:CSSProperties;className?:string;title?:string;}
const available=new Set(['se','no','dk','fi','is','fr','es','it','de','gb-eng','cn','jp','in','th','tr','eg','ke','za','ma','us','ca','mx','cu','br','ar','cl','pe','au','nz','gb','rs','kr']);
export default function LocalFlag({countryCode,style,className,title}:Props){const code=countryCode.toLowerCase();if(!available.has(code))return <span>{countryCode}</span>;return <img src={`/flags/${code}.svg`} alt={title??`Flagga ${countryCode}`} title={title} style={{objectFit:'contain',display:'inline-block',...style}} className={className}/>;}
