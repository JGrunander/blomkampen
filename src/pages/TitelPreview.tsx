import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Check, ChevronLeft, ChevronRight, Lock, Unlock, Expand, X } from "lucide-react";
import { previewUrl as buildPreviewUrl } from "./dev/previewUrl";

type Variant = {
  code: "sv" | "en" | "sr";
  label: string;
  flag: string;
};

const variants: Variant[] = [
  { code: "sv", label: "Svenska", flag: "🇸🇪" },
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "sr", label: "БЛОМКАМПЕН", flag: "🇷🇸" },
];

type Props = {
  locked: boolean;
  onToggleLock: () => void;
  fullscreen: boolean;
  onFullscreenChange: (v: boolean) => void;
};

// Lock, fullscreen and back navigation are owned by DevPanel (the iframe parent),
// so they work the same in every tab.
const TitelPreview = ({ locked, onToggleLock, fullscreen, onFullscreenChange }: Props) => {
  const [mainIdx, setMainIdx] = useState(0);
  const mainFrameRef = useRef<HTMLDivElement>(null);

  const mainVariant = variants[mainIdx];
  const sideVariants = variants.filter((_, i) => i !== mainIdx);

  const previewUrl = (code: Variant["code"], _legacy?: boolean) => buildPreviewUrl(code);

  const rotate = (dir: 1 | -1) => {
    if (locked) return;
    setMainIdx((i) => (i + dir + variants.length) % variants.length);
  };

  const openBrowserFullscreen = () => {
    onFullscreenChange(!fullscreen);
  };

  // Fullscreen view: main iframe across the whole screen.
  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-[9999] bg-[#f5f3ee]">
        <iframe
          key={mainVariant.code}
          src={previewUrl(mainVariant.code, locked)}
          title={`Preview ${mainVariant.label}`}
          className="w-full h-full border-0"
          allow="fullscreen"
        />
        <button
          onClick={() => onFullscreenChange(false)}
          className="fixed bottom-3 left-1/2 -translate-x-1/2 z-[10000] flex items-center gap-1.5 px-4 py-2 rounded-full bg-background text-foreground border-2 border-border shadow-lg text-sm font-bold"
          title="Stäng helskärm (Esc)"
        >
          <X className="w-4 h-4" /> Stäng helskärm
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f3ee] px-4 sm:px-6 pt-2 pb-4 sm:pb-6">
      <div className="max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-2 gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground leading-tight">
              Översikt – Alla språkversioner
            </h1>
            <p className="text-sm text-muted-foreground">
              Använd pilar för att byta språk eller "tryck välj som huvudskärm".
            </p>
          </div>
        </div>

        {/* Main grid */}
        <div className={(fullscreen || locked) ? "" : "grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4"}>
          {/* Main preview with carousel controls */}
          <div className="relative">
            {/* Carousel rotator buttons */}
            {!locked && (
              <>
                <button
                  onClick={() => rotate(-1)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-background/90 border-2 border-border shadow-lg hover:bg-primary hover:text-primary-foreground hover:border-primary transition flex items-center justify-center"
                  title="Föregående språk"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => rotate(1)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-background/90 border-2 border-border shadow-lg hover:bg-primary hover:text-primary-foreground hover:border-primary transition flex items-center justify-center"
                  title="Nästa språk"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <div
              ref={mainFrameRef}
              className={`rounded-2xl border-2 ${locked ? "border-rose-400 ring-4 ring-rose-200" : "border-border"} bg-card overflow-hidden shadow-md transition-colors`}
            >
              <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{mainVariant.flag}</span>
                  <span className="font-semibold text-sm">
                    Huvudskärm – {mainVariant.label}
                  </span>
                  {locked && (
                    <button onClick={onToggleLock} className="ml-1 text-[10px] font-bold px-2 py-0.5 rounded-full border border-border bg-background flex items-center gap-1" title="Lås upp">
                      <Unlock className="w-3 h-3" /> Lås upp
                    </button>
                  )}
                  {locked && (
                    <span className="ml-2 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-rose-500 text-white flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Låst
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {/* Language pills (snurra direkt) */}
                  {!locked && (
                    <div className="flex items-center gap-1 mr-2">
                      {variants.map((v, i) => (
                        <button
                          key={v.code}
                          onClick={() => setMainIdx(i)}
                          className={`text-xl w-10 h-10 rounded-full flex items-center justify-center border-2 transition ${
                            i === mainIdx
                              ? "border-primary bg-primary/10 scale-110"
                              : "border-transparent hover:bg-muted opacity-60 hover:opacity-100"
                          }`}
                          title={v.label}
                        >
                          {v.flag}
                        </button>
                      ))}
                    </div>
                  )}
                  <Button
                    size="sm"
                    className="gap-1 h-7 text-xs"
                    onClick={openBrowserFullscreen}
                  >
                    <Expand className="w-3.5 h-3.5" /> Helskärm
                  </Button>
                </div>
              </div>
              <div className={fullscreen || locked ? "h-[calc(100vh-180px)] min-h-[600px]" : "h-[calc(100vh-220px)] min-h-[520px]"}>
                <iframe
                  key={mainVariant.code}
                  src={previewUrl(mainVariant.code, locked || fullscreen)}
                  title={`Preview ${mainVariant.label}`}
                  className="w-full h-full border-0"
                  allow="fullscreen"
                />
              </div>
            </div>
          </div>

          {/* Side thumbnails */}
          {!fullscreen && !locked && (
            <div className="flex flex-col gap-4">
              {sideVariants.map((v) => (
                <div
                  key={v.code}
                  className="rounded-2xl border-2 border-border bg-card overflow-hidden shadow-md"
                >
                  <div className="flex items-center justify-between px-3 py-1.5 border-b border-border bg-muted/30">
                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                      <span className="text-base">{v.flag}</span>
                      {v.label}
                    </div>
                  </div>

                  <button
                    onClick={() => setMainIdx(variants.findIndex(x => x.code === v.code))}
                    className="relative w-full overflow-hidden block group"
                    style={{ height: 220 }}
                    title={`Visa ${v.label} som huvudskärm`}
                  >
                    <div
                      style={{
                        width: 1280,
                        height: 800,
                        transform: "scale(0.24)",
                        transformOrigin: "top left",
                        pointerEvents: "none",
                      }}
                    >
                      <iframe
                        src={previewUrl(v.code)}
                        title={`Thumbnail ${v.label}`}
                        className="border-0"
                        style={{ width: 1280, height: 800 }}
                      />
                    </div>
                    <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-full shadow">
                        Visa som huvudskärm
                      </span>
                    </div>
                  </button>

                  <div className="px-3 py-2">
                    <Button
                      size="sm"
                      className="w-full h-7 text-xs gap-1"
                      onClick={() => setMainIdx(variants.findIndex(x => x.code === v.code))}
                    >
                      <Check className="w-3 h-3" /> Välj som huvudskärm
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default TitelPreview;
