import type { ReactElement } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import type { ContentLanguage } from '@/content/validation';

export function wordGameDemoLabel(language: ContentLanguage, soundPlay = false) {
 if (soundPlay) return language === 'sv' ? 'Se hur Bornholmslek fungerar' : 'See how Bornholmslek works';
 return language === 'sv' ? 'Se hur Blomkampen fungerar' : 'See how Blomkampen works';
}

export function WordGameDemo({ language, children, soundPlay = false }: { language: ContentLanguage; children: ReactElement; soundPlay?: boolean }) {
 const swedish = language === 'sv';
 const label = wordGameDemoLabel(language, soundPlay);
 const video = soundPlay ? 'bornholmslek-demo.mp4' : 'blomkampen-demo.mp4';
 const description = swedish
  ? 'En 30 sekunder lång film som visar hur du spelar.'
  : 'A 30-second video showing how to play. The text in the video is in Swedish.';
 return <Dialog.Root>
  <Dialog.Trigger asChild>{children}</Dialog.Trigger>
  <Dialog.Portal>
   <Dialog.Overlay className="fixed inset-0 z-[22000] bg-purple-950/75" />
   <Dialog.Content lang={swedish ? 'sv' : 'en'} className="fixed left-1/2 top-1/2 z-[22001] max-h-[92dvh] w-[min(94vw,800px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-[#fff8ed] p-4 text-purple-950 shadow-2xl sm:p-6">
    <header className="mb-3 flex items-center justify-between gap-3">
     <Dialog.Title className="text-xl font-black sm:text-2xl">{label}</Dialog.Title>
     <Dialog.Close className="inline-flex shrink-0 items-center gap-2 min-h-11 rounded-full border border-purple-300 bg-white px-4 font-bold hover:bg-purple-100">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
      {swedish ? 'Stäng' : 'Close'}
     </Dialog.Close>
    </header>
    <Dialog.Description className="sr-only">{description}</Dialog.Description>
    <video controls autoPlay playsInline preload="metadata" className="aspect-video w-full rounded-xl bg-[#fff8ed]" aria-label={label}>
     <source src={`${import.meta.env.BASE_URL}${video}`} type="video/mp4" />
    </video>
    <details className="mt-3 text-sm">
     <summary className="cursor-pointer font-semibold">{swedish ? 'Läs förklaringen' : 'Read the instructions'}</summary>
     <p className="mt-2">{soundPlay
      ? (swedish
       ? 'Välj en lek och tryck på ljudknappen. Lyssna och välj ett rim, räkna stavelser eller leta efter samma första ljud. Tryck på Nästa när du vill gå vidare.'
       : 'Choose an activity and press the audio button. Listen and find a rhyme, count syllables or find a word with the same first sound. Press Next to continue.')
      : swedish
      ? 'Läs ledtråden och välj en bokstav. Finns bokstaven i ordet fylls alla rätta platser i. Vid en felgissning tappar blomman ett blad. När du hittar hela ordet kan du trycka på Nytt ord och spela igen.'
      : 'Read the clue and choose a letter. A correct guess fills every matching space. A wrong guess removes a petal. Once you find the word, choose New word to play again.'}</p>
    </details>
   </Dialog.Content>
  </Dialog.Portal>
 </Dialog.Root>;
}
