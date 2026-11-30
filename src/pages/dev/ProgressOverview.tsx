import {useEffect, useState} from 'react';
import {publishedCatalog, publishedWords, publishedIcelandicOrdinaryLaunch} from '@/content/runtime';
import {createIcelandicOrdinaryRoundPicker} from '@/content/icelandicOrdinaryRounds';
import {eligibleGameplayWords} from '@/utils/wordSelection';
import {WORD_LEVELS} from '@/utils/wordLevels';
import type {ContentLanguage} from '@/content/validation';
import progress from '@/content/progress.generated.json';
import pendingIntegration from '@/content/pendingIntegration.json';
import ProgressDashboard from './ProgressDashboard';
import {soundPlayPictures} from '@/content/swedishSoundPlayWords';
import {englishPictures} from '@/content/englishSoundPlay';
import {localSoundPlay} from '@/content/localSoundPlay';
import {Button} from '@/components/ui/button';

// Source this overview entirely from the built game, never localStorage/catalog.
const languageCodes = Object.keys(publishedCatalog.languageVariants) as ContentLanguage[];
const plannedNames: Record<string,string> = {'is':'Íslenska',it:'Italiano','en-US':'English (USA)','en-CA':'English (Kanada)','en-AU':'English (Australien)'};
const soundModeNames: Record<string,string> = {listen:'Känn igen ljudet',rhyme:'Rim',sentence:'Räkna orden',syllables:'Klappa stavelser',compounds:'Sätt ihop ord',onset:'Första ljudet',ending:'Sista ljudet',phonemes:'Ljuda ihop',all:'Blandat huvudspår',course:'Stegvis huvudspår',memory:'Separat lyssningsminne'};
const rows = languageCodes.map(code=>{
 const language = code as ContentLanguage;
 const entries = publishedCatalog.entries.filter(e=>e.language===language);
 const words = languageCodes.includes(language) ? publishedWords(language) : [];
 const levels = Object.fromEntries(WORD_LEVELS.map(level=>[level,new Set(eligibleGameplayWords(words,level,language).map(w=>w.word)).size]));
 const pictures = !languageCodes.includes(language) ? {} : language === 'sv' ? soundPlayPictures : language === 'en' ? englishPictures : localSoundPlay(language)?.pictures ?? {};
 const normalizeWord = (word: string) => word.trim().normalize('NFC').toLocaleLowerCase(language);
 const soundWords = new Set(Object.keys(pictures).map(normalizeWord));
 const allWords = new Set([...entries.map(entry => normalizeWord(entry.displayWord)), ...soundWords]);
 const recorded = (progress.languages as Record<string,{status:string;remaining:string;date:string|null}>)[code];
 return {code, soundWords:soundWords.size, allWords:allWords.size, name:publishedCatalog.languageVariants[language]?.name ?? plannedNames[code] ?? code, entries:entries.length, categories:new Set(entries.flatMap(e=>e.categoryIds)).size, levels, status:recorded?.status ?? 'Infört – gemensam slutöversyn återstår', remaining:recorded?.remaining ?? 'Språk, ledtrådar, nivåer, uppläsning och enhetskontroller ingår i slutöversynen.', date:recorded?.date};
});
const date = (value:string)=>new Date(value.length===10 ? value+'T12:00:00Z' : value).toLocaleString('sv-SE',{timeZone:'Europe/Stockholm',...(value.length===10 ? {dateStyle:'medium' as const} : {dateStyle:'medium' as const,timeStyle:'short' as const})});


type Stream = 'Huvudspelet'|'Bornholmslek'|'Design och gränssnitt'|'Rapportering'|'Övrig kod';
type ActivityItem = {id:string; date:string; stream:Stream; title:string; detail:string; kind:'Kodändring'|'Arbetsrapport'; remaining?:string; commit?:string|null; metrics?:string};

function reportCommit(report: object): string | undefined {
 return 'commit' in report && typeof report.commit === 'string' ? report.commit : undefined;
}

