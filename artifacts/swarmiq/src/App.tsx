import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { WalletProvider } from "./contexts/WalletContext";
import { AppLayout } from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import Swap from "./pages/Swap";
import Trade from "./pages/Trade";
import Leaderboard from "./pages/Leaderboard";
import LeaderPool from "./pages/LeaderPool";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
    </div>
  );
  if (!user) return <Redirect to="/login" />;
  return <Component />;
}

function Router() {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();

  // Public routes (login/register) redirect to dashboard if already logged in
  if (!isLoading && user && (location === "/login" || location === "/register")) {
    return <Redirect to="/" />;
  }

  if (location === "/login") return <Login />;
  if (location === "/register") return <Register />;

  return (
    <AppLayout>
      <Switch>
        <Route path="/"            component={() => <ProtectedRoute component={Dashboard} />} />
        <Route path="/chat"        component={() => <ProtectedRoute component={Chat} />} />
        <Route path="/swap"        component={() => <ProtectedRoute component={Swap} />} />
        <Route path="/trade"       component={() => <ProtectedRoute component={Trade} />} />
        <Route path="/leaderboard" component={() => <ProtectedRoute component={Leaderboard} />} />
        <Route path="/leaderpool"  component={() => <ProtectedRoute component={LeaderPool} />} />
        <Route path="/profile"     component={() => <ProtectedRoute component={Profile} />} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WalletProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </WalletProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
