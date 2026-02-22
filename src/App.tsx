import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CubeProvider } from "@/context/CubeContext";
import Index from "./pages/Index";
import BuildPage from "./pages/BuildPage";
import CubePage from "./pages/CubePage";
import DashboardPage from "./pages/DashboardPage";
import EventPage from "./pages/EventPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CubeProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/build" element={<BuildPage />} />
            <Route path="/cube" element={<CubePage />} />
            <Route path="/cube/:id" element={<CubePage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/event/:token" element={<EventPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </CubeProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
