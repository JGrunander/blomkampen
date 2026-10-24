import { useState } from 'react';
import { Link } from 'react-router-dom';
import { publishedCatalog as catalog } from '@/content/runtime';
import {SUPPORTED_LANGUAGES as languageIds} from '@/content/workflow';
import type { ContentLanguage } from '@/content/validation';
import LanguageExercise from './dev/LanguageExercise';
import { Button } from '@/components/ui/button';
export default function LanguagePractice() {
 const [language,setLanguage]=useState<ContentLanguage>('de'),[index,setIndex]=useState(0);
 const entries=catalog.entries.filter(e=>e.language===language&&e.reviewStatus==='published'&&e.exerciseType!=='swedish-sign');
 return <main className="mx-auto max-w-xl space-y-5 p-6"><Link className="underline" to="/">Tillbaka till Blomkampen</Link><h1 className="text-3xl font-bold">Språkövningar</h1><p>Öva med hela ord. Svaren följer respektive språks skrivregler.</p><label className="block">Språk<select className="ml-3 rounded border bg-background p-2" value={language} onChange={e=>{setLanguage(e.target.value as ContentLanguage);setIndex(0);}}>{languageIds.map(l=><option value={l} key={l}>{catalog.languageVariants[l].name}</option>)}</select></label>{entries.length?<><LanguageExercise key={entries[index%entries.length].entryId} entry={entries[index%entries.length]}/><Button variant="outline" onClick={()=>setIndex(i=>i+1)}>Nästa ord</Button><p>{entries.length} publicerade övningar.</p></>:<p role="status">Inga språkgranskade övningar har publicerats för detta språk ännu.</p>}</main>;
}
