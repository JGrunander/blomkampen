import { usePortraitTitleFit } from '@/hooks/usePortraitTitleFit';
import * as Dialog from '@radix-ui/react-dialog';
import { aboutGame } from '@/content/aboutGame';
import { gameTitles } from '@/content/gameLocale';
import type { ContentLanguage } from '@/content/validation';
import { GameInfoDialog, InfoSymbol } from './GameInfoDialog';

type Props = { language: ContentLanguage; open: boolean; onOpenChange: (open: boolean) => void };
export function GameAbout({ language, open, onOpenChange }: Props) {
 const copy = aboutGame[language] ?? aboutGame.en;
 const titleRef = usePortraitTitleFit(gameTitles[language]);
 return <Dialog.Root open={open} onOpenChange={onOpenChange}>
  <Dialog.Trigger asChild>
   <button ref={titleRef} type="button" className="parklek-title game-about-trigger" aria-label={copy.title} title={copy.title}>
    {Array.from(gameTitles[language]).map((ch, i) => <span key={i}>{ch}</span>)}
    <InfoSymbol className="game-info-badge" />
   </button>
  </Dialog.Trigger>
  <GameInfoDialog copy={copy} language={language} />
 </Dialog.Root>;
}
