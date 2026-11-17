import {gameText} from '@/content/gameLocale';
import {useState} from 'react';
import {ChevronDown} from 'lucide-react';
import {languageOptions,languageOption} from '@/content/languages';
import type {ContentLanguage} from '@/content/validation';
import PoleFlag from './PoleFlag';
import CrayonFlag from './CrayonFlag';
import {Button} from './ui/button';
import {Popover,PopoverContent,PopoverTrigger} from './ui/popover';
export default function LanguageFlagSelector({language,onChange,label,available,disabled=false,flagStyle='plain'}:{language:ContentLanguage;onChange:(l:ContentLanguage)=>void;label:string;available?:ContentLanguage[];disabled?:boolean;flagStyle?:'plain'|'crayon'}){
 const Flag=flagStyle==='crayon'?CrayonFlag:PoleFlag;
 const [open,setOpen]=useState(false),current=languageOption(language);
 return <div data-flag-style={flagStyle} className="language-flag-selector flex min-w-0 flex-wrap items-center justify-center gap-2">{flagStyle!=='crayon'&&<span className={flagStyle==='crayon'?'clue-language-label':'text-[1.00625rem] leading-5 font-semibold text-muted-foreground underline'}>{flagStyle==='crayon'&&<span aria-hidden="true" className="clue-language-symbol">💡</span>}{label}</span>}<Popover open={open} onOpenChange={setOpen}><PopoverTrigger asChild><Button style={flagStyle==='crayon'?{backgroundColor:'#e0f3ef',borderColor:'#b0dcd1'}:undefined} disabled={disabled} aria-label={label+' '+current.name} variant="outline" className={flagStyle==='crayon'?'clue-language-trigger min-h-11 rounded-full border border-primary/30 px-3 gap-2':'min-h-11 rounded-full border-2 border-primary/30 px-3'}>{flagStyle==='crayon'&&<span className={flagStyle==='crayon'?'clue-language-label':'text-[1.00625rem] leading-5 font-semibold text-muted-foreground underline'}>{flagStyle==='crayon'&&<span aria-hidden="true" className="clue-language-symbol">💡</span>}{label}</span>}<Flag countryCode={current.countryCode} title={current.name} style={flagStyle==='crayon'?{width:'2em',height:'1.5em'}:{width:'2.5em',height:'1.875em'}}/><span className="sr-only">{current.name}</span><ChevronDown className="ml-2 h-4 w-4"/></Button></PopoverTrigger><PopoverContent align="center" className="z-[9999] max-h-[min(70dvh,520px)] w-64 overflow-y-auto rounded-2xl border-2 border-primary/20 p-3"><p className="mb-2 font-bold">{label}</p><div className="space-y-1">{languageOptions.map(l=><Button key={l.code} variant={l.code===language?'default':'ghost'} aria-label={l.name} aria-pressed={l.code===language} className="h-auto min-h-11 w-full justify-start gap-3 whitespace-normal rounded-xl text-left" onClick={()=>{onChange(l.code);setOpen(false);}}><Flag countryCode={l.countryCode} title={l.name} style={flagStyle==='crayon'?{width:'1.7em',height:'1.3em'}:{width:'2.125em',height:'1.625em'}}/><span>{l.name}{available&&!available.includes(l.code)&&<small className="block font-normal">{gameText(language,'Ledtråd saknas för detta ord','Hint unavailable','Наговештај није доступан')}</small>}</span></Button>)}</div></PopoverContent></Popover></div>;
}