/** A queue of work that may be completed in a branch but is not verified in main.
 * The JSON is a dated snapshot. Never infer production acceptance from an open PR or commit.
 */
function PendingIntegrationPanel() {
 const [stream,setStream]=useState<'all'|'16'|'46'>('all');
 const [showAll,setShowAll]=useState(false);
 const pending=pendingIntegration.entries.filter(item=>stream==='all'||item.stream===stream);
 const reports=[...(progress.runs??[]),...(progress.soundPlay?.runs??[])];
 const linkedCommits=new Set(reports.map(reportCommit).filter((sha):sha is string=>typeof sha==='string'&&sha.length===40).map(sha=>sha.toLowerCase()));
 const codeWithNoDirectReport=(progress.gitActivity?.commits??[]).filter(c=>c.area!=='Rapportering'&&c.area!=='Övrig kod'&&!linkedCommits.has(c.sha.toLowerCase()));
 const byTrack=(track:'16'|'46')=>pendingIntegration.entries.filter(e=>e.stream===track).length;
 return <section aria-label="Utfört men inte infört" className="rounded-xl border p-4 space-y-4">
  <div><h2 className="text-xl font-bold">Utfört men inte infört</h2><p className="text-sm text-muted-foreground">Bevakningskö för arbeten i utkast, öppna GitHub-förslag och kodändringar som saknar direkt rapportkoppling. Inget här räknas automatiskt som en ny spelbar övning eller en publicerad ändring.</p></div>
  <div className="grid gap-2 sm:grid-cols-3">
   <div className="rounded-lg bg-muted p-3"><p className="text-xs text-muted-foreground">:16 – öppna förslag vid inventering</p><p className="font-bold text-lg">{byTrack('16')}</p></div>
   <div className="rounded-lg bg-muted p-3"><p className="text-xs text-muted-foreground">:46 – öppna förslag vid inventering</p><p className="font-bold text-lg">{byTrack('46')}</p></div>
   <div className="rounded-lg bg-muted p-3"><p className="text-xs text-muted-foreground">Kodändringar utan exakt rapport-commit</p><p className="font-bold text-lg">{progress.gitActivity?.coverage==='unavailable'?'Ej uppmätt':codeWithNoDirectReport.length}</p></div>
  </div>
  <p className="text-xs text-muted-foreground">PR-inventeringen gjordes {pendingIntegration.observedAt} och är inte en realtidskontroll av öppna PR. Varje rad behöver omprövas mot aktuell main innan integrering. En arbetskörnings lokala utkast syns först när körningen uttryckligen rapporterar dem hit.</p>
  <div className="flex flex-wrap items-center gap-2"><label className="text-sm">Arbetslista <select aria-label="Filtrera väntande arbete" className="ml-1 rounded border bg-background p-2" value={stream} onChange={e=>{setStream(e.target.value as typeof stream);setShowAll(false);}}><option value="all">Båda arbetslistorna</option><option value="16">:16 – huvudspelet</option><option value="46">:46 – Bornholmslek</option></select></label></div>
  {pending.length===0?<p className="text-sm">Inga förslag i den registrerade bevakningskön för denna arbetslista. Detta bevisar inte att inga lokala utkast finns.</p>:
   <div className="space-y-2"><h3 className="font-semibold">Ändringar som väntar på avstämning ({pending.length})</h3>
    <ol className="space-y-2">{pending.slice(0,showAll?pending.length:6).map(item=><li key={item.id} className="rounded-lg border p-3 text-sm">
     <div className="flex flex-wrap items-center justify-between gap-2"><strong>{item.title}</strong><span className="text-xs text-muted-foreground">:{item.stream} · status senast kontrollerad {pendingIntegration.observedAt}</span></div>
     <p className="mt-1">{item.detail}</p>
     <a href={item.url} target="_blank" rel="noreferrer" className="mt-1 inline-block underline">Granska GitHub-förslag #{item.number}</a>
    </li>)}</ol>
    {pending.length>6&&<Button size="sm" variant="outline" onClick={()=>setShowAll(value=>!value)}>{showAll?'Visa färre':'Visa alla '+pending.length+' förslag'}</Button>}
   </div>}
  <div className="space-y-2">
   <h3 className="font-semibold">Kod som saknar direkt koppling till en verifierad arbetsrapport</h3>
   <p className="text-xs text-muted-foreground">Detta är möjliga rapporteringsluckor, inte bevis på att koden är ofärdig: en större rapport kan omfatta flera commits. Git-historiken kan dessutom vara begränsad av byggmiljön.</p>
   {progress.gitActivity?.coverage==='unavailable'?<p className="text-sm">Går inte att kontrollera: Git-historik saknas i den här byggmiljön.</p>:
    codeWithNoDirectReport.length===0?<p className="text-sm">Inga commits utan exakt rapportkoppling hittades i den tillgängliga kodhistoriken.</p>:
    <ol className="space-y-2">{codeWithNoDirectReport.slice(0,8).map(item=><li key={item.sha} className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>{item.subject} <span className="text-muted-foreground">({item.area})</span></span><a href={'https://github.com/JGrunander/blomkampen/commit/'+item.sha} target="_blank" rel="noreferrer" className="underline">{item.sha.slice(0,8)}</a></li>)}</ol>}
  </div>
 </section>;
}

