import {gameText} from '@/content/gameLocale';
import {useState} from 'react';
import {ChevronDown} from 'lucide-react';
import {languageOptions,languageOption} from '@/content/languages';
import type {ContentLanguage} from '@/content/validation';
import {icelandicOrdinaryWiringStatus} from '@/content/icelandicOrdinaryWiring';
import PoleFlag from './PoleFlag';
import CrayonFlag from './CrayonFlag';
import {Button} from './ui/button';
import {Popover,PopoverContent,PopoverTrigger} from './ui/popover';
export type IcelandicMenuAccess = {
 content: Parameters<typeof icelandicOrdinaryWiringStatus>[0];
 review: Parameters<typeof icelandicOrdinaryWiringStatus>[1];
 selected: boolean;
 onSelect: () => void;
};

type LanguageFlagSelectorProps = {
 language: ContentLanguage;
 onChange: (language: ContentLanguage) => void;
 label: string;
 available?: readonly (ContentLanguage | 'is')[];
 disabled?: boolean;
 flagStyle?: 'plain' | 'crayon';
 icelandic?: IcelandicMenuAccess;
};

export default function LanguageFlagSelector({
 language, onChange, label, available, disabled = false, flagStyle = 'plain', icelandic,
}: LanguageFlagSelectorProps){
 const Flag=flagStyle==='crayon'?CrayonFlag:PoleFlag;
 const [open,setOpen]=useState(false);
 const icelandicOption = icelandic && icelandicOrdinaryWiringStatus(icelandic.content, icelandic.review).activeOption;
 const current = icelandic?.selected && icelandicOption ? icelandicOption : languageOption(language);
 const options = icelandicOption ? [...languageOptions, icelandicOption] : languageOptions;

 function select(code: ContentLanguage | 'is') {
  if (code === 'is') {
   if (icelandicOption) icelandic?.onSelect();
  } else {
   onChange(code);
  }
  setOpen(false);
 }
 return <div data-flag-style={flagStyle} className="language-flag-selector flex min-w-0 flex-wrap items-center justify-center gap-2"><Popover open={open} onOpenChange={setOpen}><PopoverTrigger asChild><Button style={flagStyle==='crayon'?{backgroundColor:'#e0f3ef',borderColor:'#b0dcd1'}:undefined} disabled={disabled} aria-label={label+' '+current.name} variant="outline" className={flagStyle==='crayon'?'clue-language-trigger min-h-11 rounded-full border border-primary/30 px-3 gap-2':'min-h-11 rounded-full border border-[#ffda78] bg-[#fcf8e9] px-3 gap-1.5 whitespace-nowrap text-[#503952] hover:bg-[#fff2cf] hover:text-[#503952]'}><span style={{fontSize:flagStyle==='crayon'?'clamp(.875rem, 2.4vw, 1rem)':'clamp(.98rem, 2.7vw, 1.125rem)'}} className={flagStyle==='crayon'?'clue-language-label':'whitespace-nowrap text-[clamp(0.75rem,2.4vw,1.00625rem)] leading-5 font-extrabold uppercase'}>{flagStyle==='crayon'&&<span aria-hidden="true" className="clue-language-symbol">💡</span>}{flagStyle==='crayon'?label:label.replace(/:$/, '')}</span><Flag countryCode={current.countryCode} title={current.name} style={flagStyle==='crayon'?{width:'1.6rem',height:'1.2rem'}:{width:'1.8rem',height:'1.35rem'}}/><span className={current.code==='is'?'whitespace-nowrap':'sr-only'}>{current.name}</span><ChevronDown aria-hidden="true" className={flagStyle==='crayon'?'ml-2 h-4 w-4':'ml-1 h-4 w-4'} strokeWidth={flagStyle==='crayon'?2:3}/></Button></PopoverTrigger><PopoverContent align="center" className="z-[9999] max-h-[min(70dvh,520px)] w-64 overflow-y-auto rounded-2xl border-2 border-primary/20 p-3"><p className="mb-2 font-bold">{label}</p><div className="space-y-1">{options.map(l=><Button key={l.code} variant={l.code===current.code?'default':'ghost'} aria-label={l.name} aria-pressed={l.code===current.code} className="h-auto min-h-11 w-full justify-start gap-3 whitespace-normal rounded-xl text-left" onClick={()=>select(l.code)}><Flag countryCode={l.countryCode} title={l.name} style={flagStyle==='crayon'?{width:'1.7em',height:'1.3em'}:{width:'2.04em',height:'1.56em'}}/><span>{l.name}{available&&!available.includes(l.code)&&<small className="block font-normal">{gameText(language,'Ledtråd saknas för detta ord','Hint unavailable','Наговештај није доступан')}</small>}</span></Button>)}</div></PopoverContent></Popover></div>;
}


