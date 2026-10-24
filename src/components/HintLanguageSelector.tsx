import LanguageFlagSelector from './LanguageFlagSelector';
import type {ContentLanguage} from '@/content/validation';
export type HintLanguage=ContentLanguage;
export default function HintLanguageSelector({hintLanguage,onHintLanguageChange,disabled,available}:{hintLanguage:HintLanguage;onHintLanguageChange:(language:HintLanguage)=>void;disabled?:boolean;available?:ContentLanguage[]}){
 return <LanguageFlagSelector label="Ledtråd på:" language={hintLanguage} onChange={onHintLanguageChange} disabled={disabled} available={available}/>;
}
