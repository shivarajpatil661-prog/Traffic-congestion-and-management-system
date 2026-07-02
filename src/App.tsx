import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import Signals from "./pages/Signals.tsx";
import Cameras from "./pages/Cameras.tsx";
import Prediction from "./pages/Prediction.tsx";
import HeatMap from "./pages/HeatMap.tsx";
import Emergency from "./pages/Emergency.tsx";
import Reports from "./pages/Reports.tsx";
import Admin from "./pages/Admin.tsx";
import Layout from "./components/Layout";
import { TrafficProvider } from "./context/TrafficContext";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <TrafficProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/signals" element={<Signals />} />
              <Route path="/cameras" element={<Cameras />} />
              <Route path="/prediction" element={<Prediction />} />
              <Route path="/heatmap" element={<HeatMap />} />
              <Route path="/emergency" element={<Emergency />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/admin" element={<Admin />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        </TrafficProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
