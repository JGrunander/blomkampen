import {lazy,Suspense} from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
const LanguagePractice=lazy(()=>import("./pages/LanguagePractice"));
import Index from "./pages/Index";
const Docs=lazy(()=>import("./pages/Docs"));
const Teckensprak=lazy(()=>import("./pages/Teckensprak"));
const Lander=lazy(()=>import("./pages/Lander"));

const Larare=lazy(()=>import("./pages/Larare"));
const Spela=lazy(()=>import("./pages/Spela"));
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
          <Route path="/docs/*" element={<Docs />} />
          <Route path="/teckensprak" element={<Teckensprak />} />
          <Route path="/lander" element={<Lander />} />
          <Route path="/titel-preview" element={<Index />} />
          <Route path="/larare" element={<Larare />} />
          <Route path="/ovningar" element={<LanguagePractice />} />
          <Route path="/spela" element={<Spela />} />

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes></Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

