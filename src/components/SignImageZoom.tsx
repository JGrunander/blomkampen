import * as Dialog from '@radix-ui/react-dialog';
import { X, ZoomIn } from 'lucide-react';

interface Props {
  src: string;
  alt: string;
  title: string;
  imageClassName?: string;
  triggerClassName?: string;
  testId: string;
  letter?: string;
  size?: number;
}

/** Keep the original answer-free image and open a viewport-sized portal outside the scaled game. */
export default function SignImageZoom({src,alt,title,imageClassName,triggerClassName='w-full',testId,letter,size}: Props) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button type="button" aria-label="Förstora teckenbild"
          className={'relative block cursor-zoom-in rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary '+triggerClassName}>
          <img data-testid={testId} data-letter={letter} src={src} alt={alt}
            width={size} height={size} className={imageClassName} style={{objectFit:'contain'}} />
          <span aria-hidden="true" className="pointer-events-none absolute right-1 top-1 flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-800 shadow-md">
            <ZoomIn size={22} />
          </span>
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay data-testid="sign-image-zoom-backdrop" className="fixed inset-0 z-[10000] bg-black/80" />
        <Dialog.Content aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-[10001] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-xl bg-white p-2 shadow-xl"
          style={{maxWidth:'calc(100vw - 32px)',maxHeight:'calc(100dvh - 32px)'}}
          onKeyDown={event=>{if(event.key!=='Tab'&&event.key!=='Escape')event.stopPropagation();}}>
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <Dialog.Close asChild>
            <button type="button" aria-label="Stäng förstoring"
              className="absolute right-2 top-2 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-800 shadow-md focus-visible:outline focus-visible:outline-2">
              <X size={28} aria-hidden="true"/>
            </button>
          </Dialog.Close>
          <img src={src} alt={alt+' i förstoring'} data-testid="sign-image-zoom-expanded"
            className="block object-contain"
            style={{width:'min(84vw, 780px)',height:'min(82dvh, 780px)',maxWidth:'100%',maxHeight:'calc(100dvh - 48px)'}} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
