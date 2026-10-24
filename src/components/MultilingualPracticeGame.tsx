import {lazy,Suspense,useState} from 'react';
import {Link} from 'react-router-dom';
import {publishedCatalog} from '@/content/runtime';
import {SUPPORTED_LANGUAGES} from '@/content/workflow';
import {equivalentEntry,exerciseHint} from '@/content/exercises';
import {answerMatches} from '@/content/answers';
import type {ContentEntry,ContentLanguage,ContentPackage} from '@/content/validation';
import FlowerDisplay,{getFlowerColors} from './FlowerDisplay';
import TitleFlower from './TitleFlower';
import {Button} from './ui/button';
import {Input} from './ui/input';
import {speakText} from '@/utils/speechHelper';
import {isAudioMuted,setAudioMuted} from '@/utils/audioMute';
const CountryMap=lazy(()=>import('./CountryMap'));
const languages=SUPPORTED_LANGUAGES;
const selectClass='max-w-full min-h-11 rounded-full border-2 border-primary/30 bg-background px-3 text-base';

export function PracticeRound({entry,bank,supportLanguage,onNext}:{entry:ContentEntry;bank:ContentPackage;supportLanguage:ContentLanguage;onNext:()=>void}){
 const [answer,setAnswer]=useState(''),[composing,setComposing]=useState(false),[wrong,setWrong]=useState(0),[won,setWon]=useState(false),[result,setResult]=useState(''),[revealed,setRevealed]=useState(false);
 const [muted,setMuted]=useState(isAudioMuted);
 const hint=exerciseHint(bank,entry,supportLanguage),over=wrong>=6;
 const submit=()=>{if(composing||!hint||!answer.trim()||won||over)return;if(answerMatches(entry,answer,bank.languageVariants[entry.language])){setWon(true);setResult('Rätt!');}else{setWrong(n=>Math.min(6,n+1));setResult('Försök igen.');}};
 return <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-5">
  <section aria-label="Ledtråd" className="w-full rounded-xl border-2 border-info/40 bg-info/15 p-3 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm font-semibold">{bank.categories.find(c=>c.id===entry.categoryIds[0])?.labels[entry.language]}</span><div className="flex flex-wrap gap-2"><Button variant="outline" className="rounded-full" onClick={()=>{setAudioMuted(!muted);setMuted(!muted);}}>{muted?'Ljud på':'Ljud av'}</Button><Button variant="outline" className="rounded-full" disabled={!hint||muted} onClick={()=>{if(hint)void speakText(hint.hint,supportLanguage);}}>Läs upp ledtråd</Button><Button onClick={onNext} className="rounded-full">↻ Nytt ord</Button></div></div>{hint?<p lang={supportLanguage} className="mt-3 text-center text-lg">{hint.hint}</p>:<p role="status" className="mt-3">Granskad ledtråd saknas på detta stödspråk. Välj ordets språk för att fortsätta.</p>}</section>
  {entry.geoEntityId&&<Suspense fallback={<p>Laddar karta…</p>}><CountryMap code={entry.geoEntityId.split(':')[1]} word={entry.geoEntityId.startsWith('capital:')?entry.acceptedAnswers[0]:undefined} className="max-h-64 w-full rounded-xl"/></Suspense>}
  <FlowerDisplay wrongGuesses={wrong} maxWrong={6} gameWon={won}/>
  <p className="text-sm" aria-label="Antal fel">Fel: {wrong} av 6</p>
  <form className="w-full space-y-3" onSubmit={e=>{e.preventDefault();submit();}}><label className="block text-center font-semibold">Ditt svar<Input className="mt-2 min-h-12 rounded-xl text-center text-xl" lang={entry.language==='zh-Hans'?'zh-CN':entry.language} value={answer} disabled={won||over} autoComplete="off" spellCheck={false} onChange={e=>{setAnswer(e.target.value);setResult('');}} onCompositionStart={()=>setComposing(true)} onCompositionEnd={()=>setComposing(false)} onKeyDown={e=>{if(e.nativeEvent.isComposing||e.keyCode===229){if(e.key==='Enter')e.preventDefault();e.stopPropagation();}}}/></label><div className="flex flex-wrap justify-center gap-2"><Button type="submit" disabled={composing||!answer.trim()||won||over||!hint} className="rounded-full">Kontrollera svar</Button><Button type="button" variant="outline" className="rounded-full" onClick={()=>setRevealed(true)}>Visa svar och läsning</Button></div><p className="text-center text-sm">{entry.caseSensitive?'Stora och små bokstäver skiljer sig i denna övning.':'Skriv hela ordet. Accenter och andra betydelseskiljande tecken räknas.'} {['ja','ko','zh-Hans'].includes(entry.language)&&'Använd enhetens språktangentbord; avsluta teckeninmatningen före rättning.'}</p></form>
  {(result||over)&&<p role="status" className="text-center font-bold">{over?'Övningen är slut. Prova ett nytt ord.':result}</p>}
  {revealed&&<p className="text-center" lang={entry.language}>{entry.acceptedAnswers.join(' / ')}{entry.reading&&<> · {entry.reading}</>}</p>}
 </div>;
}

