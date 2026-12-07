import { useId, useSyncExternalStore, type ReactNode } from 'react';
import { ArrowDown } from 'lucide-react';

const portraitQuery = '(max-width: 480px) and (orientation: portrait)';
function subscribe(update: () => void) {
  const media = window.matchMedia(portraitQuery);
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}
export function usePortraitSignSequence() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(portraitQuery).matches, () => false);
}

type Frame = { x: number; y: number; width: number; height: number };
type Props = {
  source: string;
  sourceWidth: number;
  sourceHeight: number;
  frames: readonly Frame[];
  embeddedNumbers?: boolean;
  zoom: ReactNode;
};

// Reflow existing artwork only. The viewBoxes select entire existing poses;
// arrows inside a pose remain unmodified. The new down arrows indicate order.
export default function PortraitSignSequence({source, sourceWidth, sourceHeight, frames, embeddedNumbers, zoom}: Props) {
  const clipPrefix = useId().replace(/:/g, '');
  return <div data-testid="word-sign-image" data-sign-source={source} className="common-sign-card portrait-sign-sequence pointer-events-auto rounded-xl border-2 border-primary/30 bg-white">
    <div data-testid="portrait-sign-scroll" className="portrait-sign-scroll" role="region" aria-label="Tecknets steg, rulla nedåt" tabIndex={0}>
      {frames.map((frame, i) => <div key={i} className="portrait-sign-step-group">
        {i > 0 && <div className="portrait-sign-transition" aria-hidden="true"><ArrowDown /></div>}
        <div data-sign-step={i+1} className="portrait-sign-step" role="img" aria-label={`Steg ${i+1} av ${frames.length}`}>
          {!embeddedNumbers && <span aria-hidden="true" className="portrait-sign-number">{i+1}</span>}
          <svg aria-hidden="true" viewBox={`${frame.x} ${frame.y} ${frame.width} ${frame.height}`} preserveAspectRatio="xMidYMid meet">
            <defs><clipPath id={`${clipPrefix}-frame-${i}`}><rect x={frame.x} y={frame.y} width={frame.width} height={frame.height}/></clipPath></defs>
            <image href={source} width={sourceWidth} height={sourceHeight} clipPath={`url(#${clipPrefix}-frame-${i})`} />
          </svg>
        </div>
      </div>)}
    </div>
    <div className="portrait-sign-zoom">{zoom}</div>
  </div>;
}
