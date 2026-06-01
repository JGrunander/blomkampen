import HangmanGame from "@/components/HangmanGame";
import TitelPreview from "./TitelPreview";
import { LayoutGrid, Lock } from "lucide-react";

// Only true inside Lovable's editor preview iframe, not on the published site.
const isInLovableEditor = (() => {
  try {
    return window.self !== window.top;
  } catch {
    return true; // cross-origin access denied => we ARE in an iframe
  }
})();

const Index = () => {
  const params = new URLSearchParams(window.location.search);
  const isPreview = params.get("preview") === "1";

  if (isPreview) {
    return (
      <>
        <HangmanGame />
        {isInLovableEditor && (
          <>
            <a
              href="/"
              title="Tillbaka till översikten"
              className="fixed bottom-3 left-3 z-[9998] flex items-center gap-1.5 px-3 py-2 rounded-full bg-[hsl(45,95%,55%)] text-[hsl(280,30%,15%)] border-2 border-[hsl(280,30%,20%)] shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 text-sm font-bold backdrop-blur"
            >
              <LayoutGrid className="w-4 h-4" />
              Tillbaka
            </a>
            <button
              onClick={() => {
                try {
                  window.parent?.postMessage({ type: "toggle-lock" }, "*");
                } catch {}
              }}
              title="Lås huvudskärmen för visuell redigering"
              className="fixed bottom-3 right-3 z-[9998] flex items-center gap-1.5 px-3 py-2 rounded-full bg-background/95 text-foreground border-2 border-border shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 text-sm font-bold backdrop-blur"
            >
              <Lock className="w-4 h-4" />
              Lås skärm
            </button>
          </>
        )}
      </>
    );
  }

  return <TitelPreview />;
};

export default Index;
