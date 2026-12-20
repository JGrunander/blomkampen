import LanguageFlagSelector, {type IcelandicLanguageChoice} from './LanguageFlagSelector';
import {gameText} from '@/content/gameLocale';
export type Language=import('@/content/validation').ContentLanguage;
export default function LanguageSelector({language,onLanguageChange,disabled,icelandic,launchEdition,available}:{language:Language;onLanguageChange:(language:Language)=>void;disabled?:boolean;launchEdition?:boolean;available?:Language[];entryId?:string;supportLanguage?:string;icelandic?:IcelandicLanguageChoice}){
 return <LanguageFlagSelector launchEdition={launchEdition} label={gameText(language,'Ord på:','Word in:','Реч на:')} language={language} disabled={disabled} available={available} restrictAvailable={!!available} icelandic={icelandic} onChange={onLanguageChange}/>;
}
