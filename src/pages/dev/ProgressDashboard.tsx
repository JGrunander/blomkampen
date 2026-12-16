import {useState} from 'react';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {eligibleGameplayWords} from '@/utils/wordSelection';
import type {ContentLanguage} from '@/content/validation';
import progress from '@/content/progress.generated.json';
import {buildDailyProgress,reportedSum,type ProgressDay} from './progressMetrics';

const BEGINNER_GOAL=400;
const ORAL_GOAL=500; // user-approved number of independently authored tasks per mode/language
const soundLabels:Record<string,string>={
 listen:'Känn igen ljudet',rhyme:'Hitta rim',sentence:'Räkna orden',
 syllables:'Klappa stavelser',compounds:'Sätt ihop ord',onset:'Första ljudet',
 ending:'Sista ljudet',phonemes:'Ljuda ihop',blend:'Ljuda ihop',
 quantity:'Räkna antal',oddOnset:'Vilket börjar annorlunda?',
 removePart:'Ta bort en del',memory:'Lyssningsminne',
};
// "all"/"course" are aggregations of the same questions; first/middle/last are
// positions in the same separate memory bank. Exclude them from the 500-goal tally.
const aggregates=new Set(['all','course','first','middle','last','memory']);
const number=(n:number)=>n.toLocaleString('sv-SE');
const rate=(count:number,goal:number)=>Math.min(100,Math.round(count/goal*100));
const chartLabel=(key:string)=>key.slice(5);
type DayKey='ordinaryAdded'|'soundAdded';

function TrendBars({days,kind,title}:{days:ProgressDay[];kind:DayKey;title:string}) {
 const max=Math.max(1,...days.map(row=>row[kind]??0));
 return <div className="min-w-0 max-w-full space-y-2">
  <h4 className="font-semibold text-sm">{title}</h4>
  <div className="overflow-x-auto pb-1">
   <div className="flex w-max min-w-full items-end justify-between gap-2" role="img" aria-label={title+' per kalenderdag i Sverige; streck betyder att mätning saknas'}>
    {days.map(day=><div key={day.date} className="flex w-11 shrink-0 flex-col items-center gap-1" title={day.date}>
     <span className="text-xs tabular-nums" aria-label={day[kind]===null?'Ej uppmätt':number(day[kind]!)}>
      {day[kind]===null?'–':number(day[kind]!)}
     </span>
     <div className="flex h-24 w-full items-end justify-center rounded-sm border-b border-border">
      {day[kind]===null
       ? <div className="h-1 w-4 border-t border-dashed border-muted-foreground" aria-hidden="true"/>
       : <div className="w-6 rounded-t bg-primary" style={{height:day[kind]===0?'2px':Math.max(3,day[kind]!/max*96)+'%'}} aria-hidden="true"/>}
     </div>
     <span className="text-[11px] text-muted-foreground">{chartLabel(day.date)}</span>
    </div>)}
   </div>
  </div>
 </div>;
}

