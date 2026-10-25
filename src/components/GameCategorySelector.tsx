import {useState} from 'react';
import {ChevronDown} from 'lucide-react';
import WordFilterDropdown from './WordFilterDropdown';
import type {ContentLanguage} from '@/content/validation';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {gameText,isLegacyLanguage} from '@/content/gameLocale';
import {getWordClassLabel,type WordFilter,type WordClass} from '@/utils/wordClassHelper';
import {wordMatchesFilter} from '@/utils/wordSelection';
import {Button} from './ui/button';
import {Popover,PopoverContent,PopoverTrigger} from './ui/popover';
type Props={language:ContentLanguage;wordFilter:WordFilter;onWordFilterChange:(f:WordFilter)=>void;toddlerInputMode?:'drag'|'keyboard'|null;onToddlerInputModeChange?:(v:'drag'|'keyboard')=>void};
export default function GameCategorySelector(props:Props){
 const [open,setOpen]=useState(false);
 if(isLegacyLanguage(props.language))return <WordFilterDropdown {...props} language={props.language}/>;
 const {language,wordFilter,onWordFilterChange}=props;
 const words=publishedWords(language);
 const categories=publishedCatalog.categories.filter(c=>words.some(w=>w.categoryIds?.includes(c.id)));
 const title=gameText(language,'Kategorier','Categories','Категорије');
 const all=gameText(language,'Alla','All','Све');
 const options:{label:string;filter:WordFilter}[]=[{label:all,filter:{type:'all'}},...categories.map(c=>({label:c.labels[language],filter:{type:'category' as const,categoryKey:'id:'+c.id}}))];
 const classes:{part:string;key:WordClass}[]=[{part:'noun',key:'substantiv'},{part:'verb',key:'verb'},{part:'adjective',key:'adjektiv'},{part:'tense',key:'tempus'}];
 for(const c of classes)if(words.some(w=>wordMatchesFilter(w,{type:'wordclass',wordClass:c.key})))options.push({label:getWordClassLabel(c.key,language),filter:{type:'wordclass',wordClass:c.key}});
 const selected=(filter:WordFilter)=>wordFilter.type==='multi'?wordFilter.selections.some(f=>JSON.stringify(f)===JSON.stringify(filter)):JSON.stringify(wordFilter)===JSON.stringify(filter);
 const toggle=(filter:WordFilter)=>{if(filter.type==='multi')return;if(filter.type==='all'){onWordFilterChange(filter);setOpen(false);return;}const current=wordFilter.type==='multi'?wordFilter.selections:wordFilter.type==='all'?[]:[wordFilter];const next=selected(filter)?current.filter(f=>JSON.stringify(f)!==JSON.stringify(filter)):[...current,filter];onWordFilterChange(next.length===0?{type:'all'}:next.length===1?next[0]:{type:'multi',selections:next});};
 return <Popover open={open} onOpenChange={setOpen}><PopoverTrigger asChild><Button variant="outline" className="h-auto min-h-11 rounded-full border-2 border-primary/30 gap-2 max-w-[90vw] whitespace-normal">{title}: {options.filter(o=>selected(o.filter)).map(o=>o.label).join(', ')||all}<ChevronDown className="shrink-0 w-4"/></Button></PopoverTrigger><PopoverContent className="max-w-[90vw] max-h-[70vh] overflow-auto rounded-2xl"><p className="font-bold mb-2">{title}</p>{options.map(o=><Button key={o.label} variant={selected(o.filter)?'default':'ghost'} aria-pressed={selected(o.filter)} className="w-full justify-start" onClick={()=>toggle(o.filter)}>{o.label}</Button>)}</PopoverContent></Popover>;
}
