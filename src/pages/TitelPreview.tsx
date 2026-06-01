import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Maximize2, ExternalLink, Check, ArrowLeft } from "lucide-react";
import { toast } from "@/hooks/use-toast";

type Variant = {
  code: "sv" | "en" | "sr";
  label: string;
  flag: string;
};

const variants: Variant[] = [
  { code: "sv", label: "Svenska", flag: "🇸🇪" },
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "sr", label: "Srpski", flag: "🇷🇸" },
];

const TitelPreview = () => {
  const navigate = useNavigate();
  const [mainCode, setMainCode] = useState<Variant["code"]>("sv");
  const [fullscreen, setFullscreen] = useState(false);

  const previewUrl = (code: Variant["code"]) => `/?lang=${code}&preview=1`;

  const selectAsDefault = (code: Variant["code"]) => {
    try { localStorage.setItem("blomkampen.language", code); } catch {}
    toast({
      title: code === "sv" ? "Svenska är nu standard" : code === "en" ? "English is now default" : "Српски је сада подразумеван",
    });
    setTimeout(() => navigate("/"), 600);
  };

  const mainVariant = variants.find(v => v.code === mainCode)!;
  const sideVariants = variants.filter(v => v.code !== mainCode);

  return (
    <div className="min-h-screen bg-[#f5f3ee] p-4 sm:p-6">
      <div className="max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-4 gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="gap-1">
              <ArrowLeft className="w-4 h-4" /> Tillbaka
            </Button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                Översikt – Alla språkversioner
              </h1>
              <p className="text-sm text-muted-foreground">
                Live-förhandsvisning av huvudskärmen samt övriga språk.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => setFullscreen(f => !f)} className="gap-2">
              <Maximize2 className="w-4 h-4" />
              {fullscreen ? "Stäng helskärm" : "Förstora huvudskärm"}
            </Button>
            <div className="px-3 py-2 rounded-full bg-muted text-xs font-medium flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Läge: Delad vy
            </div>
          </div>
        </div>

        {/* Main grid */}
        <div className={fullscreen ? "" : "grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4"}>
          {/* Main preview */}
          <div className="rounded-2xl border-2 border-border bg-card overflow-hidden shadow-md">
            <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
              <div className="flex items-center gap-2">
                <span className="text-xl">{mainVariant.flag}</span>
                <span className="font-semibold text-sm">
                  Huvudskärm – {mainVariant.label}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1 h-7 text-xs"
                  onClick={() => selectAsDefault(mainCode)}
                >
                  <Check className="w-3.5 h-3.5" /> Sätt som standard
                </Button>
                <a
                  href={previewUrl(mainCode)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-primary hover:underline flex items-center gap-1"
                >
                  öppna <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
            <div className={fullscreen ? "h-[calc(100vh-160px)]" : "h-[calc(100vh-220px)] min-h-[520px]"}>
              <iframe
                key={mainCode}
                src={previewUrl(mainCode)}
                title={`Preview ${mainVariant.label}`}
                className="w-full h-full border-0"
              />
            </div>
          </div>

          {/* Side thumbnails */}
          {!fullscreen && (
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
                    <a
                      href={previewUrl(v.code)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-primary hover:underline"
                    >
                      öppna
                    </a>
                  </div>

                  {/* Scaled iframe wrapper */}
                  <button
                    onClick={() => setMainCode(v.code)}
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

                  <div className="px-3 py-2 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 h-7 text-xs"
                      onClick={() => setMainCode(v.code)}
                    >
                      Förhandsvisa
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 h-7 text-xs gap-1"
                      onClick={() => selectAsDefault(v.code)}
                    >
                      <Check className="w-3 h-3" /> Välj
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