export default function MultilingualPracticeGame({bank=publishedCatalog}:{bank?:ContentPackage}){
 const query=new URLSearchParams(window.location.search),requested=query.get('lang') as ContentLanguage;
 const [language,setLanguage]=useState<ContentLanguage>(languages.includes(requested)?requested:'en');
 const [support,setSupport]=useState<ContentLanguage>('sv'),[category,setCategory]=useState('all'),[difficulty,setDifficulty]=useState('all');
 const [entryId,setEntryId]=useState<string|null>(query.get('entry')),[notice,setNotice]=useState(''),[round,setRound]=useState(0);
 const eligible=bank.entries.filter(e=>e.language===language&&e.reviewStatus==='published'&&e.exerciseType!=='swedish-sign'&&(category==='all'||e.categoryIds.includes(category))&&(difficulty==='all'||e.difficulty===difficulty));
 const [awaitingChoice,setAwaitingChoice]=useState(false);
 const current=awaitingChoice?null:(eligible.find(e=>e.entryId===entryId)??eligible[0]);
 const categories=bank.categories.filter(c=>bank.entries.some(e=>e.language===language&&e.reviewStatus==='published'&&e.categoryIds.includes(c.id)));
 const next=()=>{const index=eligible.findIndex(e=>e.entryId===current?.entryId);setEntryId(eligible[(index+1)%eligible.length]?.entryId??null);setAwaitingChoice(false);setNotice('');setRound(n=>n+1);};
 function changeLanguage(target:ContentLanguage,swap=false){
  const equivalent=current?equivalentEntry(bank,current,target):null;
  setLanguage(target);if(swap)setSupport(language);
  setRound(n=>n+1);
  if(equivalent&&(category==='all'||equivalent.categoryIds.includes(category))&&(difficulty==='all'||equivalent.difficulty===difficulty)){setEntryId(equivalent.entryId);setAwaitingChoice(false);setNotice('Samma begrepp behålls. Svaret börjar om på det nya språket.');}
  else{setEntryId(null);setAwaitingChoice(true);setNotice('Motsvarande granskade övning saknas. Välj Nytt ord för att börja en annan övning på det valda språket.');}
 }
 return <main className="min-h-screen bg-background px-3 py-5 text-foreground sm:px-6"><div className="mx-auto max-w-3xl space-y-5"><Link className="inline-flex min-h-11 items-center underline" to="/">Tillbaka till bokstavsspelet</Link><header className="flex items-center justify-center gap-2"><TitleFlower colors={getFlowerColors('classic',6)}/><h1 aria-label="BLOMKAMPEN" className="text-center text-2xl font-extrabold tracking-wide sm:text-4xl"><span className="parklek-title">{[...'BLOMKAMPEN'].map((letter,i)=><span key={i} style={{fontSize:'inherit'}}>{letter}</span>)}</span></h1><TitleFlower colors={getFlowerColors('classic',6)}/></header><p className="text-center text-sm">Träna hela ord och växla språk med samma begrepp.</p>
 <div className="flex flex-wrap justify-center gap-3"><label className="flex flex-col gap-1 text-sm font-semibold">Svarsspråk<select aria-label="Svarsspråk" className={selectClass} value={language} onChange={e=>changeLanguage(e.target.value as ContentLanguage)}>{languages.map(l=><option key={l} value={l}>{bank.languageVariants[l].name}</option>)}</select></label><label className="flex flex-col gap-1 text-sm font-semibold">Ledtrådsspråk<select aria-label="Ledtrådsspråk" className={selectClass} value={support} onChange={e=>setSupport(e.target.value as ContentLanguage)}>{languages.map(l=><option key={l} value={l}>{bank.languageVariants[l].name}</option>)}</select></label><Button variant="outline" className="self-end rounded-full" onClick={()=>changeLanguage(support,true)} disabled={support===language||!current}>↔ Byt riktning</Button></div>
 <div className="flex flex-wrap justify-center gap-3"><label className="flex min-w-0 flex-col gap-1 text-sm">Kategori<select aria-label="Kategori" className={selectClass} value={category} onChange={e=>{setCategory(e.target.value);setEntryId(null);setAwaitingChoice(false);setNotice('');setRound(n=>n+1);}}><option value="all">Alla</option>{categories.map(c=><option value={c.id} key={c.id}>{c.labels[language]}</option>)}{category!=='all'&&!categories.some(c=>c.id===category)&&<option value={category}>Vald kategori saknas på detta språk</option>}</select></label><label className="flex flex-col gap-1 text-sm">Svårighetsgrad<select aria-label="Svårighetsgrad" className={selectClass} value={difficulty} onChange={e=>{setDifficulty(e.target.value);setEntryId(null);setAwaitingChoice(false);setNotice('');setRound(n=>n+1);}}><option value="all">Alla</option><option value="easy">Lätt</option><option value="hard">Svår</option></select></label></div>
 {notice&&<p role="status" className="rounded-xl border p-3 text-center">{notice}</p>}
 {current?<PracticeRound key={current.entryId+':'+round} entry={current} bank={bank} supportLanguage={support} onNext={next}/>:<div className="space-y-3 rounded-xl border p-5 text-center"><p role="status">{eligible.length?'Välj ett nytt ord för att fortsätta.':'Inga språkgranskade övningar finns för detta språk och urval ännu.'}</p>{eligible.length>0&&<Button onClick={next}>Nytt ord</Button>}</div>}
 </div></main>;
}
