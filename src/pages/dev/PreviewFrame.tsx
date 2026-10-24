import { useEffect, useRef, useState } from "react";

import { applyDesign, type DesignSettings } from "@/content/design";

type Props = { src: string; width: number; height: number; title: string; design?: DesignSettings };

// Renders the iframe at its nominal device size and scales it down, so media
// queries (orientation, max-height) match the real device.
const PreviewFrame = ({ src, width, height, title, design }: Props) => {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const updateDesign = () => { try { const root=frameRef.current?.contentDocument?.documentElement; if(root&&design)applyDesign(root,design); } catch {/* Unavailable local storage/preview uses the saved defaults. */} };
  useEffect(updateDesign, [design]);
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, el.clientWidth / width));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  return (
    <div ref={boxRef} className="w-full">
      <div className="mx-auto overflow-hidden rounded-xl border-2 border-border bg-card" style={{ width: width * scale, height: height * scale }}>
        <iframe
          ref={frameRef}
          onLoad={updateDesign}
          key={src}
          src={src}
          title={title}
          className="border-0"
          style={{ width, height, transform: `scale(${scale})`, transformOrigin: "top left" }}
        />
      </div>
      <p className="mt-1 text-center text-xs text-muted-foreground">{width}×{height} · {Math.round(scale * 100)} %</p>
    </div>
  );
};

export default PreviewFrame;

