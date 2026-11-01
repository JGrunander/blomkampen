import { useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { aboutGame } from '@/content/aboutGame';
import { gameTitles } from '@/content/gameLocale';
import type { ContentLanguage } from '@/content/validation';

type Props = { language: ContentLanguage; open: boolean; onOpenChange: (open: boolean) => void };

/** The portal keeps the reading view independent of game zoom and preserves the round. */
export function GameAbout({ language, open, onOpenChange }: Props) {
 const copy = aboutGame[language];
 const headingRef = useRef<HTMLHeadingElement>(null);
 return <Dialog.Root open={open} onOpenChange={onOpenChange}>
  <Dialog.Trigger asChild>
   <button type="button" className="parklek-title game-about-trigger" aria-label={copy.title} title={copy.title}>
    {Array.from(gameTitles[language]).map((ch, i) => <span key={i}>{ch}</span>)}
   </button>
  </Dialog.Trigger>
  <Dialog.Portal>
   <Dialog.Overlay className="game-about-overlay" />
   <Dialog.Content className="game-about-panel" lang={language} onOpenAutoFocus={event => {
    event.preventDefault();
    headingRef.current?.focus();
   }}>
    <header className="game-about-header">
     <Dialog.Title ref={headingRef} tabIndex={-1}>{copy.title}</Dialog.Title>
     <Dialog.Close className="game-about-close" aria-label={copy.back}>×</Dialog.Close>
    </header>
    <div className="game-about-reading">
     <Dialog.Description className="game-about-intro">{copy.intro}</Dialog.Description>
     {copy.sections.map(([heading, body]) => <section key={heading}>
      <h3>{heading}</h3><p>{body}</p>
     </section>)}
    </div>
    <footer className="game-about-footer"><Dialog.Close className="game-about-back" aria-label={copy.back}>← {copy.back}</Dialog.Close></footer>
   </Dialog.Content>
  </Dialog.Portal>
 </Dialog.Root>;
}
