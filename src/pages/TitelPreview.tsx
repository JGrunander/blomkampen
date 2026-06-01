import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ZoomIn, Check, ArrowLeft } from "lucide-react";
import TitleFlower from "@/components/TitleFlower";
import { getFlowerColors } from "@/components/FlowerDisplay";
import { toast } from "@/hooks/use-toast";

type Variant = "sv" | "en";

const variants: { code: Variant; label: string; letters: string[]; flag: string }[] = [
  { code: "sv", label: "Svenska", letters: ["B","L","O","M","K","A","M","P","E","N"], flag: "🇸🇪" },
  { code: "en", label: "English", letters: ["B","L","O","O","M","B","A","T","T","L","E"], flag: "🇬🇧" },
];

const TitleBlock = ({ letters, scale = 1 }: { letters: string[]; scale?: number }) => (
  <h1
    className="mb-0 flex items-center justify-center gap-0 sm:gap-0.5"
    style={{ transform: `scale(${scale})`, transformOrigin: "center" }}
  >
    <span style={{ marginRight: "-8px" }}>
      <TitleFlower colors={getFlowerColors("classic", 6)} />
    </span>
    <span className="parklek-title">
      {letters.map((ch, i) => <span key={i}>{ch}</span>)}
    </span>
    <span style={{ marginLeft: "-14px" }}>
      <TitleFlower colors={getFlowerColors("classic", 6)} />
    </span>
  </h1>
);

const TitelPreview = () => {
  const navigate = useNavigate();
  const [zoomed, setZoomed] = useState<Variant | null>(null);

  const selectVariant = (code: Variant) => {
    try {
      localStorage.setItem("blomkampen.language", code);
    } catch {}
    toast({
      title: code === "sv" ? "Svensk rubrik vald" : "English title selected",
      description: code === "sv" ? "BLOMKAMPEN är nu aktiv." : "BLOOMBATTLE is now active.",
    });
    setTimeout(() => navigate("/"), 600);
  };

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={() => navigate("/")} className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Tillbaka
          </Button>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground">
            Jämför rubrikerna
          </h2>
          <div className="w-24" />
        </div>

        <p className="text-center text-muted-foreground mb-8">
          Se båda versionerna sida vid sida. Klicka på förstoringsglaset för att zooma in,
          eller välj en variant för att ändra rubriken i spelet.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {variants.map((v) => (
            <div
              key={v.code}
              className="rounded-3xl border-2 border-primary/20 bg-card p-6 shadow-lg flex flex-col items-center gap-4"
            >
              <div className="flex items-center gap-2 text-lg font-semibold">
                <span className="text-2xl">{v.flag}</span>
                <span>{v.label}</span>
              </div>

              <div className="w-full h-40 flex items-center justify-center overflow-hidden">
                <TitleBlock letters={v.letters} scale={0.7} />
              </div>

              <div className="flex gap-2 w-full">
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => setZoomed(v.code)}
                >
                  <ZoomIn className="w-4 h-4" /> Zooma in
                </Button>
                <Button
                  className="flex-1 gap-2"
                  onClick={() => selectVariant(v.code)}
                >
                  <Check className="w-4 h-4" /> Välj denna
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {zoomed && (
        <div
          className="fixed inset-0 z-[9999] bg-background/95 backdrop-blur-sm flex flex-col items-center justify-center p-4"
          onClick={() => setZoomed(null)}
        >
          <div className="w-full max-w-6xl flex flex-col items-center gap-8" onClick={(e) => e.stopPropagation()}>
            <div className="text-center text-muted-foreground text-sm">
              Klicka utanför för att stänga
            </div>
            <div className="w-full overflow-x-auto flex items-center justify-center py-8">
              <TitleBlock
                letters={variants.find((v) => v.code === zoomed)!.letters}
                scale={1.8}
              />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setZoomed(null)}>
                Stäng
              </Button>
              <Button onClick={() => selectVariant(zoomed)} className="gap-2">
                <Check className="w-4 h-4" /> Välj {zoomed === "sv" ? "svenska" : "engelska"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TitelPreview;
