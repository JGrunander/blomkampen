import LanguageFlagSelector, {type IcelandicLanguageChoice} from './LanguageFlagSelector';
import {gameText} from '@/content/gameLocale';
export type Language=import('@/content/validation').ContentLanguage;
export default function LanguageSelector({language,uiLanguage=language,onLanguageChange,disabled,icelandic,launchEdition}:{language:Language;uiLanguage?:Language;onLanguageChange:(language:Language)=>void;disabled?:boolean;launchEdition?:boolean;entryId?:string;supportLanguage?:string;icelandic?:IcelandicLanguageChoice}){
 return <LanguageFlagSelector launchEdition={launchEdition} label={gameText(uiLanguage,'Ord på:','Word in:','Реч на:')} language={language} disabled={disabled} icelandic={icelandic} onChange={onLanguageChange}/>;
}
