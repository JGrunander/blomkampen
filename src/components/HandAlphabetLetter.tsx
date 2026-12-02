import type { CSSProperties, ImgHTMLAttributes } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Search, X } from 'lucide-react';
import { handAlphabetCell } from '@/content/handAlphabet';
import './SignImageZoom.css';

type ZoomableSignImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  title: string;
  zoomAlt: string;
  triggerClassName?: string;
  zoomImageClassName?: string;
  zoomProfile?: 'silhouette' | 'word-sign';
};

// Keep the game mounted. The portal avoids clipping by the scaled game frame.
export function ZoomableSignImage({title, zoomAlt, triggerClassName = 'w-full', zoomImageClassName = '', zoomProfile, ...imageProps}: ZoomableSignImageProps) {
  const fullscreenZoom = zoomProfile === 'silhouette' ? 0.5 : zoomProfile === 'word-sign' ? 1.25 : undefined;
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button type="button" aria-label="Förstora teckenbild" data-zoom-profile={zoomProfile}
          className={'relative block cursor-zoom-in pointer-events-auto ' + triggerClassName}>
          <img {...imageProps}/>
          <span aria-hidden="true" data-testid="sign-image-zoom-icon" className={`pointer-events-none absolute bottom-1 right-1 grid place-items-center rounded-full border border-slate-300 bg-white/95 text-slate-800 shadow ${zoomProfile === 'silhouette' ? 'size-4' : 'size-8'}`}>
            <Search className={zoomProfile === 'silhouette' ? 'size-2.5' : 'size-5'}/>
          </span>
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay data-testid="sign-image-zoom-overlay" className="fixed inset-0 z-[11000] bg-black/80"/>
        <Dialog.Content data-testid="sign-image-zoom" data-zoom-profile={zoomProfile} aria-describedby={undefined}
          style={{'--sign-image-fullscreen-zoom': fullscreenZoom} as CSSProperties}
          className="fixed left-1/2 top-1/2 z-[11001] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-2 shadow-xl outline-none">
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <img src={imageProps.src} alt={zoomAlt} className={`sign-image-zoom__image block h-auto object-contain rounded-lg ${zoomImageClassName}`}/>
          <Dialog.Close asChild>
            <button type="button" aria-label="Stäng förstoring" className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full bg-slate-900 text-white shadow focus-visible:ring-2 focus-visible:ring-blue-400">
              <X className="h-6 w-6"/>
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function HandAlphabetLetter({letter,showLabel=false,className}:{letter:string;showLabel?:boolean;className?:string}){
 const cell=handAlphabetCell(letter);
 if(!cell)return null;
 const slug=({'Å':'aa','Ä':'ae','Ö':'oe'} as Record<string,string>)[cell.letter]??cell.letter.toLowerCase();
 const alt=showLabel?'Svenska handalfabetet: '+cell.letter:'Handform ur det svenska handalfabetet';
 return <ZoomableSignImage key={cell.letter} data-testid="hand-alphabet-letter" data-letter={cell.letter} className={className} src={'/sign-language/alphabet/'+slug+'.png'} width={512} height={512} style={{objectFit:'contain'}} alt={alt} title="Svenskt handalfabet" zoomImageClassName="w-[min(calc(100vw-3rem),24rem)] contrast-[1.4]" zoomAlt={alt+' i förstoring'}/>;
}
