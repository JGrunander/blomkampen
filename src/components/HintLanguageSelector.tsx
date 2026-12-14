import {gameText} from '@/content/gameLocale';
import LanguageFlagSelector, {type IcelandicLanguageChoice} from './LanguageFlagSelector';
import type {ContentLanguage} from '@/content/validation';
export type HintLanguage=ContentLanguage;
export default function HintLanguageSelector({hintLanguage,onHintLanguageChange,disabled,available,uiLanguage='sv',icelandic,launchEdition}:{hintLanguage:HintLanguage;onHintLanguageChange:(language:HintLanguage)=>void;disabled?:boolean;launchEdition?:boolean;available?:ContentLanguage[];uiLanguage?:ContentLanguage;icelandic?:IcelandicLanguageChoice}){
 return <LanguageFlagSelector launchEdition={launchEdition} flagStyle="crayon" label={gameText(uiLanguage,'Ledtråd på:','Hint in:','Наговештај на:')} language={hintLanguage} onChange={onHintLanguageChange} disabled={disabled} available={available} icelandic={icelandic}/>;
}
