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
          className="fixed bottom-4 left-4 z-[9998] flex items-center gap-2.5 px-5 py-3 rounded-full bg-[hsl(45,95%,55%)] text-[hsl(280,30%,15%)] border-2 border-[hsl(280,30%,20%)] shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 text-base font-extrabold backdrop-blur"
        >
          <LayoutGrid className="w-6 h-6" />
          Översikt
        </a>
      </>
    );
  }

  return <TitelPreview />;
};

export default Index;
