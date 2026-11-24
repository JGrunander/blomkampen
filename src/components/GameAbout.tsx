import { usePortraitTitleFit } from '@/hooks/usePortraitTitleFit';
import * as Dialog from '@radix-ui/react-dialog';
import { aboutGame, aboutSwedishWordGame } from '@/content/aboutGame';
import { gameTitles } from '@/content/gameLocale';
import type { ContentLanguage } from '@/content/validation';
import { GameInfoDialog, InfoSymbol } from './GameInfoDialog';

type Props = { language: ContentLanguage; open: boolean; onOpenChange: (open: boolean) => void; soundPlay?: boolean };
export function GameAbout({ language, open, onOpenChange, soundPlay = false }: Props) {
 const copy = !soundPlay && language === 'sv' ? aboutSwedishWordGame : aboutGame[language] ?? aboutGame.en;
 const title = gameTitles[language];
 const titleRef = usePortraitTitleFit<HTMLElement>(title, soundPlay);
 const setTitleElement = (element: HTMLElement | null) => { titleRef.current = element; };
 const letters = Array.from(title).map((ch, i) => <span key={i} aria-hidden="true">{ch}</span>);
 return <Dialog.Root open={open} onOpenChange={onOpenChange}>
  {soundPlay ? (
   <Dialog.Trigger asChild>
    <button ref={setTitleElement} type="button" className="parklek-title game-about-trigger" aria-label={copy.title} title={copy.title}>
     {letters}
     <InfoSymbol className="game-info-badge" />
    </button>
   </Dialog.Trigger>
  ) : (
   <div className="parklek-title game-about-trigger game-about-title">
    <h1 ref={setTitleElement} aria-label={title}>{letters}</h1>
    <Dialog.Trigger asChild>
     <button type="button" className="game-info-badge" aria-label={copy.title} title={copy.title}>
      <InfoSymbol />
     </button>
    </Dialog.Trigger>
   </div>
  )}
  <GameInfoDialog copy={copy} language={language} />
 </Dialog.Root>;
}
