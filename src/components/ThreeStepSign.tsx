import { useState, useSyncExternalStore } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from './ui/dialog';

const mobileStepWidth = 'clamp(64px, 17dvh, 165px)';
const query = '(max-width: 599px), (max-height: 499px) and (max-width: 960px) and (pointer: coarse)';
function subscribe(update: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

const portraitHintQuery = '(max-width: 599px) and (orientation: portrait)';
function subscribePortraitHint(update: () => void) {
  const media = window.matchMedia?.(portraitHintQuery);
  if (!media) return () => {};
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

export function useThreeStepPortraitHint() {
  return useSyncExternalStore(subscribePortraitHint, () => window.matchMedia?.(portraitHintQuery)?.matches ?? false, () => false);
}

interface ThreeStepSignProps {
  src: string;
  mobileSrc: string;
  sideInset?: number;
  mobileSideInset: number;
}

export default function ThreeStepSign({ src, mobileSrc, sideInset = 0, mobileSideInset }: ThreeStepSignProps) {
  const small = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
  const [step, setStep] = useState(0);
  const next = () => setStep(i => (i + 1) % 3);
  const visibleWidth = 100 - 2 * sideInset;
  const stripRatio = 3 * visibleWidth / 100;
  const mobileFrameRatio = 1 - 2 * mobileSideInset;
  const mobilePreviewWidth = `calc(${mobileStepWidth} * ${mobileFrameRatio})`;
  function view(large: boolean) {
    if (!small) return (
      <span className="mx-auto block overflow-hidden" style={{ maxWidth: `calc(${large ? 65 : 20}dvh * ${stripRatio})` }}>
        <img src={src} alt="Tecknets tre steg" className="block h-auto max-w-none"
          style={{ width: `${10000 / visibleWidth}%`, marginLeft: `-${100 * sideInset / visibleWidth}%` }} />
      </span>
    );
    const inset = large ? 0 : mobileSideInset;
    const frameRatio = large ? 1 : mobileFrameRatio;
    return <>
      <button type="button" onClick={next} aria-label={'Steg '+(step+1)+' av 3, visa nästa'}
        className="mx-auto block max-w-full" style={{
          width: large ? 'min(60dvh, 88vw, 42rem)' : mobilePreviewWidth,
          aspectRatio: frameRatio,
          backgroundImage: `url(${mobileSrc})`,
          // Position the visible window within the original three square frames.
          backgroundPosition: `${100 * (step + inset) / (3 - frameRatio)}% center`,
          backgroundSize: `${300 / frameRatio}% 100%`,
          backgroundRepeat: 'no-repeat',
        }} />
      <div className={large ? "flex items-center justify-evenly rounded-full bg-purple-100 py-1 text-blue-700 [&>button>svg]:text-purple-800" : "flex items-center justify-evenly text-blue-700"}>
        {large && <button aria-label="Föregående steg" onClick={()=>setStep((step+2)%3)}><ChevronLeft/></button>}
        {[0,1,2].map(i => <button type="button" key={i} aria-pressed={step===i} onClick={()=>setStep(i)}
          className="w-10 h-10 min-w-0 font-bold"><span className="inline-block rounded-full border border-blue-700 w-7 leading-7"
          style={step===i?{background:'#164fc9',color:'white'}:{}}>{i+1}</span></button>)}
        {large ? <button aria-label="Nästa steg" onClick={next}><ChevronRight/></button> : null}
      </div>
    </>;
  }
  return <Dialog>
    <div data-testid="word-sign-image" className="common-sign-card three-step-sign-card pointer-events-auto text-center">
      <div className="relative mx-auto w-full"
        style={{ maxWidth: small ? `max(94px, calc(${mobilePreviewWidth} + 10px))` : `calc(20dvh * ${stripRatio} + 10px)` }}>
        <div className="rounded-xl border border-primary/30 bg-white p-1">
          {view(false)}
        </div>
        <DialogTrigger aria-label="Förstora tecknet"
          className="absolute bottom-0 left-full ml-1 grid size-8 place-items-center rounded-full border border-primary/30 bg-white text-foreground shadow-sm">
          <Search className="size-4" />
        </DialogTrigger>
      </div>
    </div>
    <DialogContent aria-describedby={undefined} className="w-[94vw] max-w-4xl rounded-xl border border-primary/20 bg-white px-2 pt-10 pb-2 text-center [&>button]:rounded-full [&>button]:border [&>button]:border-purple-800 [&>button]:p-1 [&>button]:text-purple-800">
      <DialogTitle className="sr-only">Svenskt ordtecken</DialogTitle>
      <div>{view(true)}</div>
    </DialogContent>
  </Dialog>;
}
