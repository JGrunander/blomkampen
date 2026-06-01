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
          className="fixed bottom-3 left-3 z-[9998] flex items-center gap-1.5 px-3 py-2 rounded-full bg-background/90 border-2 border-border shadow-lg hover:bg-primary hover:text-primary-foreground hover:border-primary transition text-xs font-semibold backdrop-blur"
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          Översikt
        </a>
      </>
    );
  }

  return <TitelPreview />;
};

export default Index;