function WeeklyComparison({days}:{days:ProgressDay[]}) {
 const last=days.slice(-7),previous=days.slice(-14,-7);
 const compare=(kind:DayKey)=>{
  const recent=reportedSum(last,kind),prev=reportedSum(previous,kind);
  if(recent.value===null || prev.value===null)return 'Jämförelse saknas';
  const delta=recent.value-prev.value;
  return (delta>0?'+':'')+number(delta)+' mot föregående 7 dagar';
 };
 const main=reportedSum(last,'ordinaryAdded');
 const sound=reportedSum(last,'soundAdded');
 return <div className="grid gap-2 sm:grid-cols-2">
  <div className="rounded-lg bg-muted/50 p-3">
   <p className="text-xs text-muted-foreground">:16 · Rapporterade nya katalogposter / senaste 7 dagarna</p>
   <p className="text-2xl font-bold tabular-nums">{main.value===null?'Ej rapporterat':number(main.value)}</p>
   <p className="text-xs text-muted-foreground">{compare('ordinaryAdded')} · {main.reportedDays}/7 dagar med mätning</p>
  </div>
  <div className="rounded-lg bg-muted/50 p-3">
   <p className="text-xs text-muted-foreground">:46 · Rapporterade nya grunduppgifter / senaste 7 dagarna</p>
   <p className="text-2xl font-bold tabular-nums">{sound.value===null?'Ej rapporterat':number(sound.value)}</p>
   <p className="text-xs text-muted-foreground">{compare('soundAdded')} · {sound.reportedDays}/7 dagar med mätning</p>
  </div>
 </div>;
}
export default function ProgressDashboard() {
 const [days,setDays]=useState<7|14|30>(14);
 const [selectedLanguage,setSelectedLanguage]=useState<string>('sv');
 const [selectedSound,setSelectedSound]=useState<string>('sv');
 const history=buildDailyProgress(progress.runs??[],progress.soundPlay?.runs??[],days);
 // 14-day source window is independent of the selected chart span so that a fair
 // previous-week comparison can always be attempted.
 const comparison=buildDailyProgress(progress.runs??[],progress.soundPlay?.runs??[],14);
 const languages=Object.keys(publishedCatalog.languageVariants) as ContentLanguage[];
 const languageRows=languages.map(lang=>{
  const words=publishedWords(lang);
  const easy=new Set(eligibleGameplayWords(words,'easy',lang).map(word=>word.word)).size;
  return {lang,name:publishedCatalog.languageVariants[lang].name,entries:publishedCatalog.entries.filter(e=>e.language===lang).length,easy};
 });
 const selected=languageRows.find(row=>row.lang===selectedLanguage)??languageRows[0];
 const soundLanguages=progress.soundPlay?.languages??[];
 const selectedSoundInfo=soundLanguages.find(item=>item.code===selectedSound);
 const soundMoments=selectedSoundInfo
  ? Object.entries(selectedSoundInfo.moments).filter(([key,value])=>!aggregates.has(key)&&typeof value.baseTasks==='number'&&Number.isFinite(value.baseTasks))
     .map(([key,value])=>({key,base:value.baseTasks as number})).sort((a,b)=>a.base-b.base)
  : [];
 const lastMain=progress.runs?.filter(row=>row.workstream!=='ui'&&row.workstream!=='ordinary-source'&&row.workstream!=='recovery-blocked').map(row=>row.date).sort().slice(-1)[0];
 const lastSound=progress.soundPlay?.runs?.map(row=>row.date).sort().at(-1);
 return <section aria-label="Progression mot utvecklingsmål" className="space-y-5 rounded-xl border p-4">
  <div className="space-y-1">
   <h2 className="text-xl font-bold">Progression och mål</h2>
   <p className="text-sm text-muted-foreground">Här skiljer vi på färdiga spelposter i den byggda katalogen, registrerade Bornholmslek-uppgifter och ändringar som fortfarande är utkast. Saknade rapporter visas aldrig som noll genomfört arbete.</p>
  </div>
  <WeeklyComparison days={comparison}/>
  <div className="space-y-3">
   <div className="flex flex-wrap items-center justify-between gap-2">
    <h3 className="font-semibold">Utveckling över tid</h3>
    <label className="text-sm">Visa <select aria-label="Tidsperiod för progression" className="ml-1 rounded border bg-background px-2 py-1.5" value={days} onChange={e=>setDays(Number(e.target.value) as 7|14|30)}>
     <option value={7}>7 dagar</option><option value={14}>14 dagar</option><option value={30}>30 dagar</option>
    </select></label>
   </div>
   <div className="grid min-w-0 gap-4 lg:grid-cols-2">
    <TrendBars days={history} kind="ordinaryAdded" title=":16 · Nya katalogposter per dag"/>
    <TrendBars days={history} kind="soundAdded" title=":46 · Nya grunduppgifter per dag"/>
   </div>
   <p className="text-xs text-muted-foreground">Diagrammen bygger på sparade arbetsrapporter. Bara poster med uppmätt katalogtotal respektive grunduppgiftstotal räknas. Ett streck betyder ingen jämförbar registrering, inte att utvecklingen stått stilla. Innehåll som bara ligger i PR/utkast är exkluderat.</p>
  </div>
  <div className="grid gap-4 xl:grid-cols-2">
   <div className="space-y-3 rounded-lg border p-3">
    <h3 className="font-semibold">:16 · Huvudspelets språk</h3>
    <label className="text-sm">Språk <select aria-label="Välj språk för huvudspelet" className="ml-2 max-w-full rounded border bg-background p-2" value={selectedLanguage} onChange={e=>setSelectedLanguage(e.target.value)}>
     {languageRows.map(row=><option value={row.lang} key={row.lang}>{row.name}</option>)}
    </select></label>
    {selected&&<>
     <p className="text-sm"><strong>{number(selected.entries)}</strong> katalogposter registrerade i den byggda ordlistan för {selected.name}.</p>
     <div className="flex items-center justify-between gap-2 text-sm"><strong>Unika Lätt-svar · mål {BEGINNER_GOAL}</strong><span className="tabular-nums">{number(selected.easy)} / {BEGINNER_GOAL}</span></div>
     <div className="h-3 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={BEGINNER_GOAL} aria-valuenow={Math.min(BEGINNER_GOAL,selected.easy)} aria-label={'Lätt-svar för '+selected.name}>
      <div className="h-full bg-primary" style={{width:rate(selected.easy,BEGINNER_GOAL)+'%'}}/>
     </div>
     <p className="text-xs text-muted-foreground">Målstapeln avser enbart urvalet Alla ord / Lätt, inte färdig språk-, ledtråds-, uttals- eller enhetsacceptans. Katalogposter är inte samma sak som unika ord.</p>
    </>}
    <p className="text-xs text-muted-foreground">Senast registrerad relevant arbetsrapport: {lastMain??'saknas'}</p>
   </div>
   <div className="space-y-3 rounded-lg border p-3">
    <h3 className="font-semibold">:46 · Bornholmslekens övningar</h3>
    <label className="text-sm">Språk <select aria-label="Välj språk för Bornholmslek" className="ml-2 max-w-full rounded border bg-background p-2" value={selectedSound} onChange={e=>setSelectedSound(e.target.value)}>
     {soundLanguages.map(row=><option key={row.code} value={row.code}>{publishedCatalog.languageVariants[row.code as ContentLanguage]?.name??row.code}</option>)}
    </select></label>
    <p className="text-xs text-muted-foreground">Mål: {ORAL_GOAL} självständiga grunduppgifter per läge och språk. Nedan syns senast registrerade bankvärden; de kan sakna senare utkast och är inte automatiskt slutgodkända i spelet.</p>
    {soundMoments.length===0?<p className="text-sm">Inget uppmätt grunduppgiftsantal för detta språk ännu. Planer och utkast är separat redovisade.</p>:
     <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
      {soundMoments.map(item=><div key={item.key} className="space-y-1">
       <div className="flex items-center justify-between gap-2 text-sm"><span>{soundLabels[item.key]??item.key}</span><span className="tabular-nums font-medium">{number(item.base)} / {ORAL_GOAL}</span></div>
       <div className="h-2.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={ORAL_GOAL} aria-valuenow={Math.min(ORAL_GOAL,item.base)} aria-label={(soundLabels[item.key]??item.key)+' registrerade uppgifter'}>
        <div className="h-full bg-primary" style={{width:rate(item.base,ORAL_GOAL)+'%'}}/>
       </div>
      </div>)}
     </div>}
    <p className="text-xs text-muted-foreground">Blandat, stegvis och lyssningsminnets positionsomkastningar summeras inte som nya självständiga övningar. Senaste Bornholmslek-rapport: {lastSound??'saknas'}.</p>
   </div>
  </div>
  <p className="text-xs text-muted-foreground">Utkast, nya bilder, ljudfiler, språkgranskning, provspelning och Cloudflare-publicering följs separat längre ned på sidan. Ingen procent används för att påstå att ett språk eller en övning är helt färdig.</p>
 </section>;
}
