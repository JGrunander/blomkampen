import HangmanGame from "@/components/HangmanGame";
import TitelPreview from "./TitelPreview";
import { LayoutGrid } from "lucide-react";

const Index = () => {
  const params = new URLSearchParams(window.location.search);
  const isPreview = params.get("preview") === "1";
  const isEdit = params.get("edit") === "1";

  if (isPreview) {
    return (
      <>
        <HangmanGame />
        {/* Back-to-overview button (only shown when actively editing from overview) */}
        {isEdit && (
          <a
            href="/"
            title="Tillbaka till översikten"
            className="fixed bottom-3 left-3 z-[9998] flex items-center gap-1.5 px-3 py-2 rounded-full bg-[hsl(45,95%,55%)] text-[hsl(280,30%,15%)] border-2 border-[hsl(280,30%,20%)] shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 text-sm font-bold backdrop-blur"
          >
            <LayoutGrid className="w-4 h-4" />
            Tillbaka
          </a>
        )}
      </>
    );
  }

  return <TitelPreview />;
};

export default Index;
