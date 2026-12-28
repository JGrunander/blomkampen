import { gameTitles } from '@/content/gameLocale';
import { beginnerWords } from '@/content/beginnerWords';
import { hasCommonExpressions } from '@/content/commonExpressions';
import { soundPlayDisplayName } from '@/content/soundPlayDisplayName';
import { localSoundPlay } from "@/content/localSoundPlay";
import CategoryLabel from './CategoryLabel';
import {soundCategoryOptions, soundCategorySelectionKey, type SoundCategorySelection} from './SoundPlayModePicker';
import ShareCategories, {ShareSoundPlay} from './ShareCategories';
import {selectionIds, type SharedSignSettings} from '@/utils/categorySharing';
import {Fragment, useId, useMemo, useState} from 'react';
import {ArrowDown, ArrowRight, Check, ChevronDown, Puzzle, Search, X} from 'lucide-react';
import type {ContentLanguage} from '@/content/validation';
import {buildCategoryMenu, categoryMenuText, menuGroupOrder, sameMenuFilter, type MenuOption} from '@/content/categoryMenu';
import type {WordFilter} from '@/utils/wordClassHelper';
import * as Dialog from '@radix-ui/react-dialog';
import './GameCategorySelector.css';
import './GameMenu.css';

type Props={/** From teacher mode: the same choices, but only for sharing. */teacherShare?:{onClose:()=>void};signShareDefaults?:SharedSignSettings;reduced?:boolean;sharePath?:string;soundPlay?:boolean;beginnerActive?:boolean;expressionsActive?:boolean;onSoundPlay?:()=>void;onSoundCategories?:(selections:SoundCategorySelection[])=>void;soundCategories?:readonly SoundCategorySelection[];language:ContentLanguage;uiLanguage?:ContentLanguage;hintLanguage?:ContentLanguage;wordFilter:WordFilter;onWordFilterChange:(f:WordFilter)=>void;toddlerInputMode?:'drag'|'keyboard'|null;onToddlerInputModeChange?:(v:'drag'|'keyboard')=>void};
/** One choice in the list. `young` belongs to the column for children under seven. */
type Mode = {id?:string;young?:boolean;active:boolean;title:string;notice:string;activate:()=>void};

export default function GameCategorySelector(props:Props){
 // Remount only the picker on a language change, clearing unconfirmed choices.
 return <CategoryPicker key={props.language+(props.uiLanguage??"")} {...props}/>;
}
const soundModeColors = {background:'#ffead8', border:'#dba77d', activeBorder:'#9f552d', text:'#5b321e'};
const expressionModeColors = {background:'#dff5ec', border:'#1f8a63', activeBorder:'#0c5a3d', text:'#0c3b2b'};
const beginnerModeColors = {background:'#fff2c3', border:'#ad791e', activeBorder:'#75460b', text:'#4e2c13'};
const wordModeColors = {background:'#eee1fa', border:'#bb9ad3', activeBorder:'#7844a0', text:'#4c3066'};

const shuffleThemes = {type:'category',categoryKey:'shuffle-themes'} as const;

