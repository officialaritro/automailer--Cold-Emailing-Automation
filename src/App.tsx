import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { ThemeProvider } from "./contexts/ThemeContext";
import { authClient } from "./lib/auth-client";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import CampaignCreatePage from "./pages/CampaignCreatePage";
import CampaignDetailPage from "./pages/CampaignDetailPage";
import SettingsPage from "./pages/SettingsPage";
import { useLenis } from "./hooks/useLenis";

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!session) {
    return <AuthPage />;
  }

  return <>{children}</>;
}

function AppShell({ children }: { children: React.ReactNode }) {
  useLenis();
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background transition-colors duration-300">
        {children}
        <Toaster position="top-right" richColors closeButton />
      </div>
    </ThemeProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<AuthGuard><DashboardPage /></AuthGuard>} />
          <Route path="/campaigns/new" element={<AuthGuard><CampaignCreatePage /></AuthGuard>} />
          <Route path="/campaigns/:id" element={<AuthGuard><CampaignDetailPage /></AuthGuard>} />
          <Route path="/settings" element={<AuthGuard><SettingsPage /></AuthGuard>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;
