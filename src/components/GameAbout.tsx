import { usePortraitTitleFit } from '@/hooks/usePortraitTitleFit';
import * as Dialog from '@radix-ui/react-dialog';
import { aboutBornholmslek, aboutGame, aboutSwedishWordGame } from '@/content/aboutGame';
import { gameTitles } from '@/content/gameLocale';
import type { ContentLanguage } from '@/content/validation';
import { WordGameDemo, wordGameDemoLabel } from './WordGameDemo';
import { GameInfoDialog, InfoSymbol } from './GameInfoDialog';

type Props = { language: ContentLanguage; open: boolean; onOpenChange: (open: boolean) => void; soundPlay?: boolean };
export function GameAbout({ language, open, onOpenChange, soundPlay = false }: Props) {
 const soundInfoLanguage = language;
 const copy = soundPlay
  ? (aboutBornholmslek[soundInfoLanguage] ?? aboutBornholmslek.en)
  : language === 'sv' ? aboutSwedishWordGame : aboutGame[language] ?? aboutGame.en;
 const soundTitles: Record<string, string> = { sv: 'SPRÅKLEKAR', en: 'LANGUAGE PLAY', nb: 'SPRÅKLEK', da: 'SPROGLEG', fi: 'KIELILEIKKI', is: 'MÁLLEIKUR', de: 'SPRACHSPIEL', fr: 'JEUX DE SONS', es: 'JUEGOS SONOROS', it: 'GIOCASUONI', sr: 'ЈЕЗИЧКЕ ИГРЕ', uk: 'МОВНІ ІГРИ', 'zh-Hans': '语言游戏', ja: 'ことばあそび', ko: '언어 놀이' };
 const title = soundPlay ? (soundTitles[language] ?? soundTitles.en) : gameTitles[language];
 const titleRef = usePortraitTitleFit<HTMLButtonElement>(title);
 const letters = Array.from(title).map((ch, i) => <span key={i} aria-hidden="true">{ch}</span>);
 return <Dialog.Root open={open} onOpenChange={onOpenChange}>
  <div className="parklek-title game-about-trigger game-about-title">
    <h1 aria-label={title}>
      <WordGameDemo language={language} soundPlay={soundPlay}>
       <button ref={titleRef} type="button" aria-label={wordGameDemoLabel(language, soundPlay)}
        className="block w-full cursor-pointer rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-700">
        {letters}
       </button>
      </WordGameDemo>
    </h1>
    <Dialog.Trigger asChild>
     <button type="button" className="game-info-badge" aria-label={copy.title} title={copy.title}>
      <InfoSymbol />
     </button>
    </Dialog.Trigger>
  </div>
  <GameInfoDialog copy={copy} language={soundPlay ? soundInfoLanguage : language} />
 </Dialog.Root>;
}
