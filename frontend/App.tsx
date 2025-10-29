import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import HomePage from "./pages/HomePage";
import InstitutionPage from "./pages/InstitutionPage";
import RequestPage from "./pages/RequestPage";
import TrackPage from "./pages/TrackPage";
import ChatPage from "./pages/ChatPage";
import { Toaster } from "@/components/ui/toaster";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppInner />
      </BrowserRouter>
      <Toaster />
    </QueryClientProvider>
  );
}

function AppInner() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/chat" element={<ChatPage />} />
      <Route path="/institution/:id" element={<InstitutionPage />} />
      <Route path="/request/:institutionId/:serviceId" element={<RequestPage />} />
      <Route path="/track" element={<TrackPage />} />
    </Routes>
  );
}
