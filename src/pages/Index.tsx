import HangmanGame from "@/components/HangmanGame";
import TitelPreview from "./TitelPreview";
import { LayoutGrid } from "lucide-react";

const Index = () => {
  const params = new URLSearchParams(window.location.search);
  const isPreview = params.get("preview") === "1";

  if (isPreview) {
    return (
      <>
        <HangmanGame />
        {/* Back-to-overview button (only shown in standalone game/preview mode) */}
        <a
          href="/"
          title="Tillbaka till översikten"
          className="fixed bottom-4 left-4 z-[9998] flex items-center gap-2 px-4 py-2.5 rounded-full bg-primary text-primary-foreground border-2 border-primary shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 text-sm font-bold backdrop-blur animate-pulse"
        >
          <LayoutGrid className="w-5 h-5" />
          Översikt
        </a>
      </>
    );
  }

  return <TitelPreview />;
};

export default Index;