function CategoryPicker({teacherShare,signShareDefaults,reduced = false,sharePath,soundPlay,beginnerActive,expressionsActive,onSoundPlay,onSoundCategories,soundCategories,language:words,uiLanguage:language=words,hintLanguage,wordFilter,onWordFilterChange}:Props){
 const [open,setOpen]=useState(!!teacherShare);
 const [query,setQuery]=useState('');
 const [soundQuery,setSoundQuery]=useState('');
 const [shareOpen,setShareOpen]=useState(!!teacherShare);
 const shareHeadingId = useId();
 const beginnerDescriptionId = useId();
 const local = localSoundPlay(language);
 const soundPlayName = soundPlayDisplayName(language);
 const ageLabels = ({sv:["Under 7 år","7 år och uppåt"],en:["Under 7 years","Over 7 years"],sr:["Млађи од 7 година","Старији од 7 година"],de:["Unter 7 Jahren","Über 7 Jahren"],es:["Menores de 7 años","Mayores de 7 años"],fr:["Moins de 7 ans","Plus de 7 ans"],fi:["Alle 7 vuotta","Yli 7 vuotta"],no:["Under 7 år","Over 7 år"],da:["Under 7 år","Over 7 år"],is:["Undir 7 ára","Yfir 7 ára"],it:["Sotto i 7 anni","Sopra i 7 anni"],uk:["До 7 років","Старше 7 років"],"zh-Hans":["7岁以下","7岁以上"],ja:["7歳未満","7歳以上"],ko:["7세 미만","7세 이상"]} as Record<string,string[]>)[language] ?? ["Under 7 years","Over 7 years"];
 const beginnerLabel = language === 'sv' ? 'Blomkampen för nybörjare' : 'Bloombattle for beginners';
 const beginnerStartLabel = language === 'sv' ? 'Starta Blomkampen för nybörjare' : 'Start Bloombattle for beginners';
 const menuLabels = language === 'sv' ? {game:'Spel',words:'Ord'} : {game:'Game',words:'Words'};
 const showBeginner = !!onSoundCategories && beginnerWords[words]?.length === 50;
 const showExpressions = !!onSoundCategories && hasCommonExpressions(words);
 const expressionsLabel = language === 'sv' ? 'Vanliga uttryck' : 'Common phrases';
 const [draftExpressions,setDraftExpressions]=useState(false);
 const [draftBeginner,setDraftBeginner]=useState(false);
 const [draftSoundPlay,setDraftSoundPlay]=useState(false);
 const [draftSoundCustom,setDraftSoundCustom]=useState(false);
 const [draftSoundCategories,setDraftSoundCategories]=useState<SoundCategorySelection[]>([]);
 const soundOptions=onSoundCategories?soundCategoryOptions(words,language):[];
 const soundCustomLabel=({sv:'Välj en kategori inom Språklekar',en:'Choose a category in Language Play',fi:'Valitse äänileikkien luokka',nb:'Velg en kategori i språklekene',da:'Vælg en kategori i sproglege',de:'Wähle eine Kategorie der Sprachspiele',es:'Elige una categoría de juegos de sonidos',fr:'Choisir une catégorie de jeux de langage',sr:'Изабери категорију језичких игара','zh-Hans':'选择语言游戏类别',ja:'ことばあそびのカテゴリーをえらぶ',ko:'언어 놀이의 범주 고르기'} as Record<ContentLanguage,string>)[language];
 const toggleSound=(selection:SoundCategorySelection)=>setDraftSoundCategories(current=>current.some(c=>soundCategorySelectionKey(c)===soundCategorySelectionKey(selection))?current.filter(c=>soundCategorySelectionKey(c)!==soundCategorySelectionKey(selection)):[...current,{mode:selection.mode,...(selection.categoryId?{categoryId:selection.categoryId}:{})}]);
 const [draft,setDraft]=useState<WordFilter>(wordFilter);
 const [custom,setCustom]=useState(wordFilter.type!=='all'&&!sameMenuFilter(wordFilter,shuffleThemes));
 const groups=useMemo(()=>buildCategoryMenu(words,reduced,language),[words,language,reduced]);
 const text=categoryMenuText(language);
 const normalize=(s:string)=>s.normalize('NFKC').toLocaleLowerCase().trim();
 const matches=(o:MenuOption)=>!query.trim()||normalize(o.label+' '+(o.example??'')).includes(normalize(query));
 const searchLabel=language==='sv'?'Sök kategori…':'Search categories…';
 const all:MenuOption={id:'all',label:text.all,example:text.allNotice,filter:{type:'all'}};
 const shuffle= sameMenuFilter(draft,shuffleThemes);
 const options=[all,...menuGroupOrder.flatMap(group=>groups[group])];
 const showSignGroup = groups.signs.some(matches);
 const selected=(filter:WordFilter,value:WordFilter=draft)=>value.type==='multi'?value.selections.some(f=>sameMenuFilter(f,filter)):sameMenuFilter(value,filter);
 const label=(filter:WordFilter):string=>sameMenuFilter(filter,shuffleThemes)?text.themeMode:filter.type==='multi'?filter.selections.map(f=>label(f)).join(', '):options.find(o=>sameMenuFilter(o.filter,filter))?.label??text.all;
 const changeOpen=(value:boolean)=>{if(value){setQuery('');setSoundQuery('');setShareOpen(false);setDraftSoundPlay(!!soundPlay);setDraftBeginner(showBeginner&&!!beginnerActive);setDraftExpressions(showExpressions&&!!expressionsActive);setDraftSoundCustom(!!soundPlay&&!!soundCategories?.length);setDraftSoundCategories(soundPlay?[...(soundCategories??[])]:[]);setDraft(wordFilter);setCustom(!soundPlay&&wordFilter.type!=='all'&&!sameMenuFilter(wordFilter,shuffleThemes));}setOpen(value);if(!value)teacherShare?.onClose();};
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
 const renderCategorySearch=(value:string,onChange:(value:string)=>void)=>(
  <label className="category-picker-search">
   <Search size={18} aria-hidden="true"/>
   <input type="search" aria-label={searchLabel} placeholder={searchLabel} value={value} onChange={event=>onChange(event.target.value)}/>
  </label>
 );
 const visibleSoundOptions=soundOptions.filter(option=>normalize(option.label).includes(normalize(soundQuery)));
 const soundCategoryGrid=draftSoundPlay&&draftSoundCustom&&(
  <div className="mt-3">
   {renderCategorySearch(soundQuery,setSoundQuery)}
   <div className="category-picker-grid" role="group" aria-label={soundCustomLabel}>
    {visibleSoundOptions.map(option=>{
     const key=soundCategorySelectionKey(option);
     const selected=draftSoundCategories.some(category=>soundCategorySelectionKey(category)===key);
     return (
      <button type="button" className="category-choice" key={key} aria-pressed={selected} onClick={()=>toggleSound(option)}>
       <span className="category-choice-copy text-base font-bold">{option.label}</span>
       {selected&&<Check size={17} aria-hidden="true"/>}
      </button>
     );
    })}
   </div>
  </div>
 );
 const sharedSounds:SoundCategorySelection[]=draftExpressions?[{mode:'expressions'}]:draftBeginner?[{mode:'beginner'}]:draftSoundCustom?draftSoundCategories:[];
 const sharedSoundLabel=draftExpressions?expressionsLabel:draftBeginner?beginnerLabel:draftSoundCustom&&draftSoundCategories.length?draftSoundCategories.map(c=>soundOptions.find(o=>soundCategorySelectionKey(o)===soundCategorySelectionKey(c))?.label).filter(Boolean).join(', '):soundPlayName;
 const signGroup = showSignGroup && (
   <section className="category-picker-all category-picker-signs mt-3" aria-label={text.signs}>
      <h3 className="mb-1 text-base font-bold">{text.signs}</h3>
      <div className="category-picker-grid">{groups.signs.filter(matches).map(card)}</div>
    </section>
 );
 const signsBesideChoices = !custom || groups.signs.some(option => selected(option.filter));
 const modes: Mode[] = [...(onSoundPlay?[{id:'sound',young:true,active:draftSoundPlay&&!draftSoundCustom&&!draftBeginner&&!draftExpressions,title:soundPlayName,notice:local?.ui[5] ?? (language==='en'?'Listen and choose the matching picture.':'Lyssna och välj bilden som passar.'),activate:()=>{setDraftSoundPlay(true);setDraftSoundCustom(false);setDraftBeginner(false);setDraftExpressions(false);setCustom(false);}}]:[]), ...(onSoundCategories&&soundOptions.length?[{id:'sound-custom',young:true,active:draftSoundPlay&&draftSoundCustom,title:soundCustomLabel,notice:'',activate:()=>{setDraftSoundPlay(true);setDraftSoundCustom(true);setDraftBeginner(false);setDraftExpressions(false);setCustom(false);}}]:[]), ...(showExpressions ? [{id:'expressions',young:true,active:draftSoundPlay&&draftExpressions,title:expressionsLabel,notice:language === 'sv' ? 'Fraser man använder varje dag' : 'Phrases for every day',activate:()=>{setDraftSoundPlay(true);setDraftSoundCustom(false);setDraftBeginner(false);setDraftExpressions(true);setCustom(false);}}] : []), ...(showBeginner ? [{id:'beginner',young:true,active:draftSoundPlay&&draftBeginner,title:beginnerLabel,notice:language === 'sv' ? 'Ord med tre bokstäver' : 'Three-letter words',activate:()=>{setDraftSoundPlay(true);setDraftSoundCustom(false);setDraftBeginner(true);setDraftExpressions(false);setCustom(false);}}] : []), {id:'all',active:!draftSoundPlay&&!custom&&!shuffle,title:text.all,notice:text.allNotice,activate:()=>{setDraftSoundPlay(false);setCustom(false);setDraft({type:'all'});}}, ...(!reduced ? [{active:!draftSoundPlay&&shuffle,title:text.themeMode,notice:text.themeNotice,activate:()=>{setDraftSoundPlay(false);setCustom(false);setDraft(shuffleThemes);}}] : []), {id:'custom',active:!draftSoundPlay&&custom,title:reduced && language === 'sv' ? 'Välj en kategori inom Alla ord' : text.multiple,notice:reduced && language === 'sv' ? 'Träna på en eller flera kategorier av vanliga ord.' : text.trainingNotice,activate:()=>{setDraftSoundPlay(false);if(!custom)setDraft({type:'all'});setCustom(true);}}];
 const renderMode=(mode: Mode,index: number)=>{
     const soundOption = 'id' in mode && mode.id === 'sound-custom';
     const modeId = 'id' in mode ? mode.id : undefined;
     const beginnerOption = modeId === 'beginner';
     const expressionOption = modeId === 'expressions';
     const separate = beginnerOption || expressionOption;
     const descriptionId = beginnerDescriptionId + modeId;
     const colors = expressionOption ? expressionModeColors : beginnerOption ? beginnerModeColors : modeId === 'sound' || modeId === 'sound-custom' ? soundModeColors
      : modeId === 'all' || modeId === 'custom' ? wordModeColors : undefined;
     const compact = 'id' in mode && (mode.id === 'sound' || mode.id === 'all' || mode.id === 'sound-custom' || separate);
     const categoryOption = soundOption || reduced && 'id' in mode && mode.id === 'custom';
     return <Fragment key={index}>
     {(expressionOption || beginnerOption && !showExpressions) && <div role="presentation" className="mt-4 border-t border-border" />}
     {modeId === 'sound' && <h3 className="mb-1 text-center text-base font-bold">{ageLabels[0]}</h3>}
     {modeId === 'all' && (
      <div className="mt-3 text-center" style={{color:wordModeColors.text}}>
       <h3 className="text-xl font-extrabold">{language === 'sv' ? 'Blomkampen' : language === 'en' ? 'Bloombattle' : gameTitles[language]}</h3>
       <p className="text-sm font-bold">{ageLabels[1]}</p>
      </div>
     )}
     <button type="button" role="radio" aria-checked={mode.active} onClick={mode.activate} aria-label={separate ? mode.title : undefined} aria-describedby={separate ? descriptionId : undefined} className={`category-choice${separate?' category-beginner-option':''}${compact?' category-mode-compact':''}${soundOption?' category-sound-custom':''}`} style={{width:reduced && 'id' in mode && mode.id==='custom' ? 'calc(100% - 1.25rem)' : '100%',marginInlineStart:reduced && 'id' in mode && mode.id==='custom' ? '1.25rem' : undefined,marginTop:index?10:0,padding:compact?10:14,borderWidth:2,borderColor:colors ? (mode.active ? colors.activeBorder : colors.border) : mode.active?'hsl(var(--category-accent))':'hsl(var(--border))',background:colors?.background ?? (mode.active?'hsl(var(--category-accent))':'hsl(var(--card))'),color:colors?.text ?? (mode.active?'hsl(var(--category-on-accent))':'hsl(var(--foreground))')}}><span style={{display:'flex',gap:12,alignItems:'center',justifyContent:compact?'center':undefined,width:compact?'100%':undefined,textAlign:compact?'center':undefined}}>{soundOption&&<Puzzle size={20} aria-hidden="true"/>}<span aria-hidden="true" style={{width:22,height:22,border:'2px solid currentColor',borderRadius:categoryOption ? 4 : '50%',display:'grid',placeItems:'center',flexShrink:0}}>{mode.active && (categoryOption ? <ArrowDown size={16} strokeWidth={2.5} color="currentColor" style={{color:'inherit'}} /> : <span style={{width:10,height:10,borderRadius:'50%',background:'currentColor'}}/>)}</span>{separate && <span aria-hidden="true" className="shrink-0 text-2xl leading-none">{expressionOption ? "💬" : "🌸"}</span>}
     <span className={separate ? "category-choice-copy text-start" : "category-choice-copy"}>
      <strong>{mode.title}</strong>
      {(!compact || separate) && (
       <small id={separate ? descriptionId : undefined} style={{color:'inherit',opacity:.9}}>{mode.notice}</small>
      )}
     </span></span></button>
     {!reduced&&"id" in mode&&mode.id==='all'&&!draftSoundPlay&&!custom&&draft.type==='all'&&<label className="category-picker-include-themes">
     <input type="checkbox" checked={!!draft.includeThemes} onChange={event=>setDraft({type:'all',includeThemes:event.target.checked})}/>
     {text.includeThemes}
    </label>}
    {soundOption&&soundCategoryGrid}
    </Fragment>;
 };
 return <Dialog.Root open={open} onOpenChange={changeOpen}>
  {!teacherShare && <Dialog.Trigger asChild><button type="button" className="category-picker-trigger menu-choice"><span aria-hidden="true" className="menu-choice-icon">{expressionsActive && soundPlay ? "💬" : soundPlay && !beginnerActive ? "👂" : "🌸"}</span><span className="menu-choice-copy"><small aria-hidden="true">{menuLabels.game}</small><span>{soundPlay ? (expressionsActive ? expressionsLabel : showBeginner&&beginnerActive ? beginnerLabel : soundPlayName) : (language === 'sv' ? 'Blomkampen' : language === 'en' ? 'Bloombattle' : gameTitles[language])}</span></span><ChevronDown size={24} aria-hidden="true"/></button></Dialog.Trigger>}
  {!teacherShare && !soundPlay && <button type="button" className="category-picker-trigger menu-choice" aria-haspopup="dialog" aria-expanded={open} onClick={() => changeOpen(true)}><span aria-hidden="true" className="menu-choice-icon">🗂️</span><span className="menu-choice-copy"><small aria-hidden="true">{menuLabels.words}</small><span>{label(wordFilter)}</span></span><ChevronDown size={24} aria-hidden="true"/></button>}
  <Dialog.Portal>
   <Dialog.Content className="category-picker-panel" style={{position: "fixed", inset: 0, margin: "auto", height: "fit-content"}}>
   <div className="category-picker-head"><div><Dialog.Title>{text.title}</Dialog.Title><Dialog.Description className={reduced ? 'sr-only' : undefined}>{reduced ? text.title : text.subtitle}</Dialog.Description></div><button type="button" className="category-picker-close" aria-label={text.close} onClick={()=>changeOpen(false)}><X size={19}/></button></div>
   <div className="category-picker-scroll">
    <div className={`category-picker-all${onSoundPlay ? ' category-picker-columns' : ''}`} role="radiogroup" aria-label={text.title}>
     <div>{modes.filter(mode => mode.young).map(renderMode)}</div>
     <div>{modes.filter(mode => !mode.young).map(renderMode)}{signsBesideChoices && signGroup}</div>
    </div>
    {!reduced&&(groups.early.length>0||groups.gymnasium.length>0)&&<aside className="mx-4 mb-3 rounded-xl border border-border bg-card px-3 py-2 text-sm">
     <strong>{text.separateHeading}</strong>
     <ul className="mt-1 list-disc space-y-1 pl-5">
      {groups.early.length>0&&<li>{text.early} (Babblarna)</li>}
      {groups.gymnasium.map(option=><li key={option.id}>{option.label} ({text.gymnasium})</li>)}
     </ul>
    </aside>}
    {custom&&renderCategorySearch(query,setQuery)}
    {custom&&query.trim()&&!showSignGroup&&!menuGroupOrder.some(group=>group!=='signs'&&groups[group].some(matches))&&<p className="category-picker-empty">{language==='sv'?'Inga kategorier hittades.':'No categories found.'}</p>}
    {custom&&menuGroupOrder.filter(group=>groups[group].some(matches) && group!=='signs').map(group=><details className="category-picker-group" key={group} open={!!query.trim()||group==='classes'||groups[group].some(o=>selected(o.filter,wordFilter))}>
     <summary>{text[group]}<ChevronDown size={17} aria-hidden="true"/></summary>{group==='stories'?<>{(['film','tv'] as const).map(section=><section key={section}><h3 className="px-4 pt-3 font-bold">{text[section]}</h3><div className="category-picker-grid">{groups.stories.filter(o=>o.section===section&&matches(o)).map(card)}{!groups.stories.some(o=>o.section===section)&&<small>{text.soon}</small>}</div></section>)}</>:<div className="category-picker-grid">{groups[group].filter(matches).map(card)}</div>}
    </details>)}
    {!signsBesideChoices && signGroup}
   </div>
   <div className="category-picker-footer" data-share-open={shareOpen}>
    <div className="category-picker-selection" aria-live="polite"><span>{text.selected}:</span><div className="category-picker-chips">{draftSoundPlay&&!draftSoundCustom&&<span className="category-picker-chip">{draftExpressions ? expressionsLabel : draftBeginner ? beginnerLabel : soundPlayName}</span>}{draftSoundPlay&&draftSoundCustom&&draftSoundCategories.map(c=><button type="button" className="category-picker-chip" key={soundCategorySelectionKey(c)} onClick={()=>toggleSound(c)} aria-label={text.remove+": "+soundOptions.find(o=>soundCategorySelectionKey(o)===soundCategorySelectionKey(c))?.label}>{soundOptions.find(o=>soundCategorySelectionKey(o)===soundCategorySelectionKey(c))?.label}<X size={15} aria-hidden="true"/></button>)}{(draftSoundPlay?[]:custom&&draft.type==='all'?[]:draft.type==='multi'?draft.selections:[draft]).map(filter=><button type="button" key={label(filter)} className="category-picker-chip" onClick={()=>draft.type==='multi'?choose(filter):setDraft({type:'all'})} aria-label={text.remove+': '+label(filter)}><CategoryLabel label={label(filter)} categoryKey={filter.type==='category'?filter.categoryKey:undefined}/>{filter.type!=='all'&&<X size={15} aria-hidden="true"/>}</button>)}</div></div>
    {!teacherShare && <button type="button" className="category-picker-apply" disabled={draftSoundPlay?draftSoundCustom&&!draftSoundCategories.length:custom&&draft.type==='all'} style={{fontWeight:800}} onClick={()=>{if(draftSoundPlay){if(draftSoundCustom){onSoundCategories?.(draftSoundCategories);}else if(draftExpressions){onSoundCategories?.([{mode:'expressions'}]);}else if(draftBeginner){onSoundCategories?.([{mode:'beginner'}]);}else{onSoundPlay?.();}}else{onWordFilterChange(draft);}setOpen(false);}}>{draftSoundPlay?(draftSoundCustom?text.apply:draftExpressions?expressionsLabel:draftBeginner?beginnerStartLabel:soundPlayName):custom&&draft.type==='all'?text.multiple:draft.type==='category'&&draft.categoryKey==='Babblarna'?text.start:draft.type==='multi'?text.apply:shuffle?text.themeMode:text.train+' '+label(draft)}<ArrowRight size={20} aria-hidden="true"/></button>}
    {<section aria-labelledby={shareHeadingId} className="mt-2 grid min-w-0 gap-3 rounded-2xl border border-[#dcc6ec] bg-[#f7effb] p-3 dark:border-purple-800 dark:bg-purple-950">
     <button type="button" id={shareHeadingId} className="category-share-toggle" aria-expanded={shareOpen} onClick={()=>setShareOpen(v=>!v)}>{language === 'sv' ? 'Dela övningen' : 'Share the exercise'}<ChevronDown size={18}/></button><div hidden={!shareOpen}>
     {draftSoundPlay?<ShareSoundPlay key={JSON.stringify(sharedSounds)} language={words} uiLanguage={language} selections={sharedSounds} label={sharedSoundLabel} disabled={draftSoundCustom&&!draftSoundCategories.length} destinationPath={sharePath}/>:<ShareCategories signDefaults={signShareDefaults} key={JSON.stringify(draft)} language={words} uiLanguage={language} support={hintLanguage??words} ids={selectionIds(draft,options)} destinationPath={sharePath ?? (reduced ? '/dela' : undefined)} label={label(draft)} disabled={custom&&draft.type==='all'}/>}</div>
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
   <span className="text-base font-bold"><CategoryLabel label={option.label} categoryKey={option.filter.type==='category'?option.filter.categoryKey:undefined}/></span>
   {option.example && <small>{option.example}</small>}
  </span>
  {selected && <Check size={17} aria-hidden="true"/>}
 </button>;
}
