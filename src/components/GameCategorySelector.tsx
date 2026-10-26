import {useMemo, useState} from 'react';
import {ArrowRight, Check, ChevronDown, X} from 'lucide-react';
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
 const groups=useMemo(()=>buildCategoryMenu(language),[language]);
 const text=categoryMenuText(language);
 const all:MenuOption={id:'all',label:text.all,example:text.allNotice,filter:{type:'all'}};
 const options=[all,...menuGroupOrder.flatMap(group=>groups[group])];
 const selected=(filter:WordFilter,value:WordFilter=draft)=>value.type==='multi'?value.selections.some(f=>sameMenuFilter(f,filter)):sameMenuFilter(value,filter);
 const label=(filter:WordFilter):string=>filter.type==='multi'?filter.selections.map(f=>label(f)).join(', '):options.find(o=>sameMenuFilter(o.filter,filter))?.label??text.all;
 const changeOpen=(value:boolean)=>{if(value){setDraft(wordFilter);}setOpen(value);};
 const choose=(filter:MenuOption['filter'])=>{
  if(filter.type==='category'&&filter.categoryKey==='Babblarna'){setDraft(filter);return;}
  if(draft.type==='category'&&draft.categoryKey==='Babblarna'){setDraft(filter);return;}
  if(filter.type==='all'){setDraft(filter);return;}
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
    <div className="category-picker-all">{card(all)}<div className="category-picker-guidance"><Check size={21} aria-hidden="true"/><div><strong>{text.multiple}</strong><p>{text.trainingNotice}</p></div></div></div>
    {menuGroupOrder.filter(group=>group!=='early'&&(groups[group].length>0||group==='stories'&&groups.early.length>0)).map(group=><details className="category-picker-group" key={group} open={group==='classes'||group==='stories'&&groups.early.some(o=>selected(o.filter,wordFilter))||groups[group].some(o=>selected(o.filter,wordFilter))}>
     <summary>{text[group]}<ChevronDown size={17} aria-hidden="true"/></summary>{group==='stories'?<>{(['film','tv','music'] as const).map(section=><section key={section}><h3 className="px-4 pt-3 font-bold">{text[section]}</h3><div className="category-picker-grid">{groups.stories.filter(o=>o.section===section).map(card)}{!groups.stories.some(o=>o.section===section)&&<small>{text.soon}</small>}</div></section>)}{groups.early.length>0&&<section><h3 className="px-4 pt-3 font-bold">{text.early}</h3><div className="category-picker-grid">{groups.early.map(card)}</div></section>}</>:<div className="category-picker-grid">{groups[group].map(card)}</div>}
    </details>)}
   </div>
   <div className="category-picker-footer">
    <div className="category-picker-selection" aria-live="polite"><span>{text.selected}:</span><div className="category-picker-chips">{(draft.type==='multi'?draft.selections:[draft]).map(filter=><button type="button" key={label(filter)} className="category-picker-chip" onClick={()=>draft.type==='multi'?choose(filter):setDraft({type:'all'})} aria-label={text.remove+': '+label(filter)}>{label(filter)}{filter.type!=='all'&&<X size={15} aria-hidden="true"/>}</button>)}</div></div>
    <button type="button" className="category-picker-apply" onClick={()=>{onWordFilterChange(draft);setOpen(false);}}>{draft.type==='category'&&draft.categoryKey==='Babblarna'?text.start:draft.type==='multi'?text.apply:text.train+' '+label(draft)}<ArrowRight size={20} aria-hidden="true"/></button>
   </div>
  </PopoverContent>
 </Popover>;
}

