import type { ReactElement } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import type { ContentLanguage } from '@/content/validation';

export function wordGameDemoLabel(language: ContentLanguage) {
 return language === 'sv' ? 'Se hur Blomkampen fungerar' : 'See how Blomkampen works';
}

export function WordGameDemo({ language, children }: { language: ContentLanguage; children: ReactElement }) {
 const swedish = language === 'sv';
 return <Dialog.Root>
  <Dialog.Trigger asChild>{children}</Dialog.Trigger>
  <Dialog.Portal>
   <Dialog.Overlay className="fixed inset-0 z-[22000] bg-purple-950/75" />
   <Dialog.Content lang={swedish ? 'sv' : 'en'} className="fixed left-1/2 top-1/2 z-[22001] max-h-[92dvh] w-[min(94vw,800px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-[#fff8ed] p-4 text-purple-950 shadow-2xl sm:p-6">
    <header className="mb-3 flex items-center justify-between gap-3">
     <Dialog.Title className="text-xl font-black sm:text-2xl">{wordGameDemoLabel(language)}</Dialog.Title>
     <Dialog.Close className="min-h-11 rounded-full border border-purple-300 bg-white px-4 font-bold hover:bg-purple-100">
      {swedish ? 'Stäng' : 'Close'}
     </Dialog.Close>
    </header>
    <Dialog.Description className="sr-only">{swedish ? 'En 30 sekunder lång film som visar en omgång i ordspelet.' : 'A 30-second example of a round in the word game. The text in the video is in Swedish.'}</Dialog.Description>
    <video controls autoPlay playsInline preload="metadata" className="aspect-video w-full rounded-xl bg-[#fff8ed]" aria-label={wordGameDemoLabel(language)}>
     <source src={`${import.meta.env.BASE_URL}blomkampen-demo.mp4`} type="video/mp4" />
    </video>
    <details className="mt-3 text-sm">
     <summary className="cursor-pointer font-semibold">{swedish ? 'Läs förklaringen' : 'Read the instructions'}</summary>
     <p className="mt-2">{swedish
      ? 'Läs ledtråden och välj en bokstav. Finns bokstaven i ordet fylls alla rätta platser i. Vid en felgissning tappar blomman ett blad. När du hittar hela ordet kan du trycka på Nytt ord och spela igen.'
      : 'Read the clue and choose a letter. A correct guess fills every matching space. A wrong guess removes a petal. Once you find the word, choose New word to play again.'}</p>
    </details>
   </Dialog.Content>
  </Dialog.Portal>
 </Dialog.Root>;
}
