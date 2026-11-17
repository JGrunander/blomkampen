import {RotateCcw} from 'lucide-react';
import {Button} from './ui/button';
import {gameText} from '@/content/gameLocale';
import type {ContentLanguage} from '@/content/validation';

/** The same New word / two-second Undo action is used in either game location. */
export default function NewWordButton({
  language, onClick, canUndo=false, className=''
}:{
  language:ContentLanguage;
  onClick:()=>void;
  canUndo?:boolean;
  className?:string;
}) {
  const label=canUndo
    ? '↶ '+gameText(language,'Ångra','Undo','Поништи')
    : gameText(language,'Nytt ord','New word','Нова реч');
  return <Button
    type="button" variant="ghost" onClick={onClick}
    className={`game-new-word-button min-w-0 h-11 sm:h-12 rounded-full border border-teal-400/50 px-2.5 sm:px-4 flex items-center justify-center gap-1.5 sm:gap-2 bg-gradient-to-r from-[#5BC0BE] to-[#3A9E9B] hover:from-[#4AAFAD] hover:to-[#2F8D8A] shadow-md hover:shadow-lg transition-all duration-200 ${className}`}
  >
    <span className="game-new-word-icon flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-400 shadow-sm sm:h-8 sm:w-8">
      <RotateCcw aria-hidden="true" className="h-4 w-4 text-white sm:h-[18px] sm:w-[18px]" strokeWidth={3} />
    </span>
    <span className="game-new-word-label min-w-0 font-extrabold text-white text-sm sm:text-base whitespace-nowrap">
      {label}
    </span>
  </Button>;
}
