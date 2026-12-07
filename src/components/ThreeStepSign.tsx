import { useState, useSyncExternalStore } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from './ui/dialog';

const query = '(max-width: 599px), (max-height: 499px) and (max-width: 960px) and (pointer: coarse)';
function subscribe(update: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

export default function ThreeStepSign({ src, mobileSrc }: { src: string; mobileSrc: string }) {
  const small = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
  const [step, setStep] = useState(0);
  const next = () => setStep(i => (i + 1) % 3);
  const zoom = <DialogTrigger aria-label="Förstora tecknet" className="grid size-10 border-l border-purple-100 place-items-center text-blue-700"><Search /></DialogTrigger>;
  function view(large: boolean) {
    const height = large ? 'min(60dvh, 88vw, 42rem)' : 'clamp(64px, 17dvh, 165px)';
    if (!small) return <span className="block">
      <img src={src} alt="Tecknets tre steg" className="w-full object-contain" style={{maxHeight:large?'65dvh':'20dvh'}}/>
    </span>;
    return <>
      {large ? <button type="button" onClick={next} aria-label={'Steg '+(step+1)+' av 3, visa nästa'}
        className="block mx-auto max-w-full aspect-square" style={{width:height, backgroundImage:`url(${mobileSrc})`, backgroundPosition:step*50+'% center', backgroundSize:'300% 100%', backgroundRepeat:'no-repeat'}} /> :
        <DialogTrigger aria-label={'Förstora steg '+(step+1)+' av 3'}
          className="sign-pose-preview block mx-auto max-w-full aspect-square cursor-zoom-in" style={{width:height, backgroundImage:`url(${mobileSrc})`, backgroundPosition:step*50+'% center', backgroundSize:'300% 100%', backgroundRepeat:'no-repeat'}} />}
      <div className={large ? "flex items-center justify-evenly rounded-full bg-purple-100 py-1 text-blue-700 [&>button>svg]:text-purple-800" : "sign-pose-navigation flex items-center justify-evenly text-blue-700"}>
        {large && <button aria-label="Föregående steg" onClick={()=>setStep((step+2)%3)}><ChevronLeft/></button>}
        {[0,1,2].map(i => <button type="button" key={i} aria-pressed={step===i} onClick={()=>setStep(i)}
          className="w-10 h-10 min-w-0 font-bold"><span className="inline-block rounded-full border border-blue-700 w-7 leading-7"
          style={step===i?{background:'#164fc9',color:'white'}:{}}>{i+1}</span></button>)}
        {large ? <button aria-label="Nästa steg" onClick={next}><ChevronRight/></button> : zoom}
      </div>
    </>;
  }
  return <Dialog>
    <div data-testid="word-sign-image" className="common-sign-card pointer-events-auto rounded-3xl border-2 border-purple-800 bg-white p-1 text-center">
      {small ? view(false) : <DialogTrigger aria-label="Förstora tecknet" className="w-full">{view(false)}</DialogTrigger>}
    </div>
    <DialogContent aria-describedby={undefined} className="w-[94vw] max-w-4xl rounded-3xl border-2 border-purple-800 bg-white px-2 pt-10 pb-2 text-center [&>button]:rounded-full [&>button]:border [&>button]:border-purple-800 [&>button]:p-1 [&>button]:text-purple-800">
      <DialogTitle className="sr-only">Svenskt ordtecken</DialogTitle>
      <div>{view(true)}</div>
    </DialogContent>
  </Dialog>;
}
