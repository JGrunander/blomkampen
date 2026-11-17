import {gameText} from '@/content/gameLocale';
import LanguageFlagSelector from './LanguageFlagSelector';
import type {ContentLanguage} from '@/content/validation';
export type HintLanguage=ContentLanguage;
export default function HintLanguageSelector({hintLanguage,onHintLanguageChange,disabled,available,uiLanguage='sv'}:{hintLanguage:HintLanguage;onHintLanguageChange:(language:HintLanguage)=>void;disabled?:boolean;available?:ContentLanguage[];uiLanguage?:ContentLanguage}){
 return <LanguageFlagSelector flagStyle="crayon" label={gameText(uiLanguage,'Ledtråd på:','Hint in:','Наговештај на:')} language={hintLanguage} onChange={onHintLanguageChange} disabled={disabled} available={available}/>;
}
