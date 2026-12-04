import { useRef, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import type { ContentLanguage } from '@/content/validation';

export type InfoCopy = { title: string; back: string; intro: string; sections: [string, string][] };
export function InfoSymbol({ className = '' }: { className?: string }) {
 return <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none">
  <circle cx="12" cy="12" r="10.5" fill="currentColor" stroke="white" strokeWidth="1.5" />
  <path d="M12 10.5v6" stroke="white" strokeWidth="2.7" strokeLinecap="round" />
  <circle cx="12" cy="7.3" r="1.4" fill="white" />
 </svg>;
}
/** Shared full-viewport reading surface; only the article scrolls. */
export function GameInfoDialog({ copy, language, onCloseAutoFocus, children }: {
 copy: InfoCopy; language: ContentLanguage; onCloseAutoFocus?: (event: Event) => void; children?: ReactNode;
}) {
 const headingRef = useRef<HTMLHeadingElement>(null);
 return <Dialog.Portal>
  <Dialog.Overlay className="game-about-overlay" />
  <Dialog.Content className="game-about-panel" lang={language}
   onCloseAutoFocus={onCloseAutoFocus}
   onOpenAutoFocus={event => { event.preventDefault(); headingRef.current?.focus(); }}>
   <header className="game-about-header">
    <Dialog.Title ref={headingRef} tabIndex={-1}>{copy.title}</Dialog.Title>
    <Dialog.Close className="game-about-close" aria-label={copy.back}>
     <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
    </Dialog.Close>
   </header>
   <div className="game-about-reading focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#27613a] focus-visible:outline-offset-[-3px]"
    role="region" aria-label={copy.title} tabIndex={0}>
    <div className="game-about-article">
     <Dialog.Description className="game-about-intro">{copy.intro}</Dialog.Description>
     {children}
     {copy.sections.map(([heading, body]) => <section key={heading}><h3>{heading}</h3><p>{body}</p></section>)}
    </div>
   </div>
   <footer className="game-about-footer"><Dialog.Close className="game-about-back" aria-label={copy.back}>← {copy.back}</Dialog.Close></footer>
  </Dialog.Content>
 </Dialog.Portal>;
}
