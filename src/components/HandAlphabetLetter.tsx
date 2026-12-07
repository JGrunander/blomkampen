import { useId } from 'react';
import type { ImgHTMLAttributes } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Search, X } from 'lucide-react';
import { handAlphabetCell } from '@/content/handAlphabet';

type ZoomableSignImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  title: string;
  zoomAlt: string;
  triggerClassName?: string;
  zoomImageClassName?: string;
  compactZoom?: boolean;
  sharpen?: boolean;
};

// Keep the game mounted. The portal avoids clipping by the scaled game frame.
export function ZoomableSignImage({title, zoomAlt, triggerClassName = 'w-full', zoomImageClassName = '', compactZoom = false, sharpen = false, ...imageProps}: ZoomableSignImageProps) {
  const filterId = `sign-image-sharpen-${useId()}`;
  const sharpnessFilter = `url(#${filterId})`;

  return (
    <Dialog.Root>
      {sharpen && (
        <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
          <filter id={filterId} colorInterpolationFilters="sRGB">
            <feConvolveMatrix order={3} kernelMatrix="0 -0.15 0 -0.15 1.6 -0.15 0 -0.15 0" preserveAlpha />
          </filter>
        </svg>
      )}
      <Dialog.Trigger asChild>
        <button type="button" aria-label="Förstora teckenbild"
          className={'relative block cursor-zoom-in pointer-events-auto ' + triggerClassName}>
          <img {...imageProps} style={sharpen ? { ...imageProps.style, filter: sharpnessFilter } : imageProps.style}/>
          <span aria-hidden="true" className={`pointer-events-none absolute bottom-1 right-1 grid ${compactZoom ? "h-4 w-4" : "h-8 w-8"} place-items-center rounded-full border border-slate-300 bg-white/95 text-slate-800 shadow`}>
            <Search className={compactZoom ? "h-2.5 w-2.5" : "h-5 w-5"}/>
          </span>
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay data-testid="sign-image-zoom-overlay" className="fixed inset-0 z-[11000] bg-black/80"/>
        <Dialog.Content data-testid="sign-image-zoom" aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-[11001] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-2 shadow-xl outline-none">
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <img src={imageProps.src} alt={zoomAlt} style={sharpen ? { filter: `${sharpnessFilter} contrast(1.4)` } : undefined} className={`block h-auto ${compactZoom ? "max-w-[calc(50vw-1.5rem)] max-h-[calc(50dvh-1.5rem)]" : "max-w-[calc(100vw-3rem)] max-h-[calc(100dvh-3rem)]"} object-contain rounded-lg ${zoomImageClassName}`}/>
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
 return <ZoomableSignImage key={cell.letter} data-testid="hand-alphabet-letter" data-letter={cell.letter} className={className} src={'/sign-language/alphabet/'+slug+'.png'} width={512} height={512} style={{objectFit:'contain'}} alt={alt} title="Svenskt handalfabet" zoomImageClassName="w-[min(calc(100vw-3rem),30rem)]" sharpen zoomAlt={alt+' i förstoring'}/>;
}
