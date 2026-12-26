import { useId, useState, type ImgHTMLAttributes } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Search, X } from 'lucide-react';
import { handAlphabetCell } from '@/content/handAlphabet';

type ZoomableSignImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  title: string;
  zoomAlt: string;
  triggerClassName?: string;
  zoomImageClassName?: string;
  silhouetteZoom?: boolean;
  compactZoom?: boolean;
  zoomImageStyle?: ImgHTMLAttributes<HTMLImageElement>['style'];
  fitWordZoom?: boolean;
};

// Keep the game mounted. The portal avoids clipping by the scaled game frame.
export function ZoomableSignImage({title, zoomAlt, triggerClassName = 'w-full', zoomImageClassName = '', silhouetteZoom = false, compactZoom = false, zoomImageStyle, fitWordZoom = false, ...imageProps}: ZoomableSignImageProps) {
  const [zoomRatio, setZoomRatio] = useState<number | null>(null);
  // Fit the actual media box, not merely its object-fit content. An explicit
  // viewport-clamped width prevents independent max-width/max-height sizing
  // from stretching the image box inside the shrink-wrapped dialog.
  const fittedStyle = fitWordZoom && zoomRatio !== null ? {
    ...zoomImageStyle,
    width: `min(48rem, calc(100vw - 3rem), calc((100dvh - 3rem) * ${zoomRatio}))`,
    height: 'auto', maxWidth: 'none', maxHeight: 'none', aspectRatio: String(zoomRatio),
  } : zoomImageStyle;
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button type="button" aria-label="Förstora teckenbild"
          className={'relative block cursor-zoom-in pointer-events-auto ' + triggerClassName}>
          <img {...imageProps}/>
          <span aria-hidden="true" data-sign-zoom-icon className={`pointer-events-none absolute bottom-1 right-1 grid ${compactZoom ? "h-4 w-4" : "h-8 w-8"} place-items-center rounded-full border border-slate-300 bg-white/95 text-slate-800 shadow`}>
            <Search className={compactZoom ? "h-2.5 w-2.5" : "h-5 w-5"}/>
          </span>
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay data-testid="sign-image-zoom-overlay" className="fixed inset-0 z-[11000] bg-black/80"/>
        <Dialog.Content data-testid="sign-image-zoom" aria-describedby={undefined}
          style={silhouetteZoom ? { paddingTop: 56, minWidth: 60 } : undefined}
          className="fixed left-1/2 top-1/2 z-[11001] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-2 shadow-xl outline-none">
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <img src={imageProps.src} alt={zoomAlt} style={fittedStyle} onLoad={fitWordZoom ? event => {
            const { naturalWidth, naturalHeight } = event.currentTarget;
            if (naturalWidth > 0 && naturalHeight > 0) setZoomRatio(naturalWidth / naturalHeight);
          } : undefined} className={`block h-auto ${silhouetteZoom ? "max-w-[calc(50vw-1.5rem)] max-h-[min(calc(50dvh-1.5rem),calc(100dvh-6rem))]" : compactZoom ? "max-w-[calc(50vw-1.5rem)] max-h-[calc(50dvh-1.5rem)]" : "max-w-[calc(100vw-3rem)] max-h-[calc(100dvh-3rem)]"} object-contain rounded-lg ${zoomImageClassName}`}/>
          <Dialog.Close asChild>
            <button type="button" aria-label="Stäng förstoring" className={`absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full text-white focus-visible:ring-2 focus-visible:ring-blue-400 ${silhouetteZoom ? "" : "bg-slate-900 shadow"}`}>
              {silhouetteZoom ? <span className="grid h-[33px] w-[33px] place-items-center rounded-full bg-slate-900 shadow"><X className="h-[18px] w-[18px]" aria-hidden="true" focusable="false"/></span> : <X className="h-6 w-6" aria-hidden="true" focusable="false"/>}
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function HandAlphabetLetter({letter,showLabel=false,className}:{letter:string;showLabel?:boolean;className?:string}){
 const filterId=useId();
 const cell=handAlphabetCell(letter);
 if(!cell)return null;
 const slug=({'Å':'aa','Ä':'ae','Ö':'oe'} as Record<string,string>)[cell.letter]??cell.letter.toLowerCase();
 const alt=showLabel?'Svenska handalfabetet: '+cell.letter:'Handform ur det svenska handalfabetet';
 const extension = cell.letter === 'Ö' ? 'svg' : 'png';
 const filter = `url(#${filterId}) contrast(1.12)`;
 return (
   <>
     <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute pointer-events-none">
       <defs>
         <filter id={filterId} colorInterpolationFilters="sRGB">
           <feConvolveMatrix order="3" kernelMatrix="0 -.25 0 -.25 2 -.25 0 -.25 0"
             edgeMode="duplicate" preserveAlpha="true"/>
         </filter>
       </defs>
     </svg>
     <ZoomableSignImage key={cell.letter} data-testid="hand-alphabet-letter"
       data-letter={cell.letter} className={className} src={`/sign-language/alphabet/${slug}.${extension}`}
       width={512} height={512} style={{objectFit:'contain', filter}} alt={alt}
       title="Svenskt handalfabet" zoomImageClassName="w-[min(calc(100vw-3rem),30rem)]"
       zoomImageStyle={{filter}} zoomAlt={alt+' i förstoring'}/>
   </>
 );
}
