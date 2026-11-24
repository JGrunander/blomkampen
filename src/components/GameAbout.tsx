import { usePortraitTitleFit } from '@/hooks/usePortraitTitleFit';
import * as Dialog from '@radix-ui/react-dialog';
import { aboutBornholmslek, aboutGame, aboutSwedishWordGame } from '@/content/aboutGame';
import { gameTitles } from '@/content/gameLocale';
import type { ContentLanguage } from '@/content/validation';
import { WordGameDemo, wordGameDemoLabel } from './WordGameDemo';
import { GameInfoDialog, InfoSymbol } from './GameInfoDialog';

type Props = { language: ContentLanguage; open: boolean; onOpenChange: (open: boolean) => void; soundPlay?: boolean };
export function GameAbout({ language, open, onOpenChange, soundPlay = false }: Props) {
 const soundInfoLanguage = language === 'sv' ? 'sv' : 'en';
 const copy = soundPlay
  ? aboutBornholmslek[soundInfoLanguage]
  : language === 'sv' ? aboutSwedishWordGame : aboutGame[language] ?? aboutGame.en;
 const title = gameTitles[language];
 const titleRef = usePortraitTitleFit<HTMLElement>(title, soundPlay);
 const setTitleElement = (element: HTMLElement | null) => { titleRef.current = element; };
 const letters = Array.from(title).map((ch, i) => <span key={i} aria-hidden="true">{ch}</span>);
 return <Dialog.Root open={open} onOpenChange={onOpenChange}>
  <div className="parklek-title game-about-trigger game-about-title">
    {soundPlay ? <h1 ref={setTitleElement} aria-label={title}>{letters}</h1> : (
     <h1 aria-label={title}>
      <WordGameDemo language={language}>
       <button ref={setTitleElement} type="button" aria-label={wordGameDemoLabel(language)}
        className="block w-full cursor-pointer rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-700">
        {letters}
       </button>
      </WordGameDemo>
     </h1>
    )}
    <Dialog.Trigger asChild>
     <button type="button" className="game-info-badge" aria-label={copy.title} title={copy.title}>
      <InfoSymbol />
     </button>
    </Dialog.Trigger>
  </div>
  <GameInfoDialog copy={copy} language={soundPlay ? soundInfoLanguage : language} />
 </Dialog.Root>;
}
