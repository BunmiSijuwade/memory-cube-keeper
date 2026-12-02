import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { CubeProvider } from "@/context/CubeContext";
import Index from "./pages/Index";
import BuildPage from "./pages/BuildPage";
import CubePage from "./pages/CubePage";
import DashboardPage from "./pages/DashboardPage";
import EventPage from "./pages/EventPage";
import NotFound from "./pages/NotFound";
import { lazy, Suspense } from "react";

// New homepage and studio. The v0.1 homepage lives on at /classic.
const HomeV2 = lazy(() => import("./v2/HomeV2"));
const StudioV2 = lazy(() => import("./v2/StudioV2"));
const ReliveV2 = lazy(() => import("./v2/ReliveV2"));
const RestoreV2 = lazy(() => import("./v2/RestoreV2"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CubeProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Suspense fallback={null}><HomeV2 /></Suspense>} />
            <Route path="/studio" element={<Suspense fallback={null}><StudioV2 /></Suspense>} />
            <Route path="/relive" element={<Suspense fallback={null}><ReliveV2 /></Suspense>} />
            <Route path="/restore" element={<Suspense fallback={null}><RestoreV2 /></Suspense>} />
            <Route path="/classic" element={<Index />} />
            <Route path="/build" element={<BuildPage />} />
            <Route path="/cube" element={<CubePage />} />
            <Route path="/cube/:id" element={<CubePage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/event/:token" element={<EventPage />} />
            <Route path="/v2" element={<Navigate to="/" replace />} />
            <Route path="/v2/studio" element={<Navigate to="/studio" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </CubeProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
