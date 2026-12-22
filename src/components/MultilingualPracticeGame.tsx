import {practiceText} from '@/content/practiceLocale';
import {gameTitles} from '@/content/gameLocale';
import {lazy,Suspense,useEffect,useState,type CSSProperties} from 'react';
import {useNavigate} from 'react-router-dom';
import LanguageFlagSelector from './LanguageFlagSelector';
import {isContentLanguage} from '@/content/languages';
import {publishedCatalog} from '@/content/runtime';
import {SUPPORTED_LANGUAGES} from '@/content/workflow';
import {equivalentEntry,exerciseHint} from '@/content/exercises';
import {answerMatches} from '@/content/answers';
import type {ContentEntry,ContentLanguage,ContentPackage} from '@/content/validation';
import HandAlphabetLetter from './HandAlphabetLetter';
import FlowerDisplay,{getFlowerColors} from './FlowerDisplay';
import TitleFlower from './TitleFlower';
import {Button} from './ui/button';
import {Input} from './ui/input';
import {speakText,cancelSpeech} from '@/utils/speechHelper';
import {isAudioMuted,setAudioMuted} from '@/utils/audioMute';
const CountryMap=lazy(()=>import('./CountryMap'));
const languages=SUPPORTED_LANGUAGES;

const selectClass='max-w-full min-h-11 rounded-full border-2 border-primary/30 bg-background px-3 text-base';

export function PracticeRound({entry,bank,supportLanguage,onNext}:{entry:ContentEntry;bank:ContentPackage;supportLanguage:ContentLanguage;onNext:()=>void}){
 const t=(text:string)=>practiceText(entry.language,text);
 useEffect(()=>()=>cancelSpeech(),[entry.entryId,supportLanguage]);
 const [answer,setAnswer]=useState(''),[composing,setComposing]=useState(false),[wrong,setWrong]=useState(0),[won,setWon]=useState(false),[result,setResult]=useState(''),[revealed,setRevealed]=useState(false);
 const [muted,setMuted]=useState(isAudioMuted);
 const hint=exerciseHint(bank,entry,supportLanguage),over=wrong>=6;
 const submit=()=>{if(composing||!hint||!answer.trim()||won||over)return;if(answerMatches(entry,answer,bank.languageVariants[entry.language])){setWon(true);setResult('Rätt!');}else{setWrong(n=>Math.min(6,n+1));setResult('Försök igen.');}};
 return <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-3">
  <section aria-label={t("Ledtråd")} className="w-full rounded-xl border-2 border-info/40 bg-info/15 p-3 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm font-semibold">{bank.categories.find(c=>c.id===entry.categoryIds[0])?.labels[entry.language]}</span><div className="flex flex-wrap gap-2"><Button variant="outline" className="rounded-full" onClick={()=>{setAudioMuted(!muted);setMuted(!muted);}}>{muted?t("Ljud på"):t("Ljud av")}</Button><Button variant="outline" className="rounded-full" disabled={!hint||muted} data-audio-exercise-id={`word-practice:${entry.entryId}:clue:${supportLanguage}`} onClick={()=>{if(hint)void speakText(hint.hint,supportLanguage,{exerciseId:`word-practice:${entry.entryId}:clue:${supportLanguage}`});}}>{t("Läs upp ledtråd")}</Button><Button onClick={onNext} className="round-graphite rounded-full">{t("↻ Nytt ord")}</Button></div></div>{hint?<p lang={supportLanguage} className="mt-3 text-center text-lg">{hint.hint}</p>:<p role="status" className="mt-3">{t("Granskad ledtråd saknas på detta stödspråk. Välj ordets språk för att fortsätta.")}</p>}</section>
  {entry.exerciseType==='swedish-fingerspelling'&&<HandAlphabetLetter letter={entry.acceptedAnswers[0]} className="h-52 w-60 rounded-xl border bg-white"/>}
  {entry.geoEntityId&&<Suspense fallback={<p>{t("Laddar karta…")}</p>}><CountryMap code={entry.geoEntityId.split(':')[1]} isCapital={entry.geoEntityId.startsWith('capital:')} className="h-64 w-full rounded-xl"/></Suspense>}
  <FlowerDisplay scale={0.65} wrongGuesses={wrong} maxWrong={6} gameWon={won}/>
  <p className="text-sm" aria-label={t("Antal fel")}>{t("Fel:")} {wrong} {t("av")} 6</p>
  <form className="w-full space-y-3" onSubmit={e=>{e.preventDefault();submit();}}><label className="block text-center font-semibold">{t("Ditt svar")}<Input className="mt-2 min-h-12 rounded-xl text-center text-xl" lang={entry.language==='zh-Hans'?'zh-CN':entry.language} value={answer} disabled={won||over} autoComplete="off" spellCheck={false} onChange={e=>{setAnswer(e.target.value);setResult('');}} onCompositionStart={()=>setComposing(true)} onCompositionEnd={()=>setComposing(false)} onKeyDown={e=>{if(e.nativeEvent.isComposing||e.keyCode===229){if(e.key==='Enter')e.preventDefault();e.stopPropagation();}}}/></label><div className="flex flex-wrap justify-center gap-2"><Button type="submit" disabled={composing||!answer.trim()||won||over||!hint} className="rounded-full">{t("Kontrollera svar")}</Button><Button type="button" variant="outline" className="rounded-full" onClick={()=>setRevealed(true)}>{t("Visa svar och läsning")}</Button></div><p className="text-center text-sm">{entry.caseSensitive?t("Stora och små bokstäver skiljer sig i denna övning."):t("Skriv hela ordet. Accenter och andra betydelseskiljande tecken räknas.")} {entry.language==='ja'?' Svara med hiragana. Avsluta teckeninmatningen före rättning.':entry.language==='zh-Hans'?' Svara med kinesiska tecken. Avsluta teckeninmatningen före rättning.':entry.language==='ko'?' Svara med hela hangulblock. Avsluta teckeninmatningen före rättning.':''}</p></form>
  {(result||over)&&<p role="status" className="text-center font-bold">{over?t("Övningen är slut. Prova ett nytt ord."):t(result)}</p>}
  {revealed&&<p className="text-center" lang={entry.language}>{entry.acceptedAnswers.join(' / ')}{entry.reading&&<> · {entry.reading}</>}</p>}
 </div>;
}

