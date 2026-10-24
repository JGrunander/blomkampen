import {useNavigate} from 'react-router-dom';
import {Button} from './ui/button';
import LanguageFlagSelector from './LanguageFlagSelector';
import {publishedCatalog} from '@/content/runtime';
export type Language='sv'|'en'|'sr';
export default function LanguageSelector({language,onLanguageChange,disabled,entryId,supportLanguage}:{language:Language;onLanguageChange:(language:Language)=>void;disabled?:boolean;entryId?:string;supportLanguage?:string}){
 const navigate=useNavigate();
 const wholeWords=()=>{const params=new URLSearchParams({lang:language,mode:'words',support:supportLanguage??language});if(entryId)params.set('entry',entryId);navigate('/?'+params);};
 return <div className="flex flex-wrap items-center justify-center gap-2"><LanguageFlagSelector label="Ord på:" language={language} disabled={disabled} onChange={next=>{
  if(next==='sv'||next==='en'||next==='sr')onLanguageChange(next);
  else {const source=publishedCatalog.entries.find(e=>e.entryId===entryId);const params=new URLSearchParams({lang:next,mode:'words',support:supportLanguage??language});if(source)params.set('concept',source.conceptId);navigate('/?'+params);}
 }}/><Button variant="ghost" size="sm" className="rounded-full underline" onClick={wholeWords}>Hela ord</Button></div>;
}
