import { soundPlayDisplayName } from '@/content/soundPlayDisplayName';
import { localSoundPlay } from "@/content/localSoundPlay";
import CategoryLabel from './CategoryLabel';
import ShareCategories from './ShareCategories';
import {selectionIds, type SharedSignSettings} from '@/utils/categorySharing';
import {Fragment, useId, useMemo, useState} from 'react';
import {ArrowDown, ArrowRight, Check, ChevronDown, Search, X} from 'lucide-react';
import type {ContentLanguage} from '@/content/validation';
import {buildCategoryMenu, categoryMenuText, menuGroupOrder, sameMenuFilter, type MenuOption} from '@/content/categoryMenu';
import type {WordFilter} from '@/utils/wordClassHelper';
import * as Dialog from '@radix-ui/react-dialog';
import {Link} from 'react-router-dom';
import './GameCategorySelector.css';

type Props={signShareDefaults?:SharedSignSettings;reduced?:boolean;soundPlay?:boolean;onSoundPlay?:()=>void;language:ContentLanguage;hintLanguage?:ContentLanguage;wordFilter:WordFilter;onWordFilterChange:(f:WordFilter)=>void;toddlerInputMode?:'drag'|'keyboard'|null;onToddlerInputModeChange?:(v:'drag'|'keyboard')=>void};
export default function GameCategorySelector(props:Props){
 // Remount only the picker on a language change, clearing unconfirmed choices.
 return <CategoryPicker key={props.language} {...props}/>;
}
const shuffleThemes = {type:'category',categoryKey:'shuffle-themes'} as const;