export default function MultilingualPracticeGame({bank=publishedCatalog}:{bank?:ContentPackage}){
 const navigate=useNavigate();
 const [textScale,setTextScale]=useState(()=>{try{const n=Number(localStorage.getItem('blomkampen.practice.textScale'));return [90,100,115,130].includes(n)?n:100;}catch{return 100;}});
 const query=new URLSearchParams(window.location.search),requested=query.get('lang') as ContentLanguage;
 const [language,setLanguage]=useState<ContentLanguage>(languages.includes(requested)?requested:'en');
 const t=(text:string)=>practiceText(language,text);
 const [support,setSupport]=useState<ContentLanguage>(isContentLanguage(query.get('support'))?query.get('support') as ContentLanguage:'sv'),[category,setCategory]=useState('all'),[difficulty,setDifficulty]=useState('all');
 const requestedConcept=query.get('concept');
 const missingInitialConcept=!!requestedConcept&&!bank.entries.some(e=>e.language===(languages.includes(requested)?requested:'en')&&e.conceptId===requestedConcept&&e.reviewStatus==='published');
 const [entryId,setEntryId]=useState<string|null>(()=>query.get('entry')??bank.entries.find(e=>e.language===(languages.includes(requested)?requested:'en')&&e.conceptId===query.get('concept')&&e.reviewStatus==='published')?.entryId??null),[notice,setNotice]=useState(missingInitialConcept?t("Motsvarande granskade övning saknas. Välj Nytt ord för att börja en annan övning på det valda språket."):''),[round,setRound]=useState(0);
 const eligible=bank.entries.filter(e=>e.language===language&&e.reviewStatus==='published'&&e.exerciseType!=='swedish-sign'&&(category==='all'||e.categoryIds.includes(category))&&(difficulty==='all'||e.difficulty===difficulty));
 const [awaitingChoice,setAwaitingChoice]=useState(missingInitialConcept);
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
 return <main className="multilingual-game min-h-screen bg-background px-3 py-3 text-foreground sm:px-6" style={{'--practice-text-scale':textScale/100} as CSSProperties}><div className="mx-auto max-w-3xl space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><Button variant="outline" className="rounded-full" onClick={()=>{const params=new URLSearchParams({lang:language,support,mode:'letters'});if(current)params.set('entry',current.entryId);navigate('/?'+params);}}>{t("Bokstäver")}</Button><span className="text-sm font-semibold">{t("Hela ord")}</span><label className="flex items-center gap-2 text-sm">{t("Textstorlek")}<select aria-label={t("Textstorlek")} className="rounded-full border bg-background p-2" value={textScale} onChange={e=>{const n=Number(e.target.value);setTextScale(n);try{localStorage.setItem('blomkampen.practice.textScale',String(n));}catch{/* Keep this visit's choice. */}}}>{[90,100,115,130].map(n=><option key={n} value={n}>{n}%</option>)}</select></label></div><header className="flex items-center justify-center gap-2"><TitleFlower colors={getFlowerColors('classic',6)}/><h1 aria-label={gameTitles[language]} className="text-center text-2xl font-extrabold tracking-wide sm:text-4xl"><span className="parklek-title">{[...gameTitles[language]].map((letter,i)=><span key={i} style={{fontSize:'inherit'}}>{letter}</span>)}</span></h1><TitleFlower colors={getFlowerColors('classic',6)}/></header><p className="text-center text-sm">{t("Träna hela ord och växla språk med samma begrepp.")}</p>
 <div className="flex flex-wrap items-center justify-center gap-3"><LanguageFlagSelector label={t("Ord på:")} language={language} onChange={l=>changeLanguage(l)}/><LanguageFlagSelector label={t("Ledtråd på:")} language={support} onChange={setSupport} available={current?languages.filter(l=>!!exerciseHint(bank,current,l)):[]}/><Button variant="outline" className="rounded-full" onClick={()=>changeLanguage(support,true)} disabled={support===language||!current}>{t("↔ Byt riktning")}</Button></div>
 <div className="grid grid-cols-2 gap-3"><label className="flex min-w-0 flex-col gap-1 text-sm">{t("Kategori")}<select aria-label={t("Kategori")} className={selectClass} value={category} onChange={e=>{setCategory(e.target.value);setEntryId(null);setAwaitingChoice(false);setNotice('');setRound(n=>n+1);}}><option value="all">{t("Alla")}</option>{categories.map(c=><option value={c.id} key={c.id}>{c.labels[language]}</option>)}{category!=='all'&&!categories.some(c=>c.id===category)&&<option value={category}>{t("Vald kategori saknas på detta språk")}</option>}</select></label><label className="flex flex-col gap-1 text-sm">{t("Svårighetsgrad")}<select aria-label={t("Svårighetsgrad")} className={selectClass} value={difficulty} onChange={e=>{setDifficulty(e.target.value);setEntryId(null);setAwaitingChoice(false);setNotice('');setRound(n=>n+1);}}><option value="all">{t("Alla")}</option><option value="easy">{t("Lätt")}</option><option value="hard">{t("Svår")}</option></select></label></div>
 {notice&&<p role="status" className="rounded-xl border p-3 text-center">{t(notice)}</p>}
 {current?<PracticeRound key={current.entryId+':'+round} entry={current} bank={bank} supportLanguage={support} onNext={next}/>:<div className="space-y-3 rounded-xl border p-5 text-center"><p role="status">{eligible.length?t("Välj ett nytt ord för att fortsätta."):t("Inga språkgranskade övningar finns för detta språk och urval ännu.")}</p>{eligible.length>0&&<Button className="round-graphite" onClick={next}>{t("Nytt ord")}</Button>}</div>}
 </div></main>;
}