function ActivityFeed() {
 const [period,setPeriod]=useState<'1'|'7'|'30'|'all'>('7');
 const [stream,setStream]=useState<'all'|Stream>('all');
 const [source,setSource]=useState<'all'|'Kodändring'|'Arbetsrapport'>('all');
 const reportRows:ActivityItem[] = [
  ...(progress.runs ?? []).map(run=>({
   id:'report-'+run.id, date:run.date,
   stream:(run.workstream === 'ui' ? 'Design och gränssnitt' : 'Huvudspelet') as Stream,
   title:run.language+' · '+run.outcome, detail:run.summary, remaining:run.remaining,
   kind:'Arbetsrapport' as const, commit:reportCommit(run),
   metrics:run.workstream === 'ui' ? undefined : [
    run.newEntries == null ? 'Nya poster: ej uppmätt' : run.newEntries+' nya poster',
    run.reviewedPairs == null ? 'Granskade ledtrådspar: ej uppmätt' : run.reviewedPairs+' granskade ledtrådspar'
   ].join(' · ')
  })),
  ...(progress.soundPlay?.runs ?? []).map(run=>({
   id:'sound-'+run.id,date:run.date,stream:'Bornholmslek' as Stream,
   title:run.language+' · '+run.outcome,detail:run.summary,remaining:run.remaining,
   kind:'Arbetsrapport' as const,commit:reportCommit(run),metrics:[
    run.newBaseTasks == null ? 'Nya grunduppgifter: ej uppmätt' : run.newBaseTasks+' nya grunduppgifter',
    run.newAudioFiles == null ? 'Nya ljudfiler: ej uppmätt' : run.newAudioFiles+' nya ljudfiler'
   ].join(' · ')
  })),
  ...(progress.gui && !(progress.runs ?? []).some(run=>run.id===progress.gui?.checkpoint) ? [{
   id:'gui-'+progress.gui.checkpoint,date:progress.gui.date,stream:'Design och gränssnitt' as Stream,
   title:'GUI-kontroll '+progress.gui.checkpoint,detail:progress.gui.summary,
   remaining:progress.gui.remaining,kind:'Arbetsrapport' as const
  }] : [])
 ];
 // Git history is a separately labelled code audit. A commit is not counted as a new word,
 // accepted sound exercise, passed device test, or a verified Cloudflare deployment.
 const codeRows:ActivityItem[] = (progress.gitActivity?.commits ?? []).map(commit=>({
  id:'commit-'+commit.sha,date:commit.date,
  stream:(commit.area==='Huvudspelet och innehåll'?'Huvudspelet':commit.area) as Stream,
  title:commit.subject, kind:'Kodändring' as const, commit:commit.sha,
  detail:commit.filesChanged+' ändrade filer i GitHub. Kodändring – innehållsgranskning, enhetstest och publicering måste verifieras separat.'
 }));
 const activities=[...reportRows,...codeRows].filter(item=>Number.isFinite(Date.parse(item.date))).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
 const latestReport=reportRows.filter(x=>Number.isFinite(Date.parse(x.date))).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))[0];
 const latestCode=codeRows.filter(x=>Number.isFinite(Date.parse(x.date))).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))[0];
 const reportingLag=!!(latestCode&&(!latestReport||Date.parse(latestCode.date)-Date.parse(latestReport.date)>12*60*60*1000));
 const cutoff=period==='all'?-Infinity:Date.now()-Number(period)*86400000;
 const shown=activities.filter(item=>Date.parse(item.date)>=cutoff && (stream==='all'||item.stream===stream) && (source==='all'||item.kind===source));
 const coverage=progress.gitActivity?.coverage ?? 'unavailable';
 return <section aria-label="Senaste utvecklingsarbetet" className="space-y-4 rounded-xl border p-4">
  <div><h2 className="text-xl font-bold">Senaste utvecklingsarbetet</h2><p className="text-sm text-muted-foreground">Gemensam historik från arbetsrapporter och kodändringar. Visar vad som har registrerats, inte en obekräftad procentsats för vad som är färdigt.</p></div>
  <div className="grid gap-2 sm:grid-cols-3">
   <div className="rounded-lg bg-muted p-3"><p className="text-xs text-muted-foreground">Senaste rapporterade arbete</p><p className="font-semibold">{latestReport?date(latestReport.date):'Ej registrerat'}</p></div>
   <div className="rounded-lg bg-muted p-3"><p className="text-xs text-muted-foreground">Senaste sparade kodändring</p><p className="font-semibold">{latestCode?date(latestCode.date):'Ej tillgänglig'}</p></div>
   <div className="rounded-lg bg-muted p-3"><p className="text-xs text-muted-foreground">Byggd version</p><p className="font-semibold">{progress.commit?.slice(0,8)??'Okänd'}</p><p className="text-xs text-muted-foreground">Byggd {date(progress.builtAt)}</p></div>
  </div>
  {reportingLag&&<p role="status" className="rounded-lg border border-amber-500 p-3 text-sm">Rapporteringsglapp: kodhistoriken innehåller nyare ändringar än den senast registrerade arbetsrapporten. Kodändringarna visas, men nya ord/övningar kan inte räknas utan separat verifiering.</p>}
  {coverage==='unavailable' ? <p className="rounded-lg border p-3 text-sm">Git-historiken kunde inte läsas i byggmiljön. Kodändringar kan saknas i tidslinjen.</p> : <p className="text-xs text-muted-foreground">Kodhistorik: {coverage==='shallow'?'begränsad av ett ytligt Git-arkiv':'upp till 100 senaste commits från byggmiljön'}. Äldre kodändringar kan saknas. Arbetsrapporter och kodhistorik är separata källor och kan beskriva samma förändring.</p>}
  <div className="flex flex-wrap items-end gap-3">
   <label className="text-sm">Period <select aria-label="Aktivitetsperiod" className="ml-1 rounded border bg-background p-2" value={period} onChange={e=>setPeriod(e.target.value as '1'|'7'|'30'|'all')}><option value="1">Senaste 24 timmarna</option><option value="7">7 dagar</option><option value="30">30 dagar</option><option value="all">Hela tillgängliga historiken</option></select></label>
   <label className="text-sm">Arbetsområde <select aria-label="Arbetsområde" className="ml-1 rounded border bg-background p-2" value={stream} onChange={e=>setStream(e.target.value as 'all'|Stream)}><option value="all">Alla</option><option value="Huvudspelet">Huvudspelet</option><option value="Bornholmslek">Bornholmslek</option><option value="Design och gränssnitt">Design och gränssnitt</option><option value="Rapportering">Rapportering</option><option value="Övrig kod">Övrig kod</option></select></label>
   <label className="text-sm">Källa <select aria-label="Händelsekälla" className="ml-1 rounded border bg-background p-2" value={source} onChange={e=>setSource(e.target.value as typeof source)}><option value="all">Alla</option><option value="Arbetsrapport">Arbetsrapporter</option><option value="Kodändring">GitHub-kod</option></select></label>
  </div>
  <p className="text-sm">{shown.length} händelser i urvalet. Godkända spelposter, övningsvarianter, designändringar och commits räknas aldrig samman till ett gemensamt antal.</p>
  {shown.length===0?<p className="rounded-md bg-muted p-3 text-sm">Inga registrerade händelser i urvalet. Välj längre period eller en annan källa. Detta betyder inte att inget arbete har utförts.</p>:
   <ol className="space-y-3">{shown.slice(0,40).map(item=><li key={item.id} className="rounded-lg border p-3 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{item.stream} · {item.kind}</span><span className="text-muted-foreground">{date(item.date)}</span></div>
    <p className="mt-1 font-medium">{item.title}</p>
    <p className="mt-1">{item.detail}</p>
    {item.metrics&&<p className="mt-1 font-medium">{item.metrics}</p>}
    {item.remaining&&<p className="mt-1 text-muted-foreground">Nästa steg: {item.remaining}</p>}
    {item.commit&&<a className="mt-1 inline-block underline" href={'https://github.com/JGrunander/blomkampen/commit/'+item.commit} target="_blank" rel="noreferrer">Visa GitHub-commit {item.commit.slice(0,8)}</a>}
   </li>)}</ol>}
  {shown.length>40&&<p className="text-sm text-muted-foreground">Visar de senaste 40 av {shown.length} händelser. Välj källfilter eller arbetsområde för att begränsa urvalet.</p>}
 </section>;
}