function CategoryPicker({signShareDefaults,reduced = false,soundPlay,onSoundPlay,language,hintLanguage,wordFilter,onWordFilterChange}:Props){
 const [open,setOpen]=useState(false);
 const [query,setQuery]=useState('');
 const [shareOpen,setShareOpen]=useState(false);
 const shareHeadingId = useId();
 const local = localSoundPlay(language);
 const soundPlayName = soundPlayDisplayName(language);
 const soundIcon = local?.icon ?? (language === 'en' ? '🎧' : '');
 const [draftSoundPlay,setDraftSoundPlay]=useState(false);
 const [draft,setDraft]=useState<WordFilter>(wordFilter);
 const [custom,setCustom]=useState(wordFilter.type!=='all'&&!sameMenuFilter(wordFilter,shuffleThemes));
 const groups=useMemo(()=>buildCategoryMenu(language,reduced),[language,reduced]);
 const text=categoryMenuText(language);
 const normalize=(s:string)=>s.normalize('NFKC').toLocaleLowerCase().trim();
 const matches=(o:MenuOption)=>!query.trim()||normalize(o.label+' '+(o.example??'')).includes(normalize(query));
 const searchLabel=language==='sv'?'Sök kategori…':'Search categories…';
 const all:MenuOption={id:'all',label:text.all,example:text.allNotice,filter:{type:'all'}};
 const shuffle= sameMenuFilter(draft,shuffleThemes);
 const options=[all,...menuGroupOrder.flatMap(group=>groups[group])];
 const showSignGroup = !reduced && groups.signs.some(matches);
 const selected=(filter:WordFilter,value:WordFilter=draft)=>value.type==='multi'?value.selections.some(f=>sameMenuFilter(f,filter)):sameMenuFilter(value,filter);
 const label=(filter:WordFilter):string=>sameMenuFilter(filter,shuffleThemes)?text.themeMode:filter.type==='multi'?filter.selections.map(f=>label(f)).join(', '):options.find(o=>sameMenuFilter(o.filter,filter))?.label??text.all;
 const changeOpen=(value:boolean)=>{if(value){setQuery('');setShareOpen(false);setDraftSoundPlay(!!soundPlay);setDraft(wordFilter);setCustom(wordFilter.type!=='all'&&!sameMenuFilter(wordFilter,shuffleThemes));}setOpen(value);};
 const choose=(filter:MenuOption['filter'])=>{
  const isSign = (value: WordFilter) => groups.signs.some(option => sameMenuFilter(option.filter,value));
  if (isSign(filter)) {
   if (filter.type !== 'category') return;
   setDraftSoundPlay(false);
   const current = draft.type === 'multi' ? draft.selections.filter(isSign) : draft.type === 'category' && isSign(draft) ? [draft] : [];
   const next = selected(filter) ? current.filter(value => !sameMenuFilter(value,filter)) : [...current,filter];
   setCustom(next.length > 0);
   setDraft(next.length === 0 ? {type:'all'} : next.length === 1 ? next[0] : {type:'multi',selections:next});
   return;
  }
  if (isSign(draft) || draft.type === 'multi' && draft.selections.some(isSign)) {
   setCustom(filter.type !== 'all');
   setDraft(filter);
   return;
  }
  const separate = (value: WordFilter) => ([...groups.early,...groups.gymnasium]).some(option=>sameMenuFilter(option.filter,value));
  if(separate(filter)||separate(draft)){setDraft(filter);return;}
  if(filter.type==='all'){setCustom(false);setDraft(filter);return;}
  const current=draft.type==='multi'?draft.selections:draft.type==='all'?[]:[draft];
  const next=selected(filter)?current.filter(f=>!sameMenuFilter(f,filter)):[...current,filter];
  setDraft(next.length===0?{type:'all'}:next.length===1?next[0]:{type:'multi',selections:next});
 };
 const card=(option:MenuOption)=><CategoryChoice key={option.id} option={option} selected={selected(option.filter)} onChoose={()=>choose(option.filter)} />;
 return <Dialog.Root open={open} onOpenChange={changeOpen}>
  <Dialog.Trigger asChild><button type="button" className="category-picker-trigger"><span>{soundPlay && soundIcon && <span className="bornholm-category-icon" aria-hidden="true">{soundIcon}</span>}<CategoryLabel label={soundPlay ? soundPlayName : label(wordFilter)} categoryKey={wordFilter.type==='category'?wordFilter.categoryKey:undefined}/></span><ChevronDown size={16} aria-hidden="true"/></button></Dialog.Trigger>
  <Dialog.Portal>
   <Dialog.Content className="category-picker-panel" style={{position: "fixed", inset: 0, margin: "auto", height: "fit-content"}}>
   <div className="category-picker-head"><div><Dialog.Title>{text.title}</Dialog.Title><Dialog.Description className={reduced ? 'sr-only' : undefined}>{reduced ? text.title : text.subtitle}</Dialog.Description></div><button type="button" className="category-picker-close" aria-label={text.close} onClick={()=>changeOpen(false)}><X size={19}/></button></div>
   <div className="category-picker-scroll">
    <div className="category-picker-all" role="radiogroup" aria-label={text.title}>{[...(onSoundPlay?[{id:'sound',active:draftSoundPlay,title:soundIcon ? soundIcon+' '+soundPlayName : soundPlayName,notice:local?.ui[5] ?? (language==='en'?'Listen and choose the matching picture.':'Lyssna och välj bilden som passar.'),activate:()=>{setDraftSoundPlay(true);setCustom(false);}}]:[]), {id:'all',active:!draftSoundPlay&&!custom&&!shuffle,title:text.all,notice:text.allNotice,activate:()=>{setDraftSoundPlay(false);setCustom(false);setDraft({type:'all'});}}, ...(!reduced ? [{active:!draftSoundPlay&&shuffle,title:text.themeMode,notice:text.themeNotice,activate:()=>{setDraftSoundPlay(false);setCustom(false);setDraft(shuffleThemes);}}] : []), {id:'custom',active:!draftSoundPlay&&custom,title:reduced && language === 'sv' ? 'Välj en kategori inom Alla ord' : text.multiple,notice:reduced && language === 'sv' ? 'Träna på en eller flera kategorier av vanliga ord.' : text.trainingNotice,activate:()=>{setDraftSoundPlay(false);if(!custom)setDraft({type:'all'});setCustom(true);}}].map((mode,index)=>{
     const categoryOption = reduced && 'id' in mode && mode.id === 'custom';
     return <Fragment key={index}>{("id" in mode && (mode.id==="sound" || mode.id==="all")) && <h3 style={{fontSize:"0.875rem",fontWeight:600,marginTop:index?12:0,marginBottom:4}}>{( ({sv:["Under 7 år","Över 7 år"],en:["Under 7 years","Over 7 years"],sr:["Млађи од 7 година","Старији од 7 година"],de:["Unter 7 Jahren","Über 7 Jahren"],es:["Menores de 7 años","Mayores de 7 años"],fr:["Moins de 7 ans","Plus de 7 ans"],fi:["Alle 7 vuotta","Yli 7 vuotta"],no:["Under 7 år","Over 7 år"],da:["Under 7 år","Over 7 år"],is:["Undir 7 ára","Yfir 7 ára"],it:["Sotto i 7 anni","Sopra i 7 anni"],uk:["До 7 років","Старше 7 років"],"zh-Hans":["7岁以下","7岁以上"],ja:["7歳未満","7歳以上"],ko:["7세 미만","7세 이상"]} as Record<string,string[]>)[language] ?? ["Under 7 years","Over 7 years"] )[mode.id==="sound"?0:1]}</h3>}<button type="button" role="radio" aria-checked={mode.active} onClick={mode.activate} className="category-choice" style={{width:reduced && 'id' in mode && mode.id==='custom' ? 'calc(100% - 1.25rem)' : '100%',marginInlineStart:reduced && 'id' in mode && mode.id==='custom' ? '1.25rem' : undefined,marginTop:index?10:0,padding:14,borderWidth:2,borderColor:mode.active?'hsl(var(--category-accent))':'hsl(var(--border))',background:mode.active?'hsl(var(--category-accent))':'hsl(var(--card))',color:mode.active?'hsl(var(--category-on-accent))':'hsl(var(--foreground))'}}><span style={{display:'flex',gap:12,alignItems:'center'}}><span aria-hidden="true" style={{width:22,height:22,border:'2px solid currentColor',borderRadius:categoryOption ? 4 : '50%',display:'grid',placeItems:'center',flexShrink:0}}>{mode.active && (categoryOption ? <ArrowDown size={16} strokeWidth={2.5} color="currentColor" style={{color:'inherit'}} /> : <span style={{width:10,height:10,borderRadius:'50%',background:'currentColor'}}/>)}</span><span className="category-choice-copy"><strong>{mode.title}</strong><small style={{color:'inherit',opacity:.9}}>{mode.notice}</small></span></span></button>
     {!reduced&&"id" in mode&&mode.id==='all'&&!draftSoundPlay&&!custom&&draft.type==='all'&&<label className="category-picker-include-themes">
     <input type="checkbox" checked={!!draft.includeThemes} onChange={event=>setDraft({type:'all',includeThemes:event.target.checked})}/>
     {text.includeThemes}
    </label>}
    </Fragment>;
    })}</div>
    {reduced && (
      <div className="category-picker-all">
        <Link to="/dela/teckensprak" className="category-choice" onClick={() => changeOpen(false)}>
          <strong>{text.signs}</strong>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    )}
    {!reduced&&(groups.early.length>0||groups.gymnasium.length>0)&&<aside className="mx-4 mb-3 rounded-xl border border-border bg-card px-3 py-2 text-sm">
     <strong>{text.separateHeading}</strong>
     <ul className="mt-1 list-disc space-y-1 pl-5">
      {groups.early.length>0&&<li>{text.early} (Babblarna)</li>}
      {groups.gymnasium.map(option=><li key={option.id}>{option.label} ({text.gymnasium})</li>)}
     </ul>
    </aside>}
    {custom&&<label className="category-picker-search"><Search size={18} aria-hidden="true"/><input type="search" aria-label={searchLabel} placeholder={searchLabel} value={query} onChange={e=>setQuery(e.target.value)}/></label>}
    {custom&&query.trim()&&!showSignGroup&&!menuGroupOrder.some(group=>group!=='signs'&&groups[group].some(matches))&&<p className="category-picker-empty">{language==='sv'?'Inga kategorier hittades.':'No categories found.'}</p>}
    {custom&&menuGroupOrder.filter(group=>groups[group].some(matches) && group!=='signs').map(group=><details className="category-picker-group" key={group} open={!!query.trim()||group==='classes'||groups[group].some(o=>selected(o.filter,wordFilter))}>
     <summary>{text[group]}<ChevronDown size={17} aria-hidden="true"/></summary>{group==='stories'?<>{(['film','tv'] as const).map(section=><section key={section}><h3 className="px-4 pt-3 font-bold">{text[section]}</h3><div className="category-picker-grid">{groups.stories.filter(o=>o.section===section&&matches(o)).map(card)}{!groups.stories.some(o=>o.section===section)&&<small>{text.soon}</small>}</div></section>)}</>:<div className="category-picker-grid">{groups[group].filter(matches).map(card)}</div>}
    </details>)}
    {showSignGroup && <section className="category-picker-all mt-3" aria-label={text.signs}>
      <h3 className="mb-1 text-sm font-semibold">{text.signs}</h3>
      <div className="category-picker-grid">{groups.signs.filter(matches).map(card)}</div>
    </section>}
   </div>
   <div className="category-picker-footer" data-share-open={shareOpen}>
    <div className="category-picker-selection" aria-live="polite"><span>{text.selected}:</span><div className="category-picker-chips">{draftSoundPlay&&<span className="category-picker-chip">{soundPlayName}</span>}{(draftSoundPlay?[]:custom&&draft.type==='all'?[]:draft.type==='multi'?draft.selections:[draft]).map(filter=><button type="button" key={label(filter)} className="category-picker-chip" onClick={()=>draft.type==='multi'?choose(filter):setDraft({type:'all'})} aria-label={text.remove+': '+label(filter)}><CategoryLabel label={label(filter)} categoryKey={filter.type==='category'?filter.categoryKey:undefined}/>{filter.type!=='all'&&<X size={15} aria-hidden="true"/>}</button>)}</div></div>
    <button type="button" className="category-picker-apply" disabled={custom&&draft.type==='all'} style={{background:"#00796b",color:"#fff",fontWeight:700,opacity:custom&&draft.type==='all'?.5:1}} onClick={()=>{if(draftSoundPlay){onSoundPlay?.();}else{onWordFilterChange(draft);}setOpen(false);}}>{draftSoundPlay?soundPlayName:custom&&draft.type==='all'?text.multiple:draft.type==='category'&&draft.categoryKey==='Babblarna'?text.start:draft.type==='multi'?text.apply:shuffle?text.themeMode:text.train+' '+label(draft)}<ArrowRight size={20} aria-hidden="true"/></button>
    {!draftSoundPlay&&<section aria-labelledby={shareHeadingId} className="mt-2 grid min-w-0 gap-3 rounded-2xl border border-[#dcc6ec] bg-[#f7effb] p-3 dark:border-purple-800 dark:bg-purple-950">
     <button type="button" id={shareHeadingId} className="category-share-toggle" aria-expanded={shareOpen} onClick={()=>setShareOpen(v=>!v)}>{language === 'sv' ? 'Dela övningen' : 'Share the exercise'}<ChevronDown size={18}/></button><div hidden={!shareOpen}>
     <ShareCategories signDefaults={signShareDefaults} key={JSON.stringify(draft)} language={language} support={hintLanguage??language} ids={selectionIds(draft,options)} destinationPath={reduced ? '/dela' : undefined} label={label(draft)} disabled={custom&&draft.type==='all'}/></div>
    </section>}
   </div>
   </Dialog.Content>
  </Dialog.Portal>
 </Dialog.Root>;
}




export function CategoryChoice({ option, selected, onChoose }: {
 option: MenuOption;
 selected: boolean;
 onChoose: () => void;
}) {
 return <button type="button" className="category-choice" aria-pressed={selected} onClick={onChoose}>
  <span className="category-choice-copy">
   <span><CategoryLabel label={option.label} categoryKey={option.filter.type==='category'?option.filter.categoryKey:undefined}/></span>
   {option.example && <small>{option.example}</small>}
  </span>
  {selected && <Check size={17} aria-hidden="true"/>}
 </button>;
}
