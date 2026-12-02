import {learningGoalOptions} from '@/content/grammar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { catalog, languageIds, inspectImport } from '@/content/catalog';
import { validatePackage, type ContentPackage, type ContentEntry, type ContentLanguage } from '@/content/validation';
import { editedEntry, publicationIssues } from '@/content/workflow';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import LanguageExercise from './LanguageExercise';
import {draftDifferences,reconcileDraft} from '@/content/draftReconciliation';
import ProgressOverview from './ProgressOverview';
import { EditorDraftConflict, loadEditorDraft, writeEditorDraft, type EditorDraft } from '@/content/editorDraftStorage';
export function downloadJson(name:string,value:unknown){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)+'\n'],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const selectClass='min-h-10 max-w-full rounded-md border border-input bg-background px-3 text-sm';
type Category=ContentPackage['categories'][number];
const categoryName=(b:ContentPackage,e:ContentEntry,l:ContentLanguage=e.language)=>b.categories.find(c=>c.id===e.categoryIds[0])?.labels[l]??e.categoryLabel??e.categoryIds[0];
export default function ContentPanel(){
 const initialDraft: EditorDraft = { bank: catalog, baseRevision: catalog.revision ?? 1 };
 const [draft,setDraft]=useState(initialDraft);
 const {bank,baseRevision:draftBaseRevision}=draft;
 const [loading,setLoading]=useState(true);
 const [storageReady,setStorageReady]=useState(false);
 const [saving,setSaving]=useState(false);
 const token=useRef<string|null>(null);
 const writing=useRef(false);
 const [query,setQuery]=useState(''),[lang,setLang]=useState('all'),[category,setCategory]=useState('all'),[status,setStatus]=useState('all'),[page,setPage]=useState(0);
 const [message,setMessage]=useState(''),[issues,setIssues]=useState<string[]>([]),[edit,setEdit]=useState<ContentEntry|null>(null),[pending,setPending]=useState<ContentPackage|null>(null),[practice,setPractice]=useState<ContentEntry|null>(null),[editCategory,setEditCategory]=useState<Category|null>(null);
 const [reconciling,setReconciling]=useState(false),[selectedChanges,setSelectedChanges]=useState<Set<string>>(new Set());
 const differences=useMemo(()=>reconciling?draftDifferences(bank,catalog):[],[bank,reconciling]);
 const stale=draftBaseRevision!==(catalog.revision??1);
 const [reviewed,setReviewed]=useState(false),[coverageView,setCoverageView]=useState(false);
 useEffect(()=>{
   let active=true;
   void loadEditorDraft().then(saved=>{
     if(!active)return;
     token.current=saved.token;
     if(saved.draft)setDraft(saved.draft);
     setStorageReady(true);
   }).catch(()=>{
     if(active)setIssues(['Kunde inte läsa enhetens lokala utkast. Ladda om sidan innan du sparar.']);
   }).finally(()=>{
     if(active)setLoading(false);
   });
   return ()=>{active=false;};
 },[]);
 async function persist(next:EditorDraft|null,message:string){
   if(writing.current)return false;
   if(!storageReady){
     setIssues(['Lokalt utkast kunde inte läsas. Ladda om sidan innan du sparar.']);
     return false;
   }
   writing.current=true;
   setSaving(true);
   try{
     token.current=await writeEditorDraft(next,token.current);
     setDraft(next??initialDraft);
     setPage(0);
     setIssues([]);
     setMessage(message);
     return true;
   }catch(error){
     setIssues([error instanceof EditorDraftConflict
       ? 'Utkastet har ändrats i en annan flik. Ladda om sidan innan du sparar igen.'
       : 'Kunde inte spara utkastet på enheten. Kontrollera ledigt utrymme och försök igen.']);
     return false;
   }finally{
     writing.current=false;
     setSaving(false);
   }
 }
 async function save(next:ContentPackage,baseRevision=draftBaseRevision){
   const result=validatePackage(next);
   if(!result.valid){
     setIssues(result.issues.slice(0,15).map(i=>`${i.entryId??''}: ${i.message}`));
     return false;
   }
   return persist({bank:next,baseRevision},'Sparat på denna enhet. Exportera ordbanken när ändringarna är klara.');
 }
 const duplicateKeys=useMemo(()=>{const counts=new Map<string,number>();bank.entries.forEach(e=>{const k=e.language+'|'+e.acceptedAnswers[0].normalize('NFC').toLocaleUpperCase(bank.languageVariants[e.language].locale);counts.set(k,(counts.get(k)??0)+1);});return counts;},[bank]);
 const filtered=useMemo(()=>bank.entries.filter(e=>(lang==='all'||e.language===lang)&&(category==='all'||e.categoryIds.includes(category))&&(status==='all'||(status==='duplicates'?(duplicateKeys.get(e.language+'|'+e.acceptedAnswers[0].normalize('NFC').toLocaleUpperCase(bank.languageVariants[e.language].locale))??0)>1:e.reviewStatus===status))&&(!query||[e.displayWord,...e.acceptedAnswers,e.hint,e.entryId,e.conceptId,categoryName(bank,e)].join(' ').toLocaleLowerCase().includes(query.toLocaleLowerCase()))),[bank,lang,category,status,query,duplicateKeys]);
 const concepts=useMemo(()=>{const groups=new Map<string,ContentEntry[]>();for(const e of bank.entries){if(e.source==='legacy'&&e.conceptId.startsWith('legacy.'))continue;groups.set(e.conceptId,[...(groups.get(e.conceptId)??[]),e]);}return [...groups];},[bank]);
 const filter=(fn:(s:string)=>void,value:string)=>{fn(value);setPage(0);};
 function change(patch:Partial<ContentEntry>){if(!edit)return;setEdit(editedEntry(edit,patch,bank));setReviewed(false);setIssues([]);}
 function openEntry(e:ContentEntry){setEdit(structuredClone(e));setReviewed(false);setIssues([]);}
 async function readFile(file:File|undefined){if(!file)return;if(file.size>15*1024*1024){setIssues(['Högst 15 MB per import.']);return;}try{const p=JSON.parse(await file.text());const result=inspectImport(p,bank);if(!result.valid){setIssues(result.issues.slice(0,15).map(i=>`${i.entryId??''}: ${i.message}`));return;}setPending(p);setIssues([]);}catch{setIssues(['Kunde inte läsa JSON-filen. Ingen data har ändrats.']);}}
 async function saveEntry(){if(!edit)return;const existing=bank.entries.find(e=>e.entryId===edit.entryId);const entries=existing?bank.entries.map(e=>e.entryId===edit.entryId?edit:e):[...bank.entries,edit];if(await save({...bank,entries}))setEdit(null);}
 function approve(){if(!edit||!reviewed)return;const problems=publicationIssues(bank,edit);if(problems.length){setIssues(problems.map(i=>i.message));return;}setEdit({...edit,reviewStatus:'published',partOfSpeechReviewed:!!edit.partOfSpeech});setMessage('Godkänd i utkastet. Spara ordet och exportera ordbanken för att föra in det.');}
 function newEntry(){const l=(lang==='all'?'sv':lang) as ContentLanguage;const mode=l==='ja'?'kana':l==='ko'?'hangul':l==='zh-Hans'?'hanzi-tiles':'alphabet';openEntry({entryId:'custom.'+crypto.randomUUID(),conceptId:'concept.'+crypto.randomUUID(),language:l,categoryIds:[category==='all'?bank.categories[0].id:category],displayWord:'',acceptedAnswers:[''],hint:'',difficulty:'easy',exerciseType:'vocabulary',reviewStatus:'draft',inputAlphabetId:l,inputMode:mode,...(['ja','ko','zh-Hans'].includes(l)?{reading:'',answerUnits:[],pronunciationSystem:l==='ja'?'kana' as const:l==='ko'?'hangul' as const:'pinyin' as const}:{})});}
 const errorBox=issues.length>0&&<div role="alert" className="rounded-lg border border-destructive p-3 text-sm"><strong>Kontrollera innehållet</strong><ul className="list-disc pl-5">{issues.map((s,i)=><li key={i}>{s}</li>)}</ul></div>;
 return <section className="space-y-5">
  <header><h1 className="text-2xl font-bold">Ord, kategorier och språk</h1></header>
  <ProgressOverview />
  <h2 className="text-lg font-bold">Lokalt redigeringsutkast</h2>
  {loading?<p role="status">Läser lokalt utkast…</p>:<>
  <p className="text-sm text-muted-foreground">{bank.entries.length} poster · {bank.categories.length} kategorier · {Object.keys(bank.languageVariants).length} språk i utkastet. Detta är din arbetskopia på denna enhet. Den ändrar inte statusöversikten eller elevernas spel.</p>
  {stale&&<p role="alert" className="rounded-lg border border-amber-500 p-3 text-sm">Ditt lokala utkast bygger på en äldre ordbank. Spara en återställningskopia och välj Jämför med senaste innan vanlig export. Att spara ett ord uppdaterar inte utkastets basversion.</p>}
  <div className="flex flex-wrap gap-2">
   <Button disabled={stale} onClick={()=>downloadJson('catalog.json',{...bank,baseRevision:draftBaseRevision})}>Exportera ordbank</Button>
   {stale&&<><Button variant="outline" onClick={()=>downloadJson('ordbank-aterstallningskopia.json',{baseRevision:draftBaseRevision,bank})}>Spara återställningskopia</Button><Button onClick={()=>{setSelectedChanges(new Set());setReconciling(true);}}>Jämför med senaste</Button></>}
   <label className="inline-flex min-h-10 cursor-pointer items-center rounded-md border px-4 text-sm font-medium focus-within:ring-2">Importera JSON<input aria-label="Importera ordpaket" type="file" accept=".json,application/json" className="sr-only" onChange={e=>{void readFile(e.target.files?.[0]);e.target.value='';}}/></label>
   <Button variant="outline" onClick={newEntry}>Nytt ord</Button>
   <Button variant="outline" onClick={()=>{setEditCategory({id:'custom-'+crypto.randomUUID(),labels:Object.fromEntries(languageIds.map(l=>[l,''])) as Category['labels']});setIssues([]);}}>Ny kategori</Button>
   <Button variant="outline" onClick={()=>setCoverageView(v=>!v)}>{coverageView?'Dölj språkmatris':'Visa språkmatris'}</Button>
   <Button variant="ghost" onClick={()=>downloadJson('ordpaket-mall.json',{...bank,packageId:'nytt-paket',entries:[],status:'draft'})}>Importmall</Button>
   <Button variant="ghost" disabled={saving} onClick={()=>{if(confirm('Radera alla lokala utkast och läs GitHub-versionen igen?'))void persist(null,'GitHub-versionen återläst.');}}>Återställ utkast</Button>
  </div>
  {message&&<p role="status" className="rounded-lg bg-muted p-3 text-sm">{message}</p>}{!edit&&!pending&&!editCategory&&errorBox}
  {coverageView&&<div className="overflow-x-auto rounded-xl border"><table className="w-full text-left text-xs"><caption className="p-3 text-left">Översättningstäckning för kopplade begrepp. De äldre listorna saknar ofta säker begreppskoppling och räknas inte som översättningar.</caption><thead><tr><th className="p-2">Begrepp</th>{languageIds.map(l=><th key={l} className="p-2">{l}</th>)}</tr></thead><tbody>{concepts.map(([id,entries])=><tr key={id} className="border-t"><th className="p-2 font-normal">{id}</th>{languageIds.map(l=>{const e=entries.find(e=>e.language===l);return <td key={l} className="p-2">{e?<button className="underline" onClick={()=>openEntry(e)}>{e.displayWord} {e.reviewStatus==='published'?'✓':'·'}</button>:'Saknas'}</td>;})}</tr>)}</tbody></table></div>}
  <div className="flex flex-wrap gap-2"><Input className="min-w-48 flex-1" aria-label="Sök ord och ledtrådar" placeholder="Sök ord, ledtråd eller ID…" value={query} onChange={e=>filter(setQuery,e.target.value)}/><select aria-label="Språk" className={selectClass} value={lang} onChange={e=>filter(setLang,e.target.value)}><option value="all">Alla språk</option>{languageIds.map(l=><option key={l} value={l}>{bank.languageVariants[l].name}</option>)}</select><select aria-label="Kategori" className={selectClass} value={category} onChange={e=>filter(setCategory,e.target.value)}><option value="all">Alla kategorier</option>{bank.categories.map(c=><option key={c.id} value={c.id}>{c.labels[(lang==='all'?'sv':lang) as ContentLanguage]}</option>)}</select><select aria-label="Status" className={selectClass} value={status} onChange={e=>filter(setStatus,e.target.value)}><option value="all">Alla statusar</option><option value="published">Godkända för bygge</option><option value="draft">Utkast</option><option value="reviewed">Granskade</option><option value="duplicates">Återkommande svar</option></select>{category!=='all'&&<Button variant="outline" onClick={()=>{setEditCategory(structuredClone(bank.categories.find(c=>c.id===category)!));setIssues([]);}}>Redigera kategori</Button>}</div>
  <p className="text-sm">{filtered.length} träffar. Samma svar kan förekomma i flera olika övningar.</p>
  <div className="overflow-x-auto rounded-xl border"><table className="w-full text-left text-sm"><thead className="bg-muted"><tr><th className="p-3">Ord</th><th>Språk / kategori</th><th>Ledtråd</th><th>Status</th><th><span className="sr-only">Åtgärder</span></th></tr></thead><tbody>{filtered.slice(page*40,(page+1)*40).map(e=><tr key={e.entryId} className="border-t"><td className="p-3 font-semibold">{e.displayWord}</td><td>{e.language}<br/>{categoryName(bank,e)}</td><td className="max-w-xs p-2">{e.hint}</td><td>{e.reviewStatus==='published'?'Godkänd för bygge':e.reviewStatus==='draft'?'Utkast':'Granskad'}</td><td className="p-2"><div className="flex gap-1"><Button size="sm" variant="outline" onClick={()=>openEntry(e)}>Redigera</Button><Button size="sm" variant="ghost" onClick={()=>setPractice(e)}>Prova</Button></div></td></tr>)}</tbody></table></div>
  <div className="flex items-center gap-3"><Button variant="outline" disabled={page===0} onClick={()=>setPage(p=>p-1)}>Föregående</Button><span>Sida {page+1} av {Math.max(1,Math.ceil(filtered.length/40))}</span><Button variant="outline" disabled={(page+1)*40>=filtered.length} onClick={()=>setPage(p=>p+1)}>Nästa</Button></div>
  <Dialog open={!!edit} onOpenChange={open=>!open&&!writing.current&&setEdit(null)}><DialogContent className="max-h-[90vh] overflow-auto"><DialogHeader><DialogTitle>Redigera ord · {edit?.language}</DialogTitle><DialogDescription>Ändringar återgår till utkast och behöver godkännas igen.</DialogDescription></DialogHeader>{edit&&<fieldset disabled={saving} className="min-w-0 space-y-3">{errorBox}<p className="text-sm font-bold">{edit.reviewStatus==='published'?'Godkänd för bygge':'Utkast'}</p><label className="block">Visat ord<Input value={edit.displayWord} onChange={e=>change({displayWord:e.target.value})}/></label><label className="block">Godkända svar, ett per rad<Textarea value={edit.acceptedAnswers.join('\n')} onChange={e=>change({acceptedAnswers:e.target.value.split('\n')})}/></label><label className="block">Ledtråd<Textarea value={edit.hint} onChange={e=>change({hint:e.target.value})}/></label><details><summary>Ledtrådar på andra språk</summary>{languageIds.filter(l=>l!==edit.language).map(l=><label className="my-2 block" key={l}>{bank.languageVariants[l].name}<Textarea aria-label={'Ledtråd på '+bank.languageVariants[l].name} value={edit.hintTranslations?.[l]?.hint??''} onChange={e=>{const translations={...edit.hintTranslations};if(e.target.value.trim())translations[l]={hint:e.target.value};else delete translations[l];change({hintTranslations:translations});}}/></label>)}</details><label className="flex gap-2"><input type="checkbox" checked={edit.caseSensitive??false} onChange={e=>change({caseSensitive:e.target.checked})}/>Skilj mellan stora och små bokstäver i helordsövningen</label><label className="block">Övningsvariant<Input value={edit.exerciseKey??''} onChange={e=>change({exerciseKey:e.target.value||undefined})}/></label><label className="block">Vag ledtråd<Input value={edit.vagueHint??''} onChange={e=>change({vagueHint:e.target.value})}/></label><label className="block">Kategori<select className={selectClass+' w-full'} value={edit.categoryIds[0]} onChange={e=>change({categoryIds:[e.target.value]})}>{bank.categories.map(c=><option key={c.id} value={c.id}>{c.labels[edit.language]}</option>)}</select></label><div className="grid grid-cols-2 gap-2"><label>Nivå<select className={selectClass+' w-full'} value={edit.difficulty} onChange={e=>change({difficulty:e.target.value as 'easy'|'hard'})}><option value="easy">Lätt</option><option value="hard">Svår</option></select></label><label>Ordklass<select className={selectClass+' w-full'} value={edit.partOfSpeech??''} onChange={e=>change({partOfSpeech:e.target.value||undefined})}><option value="">Ej granskad</option><option value="pronoun">Pronomen</option><option value="conjunction">Konjunktion</option><option value="subjunction">Subjunktion</option><option value="numeral">Räkneord</option><option value="na-adjective">Japanskt na-adjektiv</option><option value="adnominal">Adnominal</option><option value="adverbial-expression">Adverbialt uttryck</option><option value="adjectival-expression">Adjektiviskt uttryck</option><option value="verbal-expression">Verbuttryck</option><option value="noun">Substantiv</option><option value="proper-noun">Egennamn</option><option value="adjective">Adjektiv</option><option value="verb">Verb</option><option value="adverb">Adverb</option><option value="preposition">Preposition</option><option value="interjection">Interjektion</option><option value="particle">Partikel</option><option value="determiner">Bestämningsord</option><option value="classifier">Måttord</option><option value="suffix">Suffix</option><option value="letter">Bokstav</option><option value="tense">Äldre tempusklassning – välj Verb och träningsmål</option><option value="compound">Äldre sammansättningsklassning – välj ordklass och träningsmål</option><option value="other">Annan</option></select></label></div><fieldset className="space-y-1"><legend>Träningsmål (separata från ordklass)</legend>{learningGoalOptions.map(goal=><label key={goal.id} className="flex gap-2 text-sm"><input type="checkbox" checked={edit.learningGoals?.includes(goal.id)??false} onChange={e=>change({learningGoals:e.target.checked?[...new Set([...(edit.learningGoals??[]),goal.id])]:edit.learningGoals?.filter(id=>id!==goal.id)})}/>{goal.label}</label>)}</fieldset><label className="block">Begrepps-ID<Input value={edit.conceptId} onChange={e=>change({conceptId:e.target.value})}/></label><label className="block">Svarens alfabet<select className={selectClass+' w-full'} value={edit.inputAlphabetId} onChange={e=>change({inputAlphabetId:e.target.value as ContentLanguage})}>{languageIds.map(l=><option value={l} key={l}>{bank.languageVariants[l].name}</option>)}</select></label>{['zh-Hans','ja','ko'].includes(edit.language)&&<><label className="block">Läsning / uttal<Input value={edit.reading??''} onChange={e=>change({reading:e.target.value})}/></label>{edit.language==='zh-Hans'&&<label className="block">Svarstyp<select className={selectClass+' w-full'} value={edit.inputMode} onChange={e=>change({inputMode:e.target.value as ContentEntry['inputMode']})}><option value="hanzi-tiles">Kinesiska tecken</option><option value="pinyin">Pinyin med toner</option></select></label>}<p className="text-sm">IME-inmatningen får avslutas före rättning. Toner och tecken bevaras.</p></>}<p className="break-all text-xs text-muted-foreground">{edit.entryId}<br/>{edit.reviewNote}</p><label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={reviewed} onChange={e=>setReviewed(e.target.checked)}/>Jag har granskat svar, ledtråd och språkregler för denna övning.</label><div className="flex flex-wrap gap-2"><Button disabled={saving} onClick={saveEntry}>Spara ord</Button><Button variant="outline" disabled={!reviewed} onClick={approve}>Godkänn för bygge</Button><Button variant="ghost" onClick={()=>change({reviewStatus:'draft'})}>Markera som utkast</Button></div></fieldset>}</DialogContent></Dialog>
  <Dialog open={!!editCategory} onOpenChange={open=>!open&&!writing.current&&setEditCategory(null)}><DialogContent className="max-h-[90vh] overflow-auto"><DialogHeader><DialogTitle>Redigera kategori</DialogTitle><DialogDescription>Samma kategori-ID används i alla språk. Fyll i namnen innan du sparar.</DialogDescription></DialogHeader>{editCategory&&<fieldset disabled={saving} className="min-w-0 space-y-3">{errorBox}{languageIds.map(l=><label className="block" key={l}>{bank.languageVariants[l].name}<Input value={editCategory.labels[l]} onChange={e=>setEditCategory({...editCategory,labels:{...editCategory.labels,[l]:e.target.value}})}/></label>)}<Button disabled={saving} onClick={async()=>{const next={...bank,categories:[...bank.categories.filter(c=>c.id!==editCategory.id),editCategory]};if(await save(next))setEditCategory(null);}}>Spara kategori</Button></fieldset>}</DialogContent></Dialog>
  <Dialog open={!!pending} onOpenChange={open=>!open&&!writing.current&&setPending(null)}><DialogContent><DialogHeader><DialogTitle>Granska import</DialogTitle><DialogDescription>Importen ersätter endast matchande ID:n. Importerade poster blir utkast.</DialogDescription></DialogHeader>{errorBox}<details><summary>Visa ändringar i ord och kategorier</summary>{pending&&draftDifferences(pending,bank).map(d=><details key={d.key} className="my-2 rounded border p-2"><summary>{d.label}</summary><p>Nuvarande</p><pre className="max-h-48 overflow-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify(d.current,null,2)}</pre><p>Importerat</p><pre className="max-h-48 overflow-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify(d.local,null,2)}</pre></details>)}</details><p>{pending?.entries.length} poster. {pending?.entries.filter(e=>bank.entries.some(b=>b.entryId===e.entryId)).length} befintliga poster uppdateras.</p><Button disabled={saving} onClick={async()=>{if(!pending)return;const draft={...pending,entries:pending.entries.map(e=>({...e,reviewStatus:'draft' as const}))};const result=inspectImport(draft,bank);if(result.valid&&result.merged&&await save(result.merged))setPending(null);}}>Importera till lokalt utkast</Button></DialogContent></Dialog>
  <Dialog open={reconciling} onOpenChange={open=>{if(!writing.current)setReconciling(open);}}><DialogContent className="max-h-[90vh] overflow-auto"><DialogHeader><DialogTitle>Jämför med senaste ordbanken</DialogTitle><DialogDescription>Utgå från den senaste versionen. Markera bara lokala poster som du vill föra över. De blir utkast och behöver granskas igen. Nya poster i senaste versionen behålls.</DialogDescription></DialogHeader>{errorBox}<p>{differences.length} skillnader · {selectedChanges.size} valda.</p>{differences.map(d=><div className="rounded border p-2" key={d.key}><label className="flex gap-2 text-sm"><input type="checkbox" disabled={saving} checked={selectedChanges.has(d.key)} onChange={e=>setSelectedChanges(previous=>{const next=new Set(previous);if(e.target.checked)next.add(d.key);else next.delete(d.key);return next;})}/>Behåll lokal: {d.label}</label><details><summary>Visa båda versionerna</summary><p>Senaste version</p><pre className="max-h-48 overflow-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify(d.current,null,2)}</pre><p>Lokal version</p><pre className="max-h-48 overflow-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify(d.local,null,2)}</pre></details></div>)}<Button disabled={saving} onClick={async()=>{const next=reconcileDraft(bank,catalog,selectedChanges);if(await save(next,catalog.revision??1))setReconciling(false);}}>Utgå från senaste och för över valda ändringar</Button></DialogContent></Dialog>
  <Dialog open={!!practice} onOpenChange={open=>!open&&setPractice(null)}><DialogContent><DialogHeader><DialogTitle>Provövning · {practice?.language}</DialogTitle><DialogDescription>Kontrollera språk, svar och inmatning.</DialogDescription></DialogHeader>{practice&&<LanguageExercise key={practice.entryId} entry={practice} definition={bank.languageVariants[practice.language]}/>}</DialogContent></Dialog>
  </>}
 </section>;
}

