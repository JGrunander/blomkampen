import HangmanGame from "@/components/HangmanGame";
import { lazy, Suspense } from "react";
const MultilingualPracticeGame=lazy(()=>import("@/components/MultilingualPracticeGame"));
const DevPanel=lazy(()=>import("./dev/DevPanel"));
import { resolveIndexView } from "./dev/previewUrl";
import {useLocation} from "react-router-dom";
import { LayoutGrid, Lock } from "lucide-react";

const inIframe = (() => {
  try {
    return window.self !== window.top;
  } catch {
    return true; // cross-origin access denied => we ARE in an iframe
  }
})();

const Index = () => {
  const location=useLocation();
  const view = resolveIndexView(inIframe, window.location.hostname, window.location.search);

  const params=new URLSearchParams(location.search);
  const game=params.get('mode')==='words'||['de','es','zh-Hans','ja','ko'].includes(params.get('lang')??'')
    ? <Suspense fallback={<p role="status">Laddar språkspel…</p>}><MultilingualPracticeGame key={params.get('lang')??'en'}/></Suspense>
    : <HangmanGame key={params.get('entry')??params.get('lang')??'default'}/>;

  // Published site / normal visit: always the plain game.
  if (view === "game") return game;

  if (view === "game-preview") {
    return (
      <>
        {game}
        <button
          type="button"
          onClick={() => {
            try {
              window.parent?.postMessage({ type: "preview-back" }, window.location.origin);
            } catch (error) {
              console.warn("Could not send back message", error);
            }
          }}
          title="Tillbaka till översikten"
          className="fixed bottom-3 left-3 z-[9998] flex items-center gap-1.5 px-3 py-2 rounded-full bg-[hsl(45,95%,55%)] text-[hsl(280,30%,15%)] border-2 border-[hsl(280,30%,20%)] shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 text-sm font-bold backdrop-blur"
        >
          <LayoutGrid className="w-4 h-4" />
          Tillbaka
        </button>
        <button
          onClick={() => {
            try {
              window.parent?.postMessage({ type: "toggle-lock" }, window.location.origin);
            } catch (error) {
              console.warn("Could not send lock message", error);
            }
          }}
          title="Lås huvudskärmen för visuell redigering"
          className="fixed bottom-3 right-3 z-[9998] flex items-center gap-1.5 px-3 py-2 rounded-full bg-background/95 text-foreground border-2 border-border shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 text-sm font-bold backdrop-blur"
        >
          <Lock className="w-4 h-4" />
          Lås skärm
        </button>
      </>
    );
  }

  return <Suspense fallback={<p className="p-6" role="status">Laddar kontrollpanelen…</p>}><DevPanel /></Suspense>;
};

export default Index;

