import {useMemo, useState} from 'react';
import {Check, ChevronDown, X} from 'lucide-react';
import type {ContentLanguage} from '@/content/validation';
import {buildCategoryMenu, categoryMenuText, menuGroupOrder, sameMenuFilter, type MenuOption} from '@/content/categoryMenu';
import type {WordFilter} from '@/utils/wordClassHelper';
import {Popover, PopoverContent, PopoverTrigger} from './ui/popover';
import './GameCategorySelector.css';

type Props={language:ContentLanguage;wordFilter:WordFilter;onWordFilterChange:(f:WordFilter)=>void;toddlerInputMode?:'drag'|'keyboard'|null;onToddlerInputModeChange?:(v:'drag'|'keyboard')=>void};
export default function GameCategorySelector(props:Props){
 // Remount only the picker on a language change, clearing unconfirmed choices.
 return <CategoryPicker key={props.language} {...props}/>;
}
function CategoryPicker({language,wordFilter,onWordFilterChange}:Props){
 const [open,setOpen]=useState(false);
 const [draft,setDraft]=useState<WordFilter>(wordFilter);
 const [multiple,setMultiple]=useState(wordFilter.type==='multi');
 const groups=useMemo(()=>buildCategoryMenu(language),[language]);
 const text=categoryMenuText(language);
 const all:MenuOption={id:'all',label:text.all,filter:{type:'all'}};
 const options=[all,...menuGroupOrder.flatMap(group=>groups[group])];
 const selected=(filter:WordFilter,value:WordFilter=draft)=>value.type==='multi'?value.selections.some(f=>sameMenuFilter(f,filter)):sameMenuFilter(value,filter);
 const label=(filter:WordFilter):string=>filter.type==='multi'?filter.selections.map(f=>label(f)).join(', '):options.find(o=>sameMenuFilter(o.filter,filter))?.label??text.all;
 const changeOpen=(value:boolean)=>{if(value){setDraft(wordFilter);setMultiple(wordFilter.type==='multi');}setOpen(value);};
 const choose=(filter:MenuOption['filter'])=>{
  if(!multiple||filter.type==='all'){setDraft(filter);return;}
  const current=draft.type==='multi'?draft.selections:draft.type==='all'?[]:[draft];
  const next=selected(filter)?current.filter(f=>!sameMenuFilter(f,filter)):[...current,filter];
  setDraft(next.length===0?{type:'all'}:next.length===1?next[0]:{type:'multi',selections:next});
 };
 const card=(option:MenuOption)=><button type="button" key={option.id} className="category-choice" aria-pressed={selected(option.filter)} onClick={()=>choose(option.filter)}><span className="category-choice-copy"><span>{option.label}</span>{option.example&&<small>{option.example}</small>}</span>{selected(option.filter)&&<Check size={17} aria-hidden="true"/>}</button>;
 return <Popover modal open={open} onOpenChange={changeOpen}>
  <PopoverTrigger asChild><button type="button" className="category-picker-trigger"><span>{label(wordFilter)}</span><ChevronDown size={16} aria-hidden="true"/></button></PopoverTrigger>
  <PopoverContent align="center" side="bottom" sideOffset={8} collisionPadding={12} className="category-picker-panel" aria-label={text.title}>
   <div className="category-picker-head"><div><h2>{text.title}</h2><p>{text.subtitle}</p></div><button type="button" className="category-picker-close" aria-label={text.close} onClick={()=>changeOpen(false)}><X size={19}/></button></div>
   <div className="category-picker-scroll">
    <div className="category-picker-all">{card(all)}<label className="category-picker-multiple"><input type="checkbox" checked={multiple} onChange={e=>{setMultiple(e.target.checked);if(!e.target.checked&&draft.type==='multi')setDraft(draft.selections[0]??{type:'all'});}}/>{text.multiple}</label></div>
    {menuGroupOrder.filter(group=>groups[group].length>0).map(group=><details className="category-picker-group" key={group} open={group==='classes'||groups[group].some(o=>selected(o.filter,wordFilter))}>
     <summary>{text[group]}<ChevronDown size={17} aria-hidden="true"/></summary><div className="category-picker-grid">{groups[group].map(card)}</div>
    </details>)}
   </div>
   <div className="category-picker-footer"><span aria-live="polite">{text.selected}: {label(draft)}</span><button type="button" className="category-picker-apply" onClick={()=>{onWordFilterChange(draft);setOpen(false);}}>{text.apply}</button></div>
  </PopoverContent>
 </Popover>;
}
