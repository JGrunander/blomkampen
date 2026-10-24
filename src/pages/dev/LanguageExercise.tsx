import { useState } from 'react';
import { checkAnswer } from '@/content/catalog';
import type { ContentEntry } from '@/content/validation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
export default function LanguageExercise({entry}:{entry:ContentEntry}) {
 const [answer,setAnswer]=useState(''),[composing,setComposing]=useState(false),[result,setResult]=useState<boolean|null>(null);
 return <form className="space-y-4" onSubmit={e=>{e.preventDefault();if(composing||!answer.trim())return;setResult(checkAnswer(entry,answer));}}>
  {entry.reviewStatus!=='published'&&<p className="rounded-md bg-muted p-2 text-sm">Provövning av utkast – språkgranskning återstår.</p>}
  <p className="text-xl">{entry.hint}</p>
  <label className="block">Ditt svar<Input value={answer} lang={entry.language==='zh-Hans'?'zh-CN':entry.language} autoComplete="off" spellCheck={false} onChange={e=>{setAnswer(e.target.value);setResult(null);}} onCompositionStart={()=>setComposing(true)} onCompositionEnd={()=>setComposing(false)} onKeyDown={e=>{if(e.nativeEvent.isComposing||e.keyCode===229)e.stopPropagation();}}/></label>
  <Button type="submit" disabled={composing||!answer.trim()}>Kontrollera svar</Button>
  {result!==null&&<p role="status">{result?'Rätt!':'Försök igen.'}</p>}
  <details><summary>Visa svar och läsning</summary><p>{entry.acceptedAnswers.join(' / ')}</p>{entry.reading&&<p>{entry.reading}</p>}</details>
 </form>;
}