const starter = publishedIcelandicOrdinaryLaunch;
const starterRounds = starter && createIcelandicOrdinaryRoundPicker(starter.bank, starter.review, starter.levels);
const plannedLanguages = Object.entries(progress.languages as Record<string, {status: string; remaining: string}>)
 .filter(([code]) => !languageCodes.includes(code as ContentLanguage) && (code !== 'is' || !starterRounds));

function IcelandicStarterBank() {
 if (!starterRounds) return null;
 const directions = [
  {code: 'is', label: 'Isländska ord med svenska ledtrådar'},
  {code: 'sv', label: 'Svenska ord med isländska ledtrådar'},
 ] as const;
 return <section aria-label="Isländska startbanken" className="rounded-xl border p-4 space-y-2">
  <h3 className="font-bold">Isländska startbanken</h3>
  <div className="overflow-x-auto">
   <table className="w-full text-left text-sm">
    <caption className="py-2 text-left">Unika ordsvar i det inlästa bygget</caption>
    <thead><tr>{['Spelriktning', 'Lätt', 'Medel', 'Svår'].map(label => <th key={label} scope="col" className="p-2">{label}</th>)}</tr></thead>
    <tbody>{directions.map(({code, label}) => <tr key={code} className="border-t">
     <th scope="row" className="p-2">{label}</th>
     {WORD_LEVELS.map(level => <td key={level} className="p-2 tabular-nums">{starterRounds.countWords(code, level)}</td>)}
    </tr>)}</tbody>
   </table>
  </div>
  <p className="text-sm text-muted-foreground">Språkets fullständiga ordmål och provspelning i produktion följs separat i arbetslistan.</p>
 </section>;
}

