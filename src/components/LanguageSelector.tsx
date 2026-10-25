import LanguageFlagSelector from './LanguageFlagSelector';
import {gameText} from '@/content/gameLocale';
export type Language=import('@/content/validation').ContentLanguage;
export default function LanguageSelector({language,onLanguageChange,disabled}:{language:Language;onLanguageChange:(language:Language)=>void;disabled?:boolean;entryId?:string;supportLanguage?:string}){
 return <LanguageFlagSelector label={gameText(language,'Ord på:','Word in:','Реч на:')} language={language} disabled={disabled} onChange={onLanguageChange}/>;
}
