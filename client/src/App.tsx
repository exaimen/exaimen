import { Switch, Route, Redirect } from "wouter";
import NotFound from "@/pages/not-found";
import MainLayout from "./layouts/MainLayout";
import MyFlashcards from "./pages/MyFlashcards";
import Explore from "./pages/Explore";
import FocusMode from "./pages/FocusMode";
import Profile from "./pages/Profile";
import MoodTracker from "./pages/MoodTracker";
import LandingPage from "./pages/landing-page";
import AuthPage from "./pages/auth-page";
import { AppProvider } from "./context/AppContext";
import { WebSocketProvider } from "./context/WebSocketContext";
import { ProtectedRoute, PublicOnlyRoute } from "./lib/protected-route";
import { AuthProvider, useAuth } from "./hooks/use-auth";
import { Loader2 } from "lucide-react";

// Home component to conditionally render content based on auth status
function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-border" />
      </div>
    );
  }
  
  return isAuthenticated ? (
    <MainLayout>
      <MyFlashcards />
    </MainLayout>
  ) : (
    <LandingPage />
  );
}

function Router() {
  const { user, isAuthenticated, isLoading } = useAuth();
  console.log("Router isAuthenticated:", isAuthenticated);
  console.log("Router user:", user);
  console.log("Router isLoading:", isLoading);

  return (
    <Switch>
      {/* Protected routes that require authentication */}
      <Route path="/dashboard">
        {isAuthenticated ? (
          <MainLayout>
            <MyFlashcards />
          </MainLayout>
        ) : (
          <Redirect to="/auth" />
        )}
      </Route>
      <ProtectedRoute path="/explore" component={Explore} />
      <ProtectedRoute path="/focus" component={FocusMode} />
      <ProtectedRoute path="/profile" component={Profile} />
      <ProtectedRoute path="/mood" component={MoodTracker} />
      
      {/* Public routes */}
      <PublicOnlyRoute path="/auth" component={AuthPage} />
      
      {/* Root path - automatically handles auth state */}
      <Route path="/" component={Home} />
      
      {/* 404 route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <WebSocketProvider>
          <Router />
        </WebSocketProvider>
      </AppProvider>
    </AuthProvider>
  );
}

export default App;
