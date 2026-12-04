import {useState} from 'react';
import {PracticeRound} from '@/components/MultilingualPracticeGame';
import {publishedCatalog} from '@/content/runtime';
import type {ContentEntry,LanguageDefinition} from '@/content/validation';
export default function LanguageExercise({entry,definition=publishedCatalog.languageVariants[entry.language]}:{entry:ContentEntry;definition?:LanguageDefinition}){
 const [round,setRound]=useState(0);
 const bank={...publishedCatalog,languageVariants:{...publishedCatalog.languageVariants,[entry.language]:definition}};
 return <>{entry.reviewStatus!=='published'&&<p className="rounded border p-2 text-sm">Provövning av utkast – språkgranskning återstår.</p>}<PracticeRound key={entry.entryId+':'+round} entry={entry} bank={bank} supportLanguage={entry.language} onNext={()=>setRound(n=>n+1)}/></>;
}
