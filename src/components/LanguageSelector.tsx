import LanguageFlagSelector, {type IcelandicLanguageChoice} from './LanguageFlagSelector';
import {gameText} from '@/content/gameLocale';
export type Language=import('@/content/validation').ContentLanguage;
export default function LanguageSelector({language,onLanguageChange,disabled,icelandic}:{language:Language;onLanguageChange:(language:Language)=>void;disabled?:boolean;entryId?:string;supportLanguage?:string;icelandic?:IcelandicLanguageChoice}){
 return <LanguageFlagSelector label={gameText(language,'Ord på:','Word in:','Реч на:')} language={language} disabled={disabled} icelandic={icelandic} onChange={onLanguageChange}/>;
}
