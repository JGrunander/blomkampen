import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LanguagePractice from "./pages/LanguagePractice";
import Index from "./pages/Index";
import Docs from "./pages/Docs";
import Teckensprak from "./pages/Teckensprak";
import Lander from "./pages/Lander";

import Larare from "./pages/Larare";
import Spela from "./pages/Spela";
import NotFound from "./pages/NotFound";


const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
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
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