export default function ProgressOverview(){
 const [versionCheck,setVersionCheck] = useState('');
 const [newer,setNewer] = useState(false);
 async function checkVersion(){
  setVersionCheck('Kontrollerar sidversion…');
  try {
   const response=await fetch('/build-info.json?check='+Date.now(),{cache:'no-store'});
   if(!response.ok)throw new Error('Version unavailable');
   const latest=await response.json();
   if(typeof latest.fingerprint!=='string')throw new Error('Invalid version');
   const changed=latest.fingerprint!==progress.fingerprint;
   setNewer(changed);
   setVersionCheck(changed?'En annan version finns på servern. Ladda om för att läsa den. Spara eller exportera först eventuella lokala ändringar.':'Den inlästa versionen matchar serverns version.');
  } catch {setVersionCheck('Kunde inte kontrollera serverns version. Tabellen visar den inlästa versionen.');}
 }
 useEffect(()=>{void checkVersion();const timer=window.setInterval(()=>void checkVersion(),60000);return ()=>window.clearInterval(timer);},[]);
 return <section aria-label="Arbetsstatus" className="space-y-4">
  <ProgressDashboard />
  <PendingIntegrationPanel />
  <ActivityFeed />
  <div className="rounded-xl border bg-muted/40 p-4 space-y-2">
   <h2 className="text-lg font-bold">Aktuellt arbetsläge</h2>
   <p className="text-sm">Gemensamma spelkatalogen innehåller {publishedCatalog.entries.length} godkända övningsposter på {languageCodes.length} språk.</p>
   <p className="text-sm">Senaste ordkatalogkontroll: {progress.reviewedAt ? date(progress.reviewedAt) : 'saknas'}{progress.checkpoint ? ` · ${progress.checkpoint}` : ''}. Byggd {date(progress.builtAt)}.</p>
   {progress.soundPlay?.checkpoint && <p className="text-sm font-semibold">Separat språkström: ljudlekar ({progress.soundPlay.active}) · {progress.soundPlay.checkpoint}. Ordinarie arbetslistan och Bornholmslek fortsätter självständigt med separata kontrollpunkter.</p>}
   <p className="text-xs text-muted-foreground">Inläst version: {progress.fingerprint}{progress.commit ? ` · GitHub ${progress.commit.slice(0,8)}` : ' · GitHub-version saknas i byggmiljön'}. Lokala utkast påverkar inte denna översikt.</p>
   <div className="flex flex-wrap items-center gap-2"><Button variant="outline" size="sm" onClick={()=>void checkVersion()}>Kontrollera sidversion</Button>{newer&&<Button size="sm" onClick={()=>window.location.reload()}>Ladda om sidan</Button>}<p role="status" className="text-sm">{versionCheck}</p></div>
   <p className="text-sm text-muted-foreground">Versionskontrollen jämför med denna webbplats. Den bevisar inte att senaste GitHub-ändringen är publicerad. Arbetsstatus uppdateras från arbetslistan vid varje nytt bygge.</p>
  </div>
  {progress.gui && <aside aria-label="GUI och spelregler" className="rounded-xl border p-4 space-y-1 text-sm">
   <h3 className="font-bold">GUI och spelregler · separat kontrollpunkt</h3>
   <p>Senaste GUI-kontroll: {progress.gui.checkpoint} · {date(progress.gui.date)}.</p>
   <p>{progress.gui.summary}</p><p>Återstår: {progress.gui.remaining}</p>
   <p className="text-xs text-muted-foreground">Redovisas separat från ordkatalogens och ljudlekarnas antal. En GUI-kontroll godkänner inte språk, uppläsning eller fysisk enhetskontroll.</p>
  </aside>}
  <div className="overflow-x-auto rounded-xl border"><table className="w-full text-left text-sm"><caption className="p-3 text-left font-semibold">Språk: innehåll och återstående arbete</caption><thead className="bg-muted"><tr>{['Språk','Arbetsstatus','Godkända poster','Bornholmsleken · unika ord','Unika ord totalt','Lätt','Medel','Svår','Kategorier','Återstår / senast kontrollerat'].map(label=><th key={label} className="p-3">{label}</th>)}</tr></thead><tbody>{rows.map(row=><tr key={row.code} className="border-t align-top"><th className="p-3">{row.name}</th><td className="p-3 font-semibold">{row.status}</td><td className="p-3 tabular-nums">{row.entries || '—'}</td><td className="p-3 tabular-nums">{row.soundWords}</td><td className="p-3 tabular-nums font-semibold">{row.allWords}</td>{WORD_LEVELS.map(level=><td key={level} className="p-3 tabular-nums">{row.entries ? row.levels[level] : '—'}</td>)}<td className="p-3">{row.entries ? row.categories : '—'}</td><td className="min-w-64 p-3">{row.remaining}{row.date&&<span className="mt-1 block text-xs text-muted-foreground">Kontrollerat {date(row.date)}</span>}</td></tr>)}</tbody></table></div>
  <IcelandicStarterBank />
  <div className="rounded-xl border p-4 space-y-2"><h3 className="font-bold">Kommande språk i arbetslistan</h3>
   <p className="text-sm text-muted-foreground">Dessa språk visas som planerade eller pågående utvecklingsarbeten enligt arbetslistan.</p>
   {plannedLanguages.length===0 ? <p className="text-sm">Inga ytterligare språk registrerade i arbetslistan.</p> :
    <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th className="p-2">Språk</th><th className="p-2">Arbetsstatus</th><th className="p-2">Återstår</th></tr></thead><tbody>{plannedLanguages.map(([code,row])=><tr className="border-t" key={code}><th scope="row" className="p-2">{plannedNames[code]??code}</th><td className="p-2">{row.status}</td><td className="p-2">{row.remaining}</td></tr>)}</tbody></table></div>}
  </div>
  <p className="text-sm text-muted-foreground">Bornholmsleken räknar orden i språkets bildbank. Unika ord totalt räknar varje ord en gång per språk i Bornholmsleken och de godkända listorna tillsammans. Lätt, Medel och Svår räknar unika spelbara svar per nivå, inklusive Barnvisor. Prov, Babblarna och teckenspråk ingår inte. Antal poster eller kategorier innebär inte att ett språk är färdiggranskat. ”Klart för överenskommen omfattning” gäller språkarbetet; den gemensamma slutöversynen redovisas separat.</p>
  {progress.counters.length>0&&<div className="rounded-xl border p-4"><h3 className="font-bold">Pågående språk: avgränsad återstående granskning</h3><ul className="list-disc pl-5 text-sm">{progress.counters.map(text=><li key={text}>{text}</li>)}</ul><p className="mt-2 text-sm text-muted-foreground">Detta är ett kontrollurval, inte ett totalmått eller en procent för hela språkets färdigställande.</p></div>}
  <div className="overflow-x-auto rounded-xl border"><table className="w-full text-left text-sm"><caption className="p-3 text-left font-bold">Prioriterade ljudlekar · separat från ordkatalogen</caption><thead className="bg-muted"><tr>{['Språk','Status','Grunduppgifter','Kvarvarande kontroller'].map(label=><th key={label} className="p-3">{label}</th>)}</tr></thead><tbody>{(progress.soundPlay?.languages ?? []).filter(row=>languageCodes.includes(row.code as ContentLanguage)).map(row=><tr key={row.code} className="border-t align-top"><th className="p-3">{publishedCatalog.languageVariants[row.code as ContentLanguage]?.name ?? plannedNames[row.code] ?? row.code}</th><td className="p-3">{row.status}</td><td className="p-3">{row.baseTasks ?? 'Ej inventerat'}</td><td className="p-3 min-w-64">{row.remaining}</td></tr>)}</tbody></table><p className="p-3 text-sm">Grunduppgifter, bildvarianter och katalogposter är olika mått. En bildbank eller ett godkänt datatest innebär inte att uttal, språk och fysisk iPad är verifierade.</p></div>
  <div className="overflow-x-auto rounded-xl border"><table className="w-full text-left text-sm"><caption className="p-3 text-left font-bold">Inventerade ljudmoment · faktisk bank</caption><thead className="bg-muted"><tr>{['Språk / moment','Grunduppgifter','Rundvarianter','Olika bildfacit','Klippkopplingar'].map(label=><th key={label} className="p-3">{label}</th>)}</tr></thead><tbody>{(progress.soundPlay?.languages ?? []).flatMap(language=>Object.entries(language.moments).map(([mode,counts])=><tr key={language.code+mode} className="border-t"><th className="p-3">{language.code} / {soundModeNames[mode] ?? mode}</th><td className="p-3">{counts.baseTasks}</td><td className="p-3">{counts.variants}</td><td className="p-3">{counts.distinctPictureAnswers}</td><td className="p-3">{counts.distinctClips}</td></tr>))}</tbody></table><p className="p-3 text-sm">Alla lägen och stegvis kurs återanvänder samma bank; summera inte deras rader. Lyssningsminne är separat. Räkneuppgifter har talfacit och inga bildfacit. Klippkoppling är inte provlyssning. Varianter är kombinationer av fråga, facit och alternativ, inte ytterligare målord.</p></div>
  {(progress.soundPlay?.runs ?? []).map(run=><div key={run.id} className="rounded-xl border p-4 text-sm"><h3 className="font-bold">Ljudlekskontroll {run.id} · {date(run.date)}</h3><p>{run.summary}</p><p className="mt-1">{run.newBaseTasks} nya och {run.replacedBaseTasks} ersatta grunduppgifter · {run.newAudioFiles} nya ljudfiler · {run.newEntries} katalogposter. {run.reviewedCountTasks} räknefacit och {run.reviewedFinalSoundTasks} slutljudspar språkgranskade i detta block. Rim-/initialljudsuppgifter granskade: {run.reviewedPhonologyTasks ?? 'Ej redovisat'}. Sammansättningsuppgifter granskade: {run.reviewedCompoundTasks ?? 'Ej redovisat'}. Rättade grunduppgifter: {run.correctedBaseTasks ?? 'Ej redovisat'}. Språkgranskning är skild från provlyssning. {run.variants} rundvarianter i huvudspåret; {run.newVariantIdentities} utbytta där. Minnesvarianter utbytta i blocket: {run.newMemoryVariantIdentities ?? 'Ej redovisat'}. Bildbenämningar granskade: {run.reviewedPictureNames ?? 'Ej redovisat'}, ändrade: {run.changedPictureNames ?? 'Ej redovisat'}.</p><p className="mt-1">Nästa: {run.remaining}</p></div>)}
  <div className="overflow-x-auto rounded-xl border"><table className="w-full text-left text-sm"><caption className="p-3 text-left font-bold">Senaste ordkörningar</caption><thead className="bg-muted"><tr>{['Datum / språk','Resultat','Nya poster','Granskade ledtrådspar','Totalt i språket','Utfört / nästa steg'].map(label=><th key={label} className="p-3">{label}</th>)}</tr></thead><tbody>{(progress.runs ?? []).slice(0,20).map(run=><tr key={run.id} className="border-t align-top"><th className="p-3">{date(run.date)}<br/>{publishedCatalog.languageVariants[run.language as ContentLanguage]?.name ?? plannedNames[run.language] ?? run.language}<span className="block text-xs font-normal">{run.id}</span></th><td className="p-3">{run.outcome}{run.commit&&<a className="block underline" href={'https://github.com/JGrunander/blomkampen/commit/'+run.commit} target="_blank" rel="noreferrer">GitHub {run.commit.slice(0,8)}</a>}</td><td className="p-3">{run.newEntries ?? 'Ej redovisat'}</td><td className="p-3">{run.reviewedPairs ?? 'Ej redovisat'}</td><td className="p-3">{run.publishedEntries ?? 'Ej redovisat'}</td><td className="min-w-72 p-3">{run.summary}<p className="mt-1 text-muted-foreground">Nästa: {run.remaining}</p></td></tr>)}</tbody></table><p className="p-3 text-sm text-muted-foreground">Nya poster och granskning redovisas separat. Noll nya poster kan innebära att befintligt innehåll har granskats eller rättats. Saknade uppgifter visas som ej redovisade. Historiken börjar med kontrollpunkt danish75; äldre körningar är inte fullständigt införda. Nya serverversioner kontrolleras varje minut utan att lokala ändringar raderas.</p></div>
  <div className="rounded-xl border p-4"><h3 className="font-bold">Efter språken</h3><ul className="space-y-2 mt-2">{progress.stages.map(stage=><li key={stage.title} className="text-sm"><strong>{stage.title}: {stage.status}.</strong> {stage.remaining}</li>)}</ul></div>
 </section>;
}
