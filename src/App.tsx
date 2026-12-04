import { lazyWithReload } from "@/utils/lazyWithReload";
import {lazy,Suspense} from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
const LanguagePractice=lazyWithReload(()=>import("./pages/LanguagePractice"));
import Index from "./pages/Index";
const SharedEdition = lazyWithReload(() => import("./pages/SharedEdition"));
const DevPanel=lazyWithReload(()=>import("./pages/dev/DevPanel"));
const Docs=lazyWithReload(()=>import("./pages/Docs"));
const Teckensprak=lazyWithReload(()=>import("./pages/Teckensprak"));
const Lander=lazyWithReload(()=>import("./pages/Lander"));

const Larare=lazyWithReload(()=>import("./pages/Larare"));
const Spela=lazyWithReload(()=>import("./pages/Spela"));
import NotFound from "./pages/NotFound";


const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Suspense fallback={<p className="p-6" role="status">Laddar…</p>}><Routes>
          <Route path="/" element={<Index />} />
          <Route path="/dela/*" element={<SharedEdition />} />
          <Route path="/oversikt" element={<DevPanel />} />
          <Route path="/docs/*" element={<Docs />} />
          <Route path="/teckensprak" element={<Teckensprak />} />
          <Route path="/lander" element={<Lander />} />
          <Route path="/titel-preview" element={<Index />} />
          <Route path="/larare" element={<Larare />} />
          <Route path="/spraklekar" element={<Navigate to="/?lang=sv" replace />} />
          <Route path="/ovningar" element={<LanguagePractice />} />
          <Route path="/spela" element={<Spela />} />
          <Route path="/fodelsedag" element={<Navigate to="/" replace />} />
          <Route path="/barnvisor" element={<Navigate to="/" replace />} />

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes></Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;


