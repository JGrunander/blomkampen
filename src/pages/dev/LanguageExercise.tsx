import {lazy,Suspense} from "react";
const CountryMap=lazy(()=>import("@/components/CountryMap"));
import { useState } from 'react';
import { answerMatches } from '@/content/answers';
import { publishedCatalog } from '@/content/runtime';
import type { ContentEntry } from '@/content/validation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
export default function LanguageExercise({entry,definition=publishedCatalog.languageVariants[entry.language]}:{entry:ContentEntry;definition?: import('@/content/validation').LanguageDefinition}) {
 const [answer,setAnswer]=useState(''),[composing,setComposing]=useState(false),[result,setResult]=useState<boolean|null>(null);
 return <form className="space-y-4" onSubmit={e=>{e.preventDefault();if(composing||!answer.trim())return;setResult(answerMatches(entry,answer,definition));}}>
  {entry.reviewStatus!=='published'&&<p className="rounded-md bg-muted p-2 text-sm">Provövning av utkast – språkgranskning återstår.</p>}
  <p className="text-xl">{entry.hint}</p>
  {entry.geoEntityId&&<Suspense fallback={<p>Laddar karta…</p>}><CountryMap code={entry.geoEntityId.split(":")[1]} word={entry.geoEntityId.startsWith("capital:")?entry.acceptedAnswers[0]:undefined} className="mx-auto max-h-64 w-full rounded-xl"/></Suspense>}
  <label className="block">Ditt svar<Input value={answer} lang={entry.language==='zh-Hans'?'zh-CN':entry.language} autoComplete="off" spellCheck={false} onChange={e=>{setAnswer(e.target.value);setResult(null);}} onCompositionStart={()=>setComposing(true)} onCompositionEnd={()=>setComposing(false)} onKeyDown={e=>{if(e.nativeEvent.isComposing||e.keyCode===229){e.preventDefault();e.stopPropagation();}}}/></label>
  <Button type="submit" disabled={composing||!answer.trim()}>Kontrollera svar</Button>
  {result!==null&&<p role="status">{result?'Rätt!':'Försök igen.'}</p>}
  <details><summary>Visa svar och läsning</summary><p>{entry.acceptedAnswers.join(' / ')}</p>{entry.reading&&<p>{entry.reading}</p>}</details>
 </form>;
}
