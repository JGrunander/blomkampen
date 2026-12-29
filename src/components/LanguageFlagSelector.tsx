import {gameText} from '@/content/gameLocale';
import {useState} from 'react';
import {ChevronDown} from 'lucide-react';
import {ICELANDIC_ORDINARY_ACTIVATION} from '@/content/icelandicOrdinaryActivation';
import {languageOptions,languageOption} from '@/content/languages';
import type {ContentLanguage} from '@/content/validation';
import PoleFlag from './PoleFlag';
import CrayonFlag from './CrayonFlag';
import {Button} from './ui/button';
import {Popover,PopoverContent,PopoverTrigger} from './ui/popover';
export type IcelandicLanguageChoice = {selected:boolean;onSelect:()=>void;onlyAvailable?:boolean};

/** Menu language shows a code (SV, ENG): flags only ever mean words or hints. */
const menuCode=(code:string)=>code==='en'?'ENG':code.split('-')[0].toUpperCase();

export default function LanguageFlagSelector({language,onChange,label,available,disabled=false,flagStyle='plain',flagOnly=false,icelandic,launchEdition=false}:{language:ContentLanguage;onChange:(l:ContentLanguage)=>void;label:string;available?:ContentLanguage[];disabled?:boolean;launchEdition?:boolean;flagStyle?:'plain'|'crayon'|'code';flagOnly?:boolean;icelandic?:IcelandicLanguageChoice}){
 const Flag=flagStyle==='crayon'?CrayonFlag:PoleFlag;
 const [open,setOpen]=useState(false),current=icelandic?.selected?ICELANDIC_ORDINARY_ACTIVATION:languageOption(language);
 const baseOptions=icelandic||launchEdition?[...languageOptions,ICELANDIC_ORDINARY_ACTIVATION]:languageOptions;
 const options=launchEdition?[...baseOptions.filter(l=>l.code==='sv'),...baseOptions.filter(l=>l.code==='en'),...baseOptions.filter(l=>l.code!=='sv'&&l.code!=='en')]:baseOptions;
 return <div data-flag-style={flagStyle} data-flag-only={flagOnly||undefined} className="language-flag-selector flex min-w-0 flex-wrap items-center justify-center gap-2"><Popover open={open} onOpenChange={setOpen}><PopoverTrigger asChild><Button style={flagOnly?{backgroundColor:'#e2f0fa',borderColor:'#0b5583',borderWidth:2,color:'#0b5583'}:flagStyle==='crayon'?{backgroundColor:'#e0f3ef',borderColor:'#b0dcd1'}:undefined} disabled={disabled} aria-label={label+' '+current.name} variant="outline" className={flagStyle==='crayon'?'clue-language-trigger min-h-11 rounded-full border border-primary/30 px-3 gap-2':'min-h-11 rounded-full border border-[#ffda78] bg-[#fcf8e9] px-3 gap-1.5 whitespace-nowrap text-[#503952] hover:bg-[#fff2cf] hover:text-[#503952]'}>{!flagOnly&&<span style={{fontSize:flagStyle==='crayon'?'clamp(.875rem, 2.4vw, 1rem)':'clamp(.98rem, 2.7vw, 1.125rem)'}} className={flagStyle==='crayon'?'clue-language-label':'whitespace-nowrap text-[clamp(0.75rem,2.4vw,1.00625rem)] leading-5 font-extrabold uppercase'}>{flagStyle==='crayon'&&<span aria-hidden="true" className="clue-language-symbol">💡</span>}{flagStyle==='crayon'?label:label.replace(/:$/, '')}</span>}{flagStyle==='code'?<span aria-hidden="true" className="text-[1.05rem] font-extrabold leading-5">{menuCode(current.code)}</span>:<Flag countryCode={current.countryCode} title={current.name} style={flagStyle==='crayon'?{width:'1.6rem',height:'1.2rem'}:{width:'1.8rem',height:'1.35rem'}}/>}<span className={current.code==='is'?'whitespace-nowrap':'sr-only'}>{current.name}</span><ChevronDown aria-hidden="true" className={flagStyle==='crayon'?'ml-2 h-4 w-4':'ml-1 h-4 w-4'} strokeWidth={flagStyle==='crayon'?2:3}/></Button></PopoverTrigger><PopoverContent data-language-menu={flagStyle} aria-label={label} align="center" className="z-[9999] max-h-[min(70dvh,520px)] w-64 overflow-y-auto rounded-2xl border-2 border-primary/20 p-3"><p className="mb-2 font-bold">{label}</p><div className="space-y-1">{options.map(l=><Button key={l.code} variant={l.code===current.code?'default':'ghost'} aria-label={l.name} aria-pressed={l.code===current.code} disabled={(launchEdition&&l.code!=='sv'&&l.code!=='en')||icelandic?.onlyAvailable&&available&&l.code!=='is'&&!available.includes(l.code)} className="h-auto min-h-11 w-full justify-start gap-3 whitespace-normal rounded-xl text-left" onClick={()=>{if(l.code==='is')icelandic?.onSelect();else onChange(l.code);setOpen(false);}}>{flagStyle==='code'?<span aria-hidden="true" className="w-10 shrink-0 font-extrabold">{menuCode(l.code)}</span>:<Flag countryCode={l.countryCode} title={l.name} style={flagStyle==='crayon'?{width:'1.7em',height:'1.3em'}:{width:'2.04em',height:'1.56em'}}/>}<span>{l.name}{launchEdition&&l.code!=='sv'&&l.code!=='en'&&<small className="block font-normal">{language==='sv'?'(Kommer)':'(Coming)'}</small>}{available&&l.code!=='is'&&!available.includes(l.code)&&<small className="block font-normal">{gameText(language,'Ledtråd saknas för detta ord','Hint unavailable','Наговештај није доступан')}</small>}</span></Button>)}</div></PopoverContent></Popover></div>;
}


