import { Switch, Route, Redirect } from "wouter";
import NotFound from "@/pages/not-found";
import MainLayout from "./layouts/MainLayout";
import MyFlashcards from "./pages/MyFlashcards";
import Explore from "./pages/Explore";
import FocusMode from "./pages/FocusMode";
import Profile from "./pages/Profile";
import ProfileSettings from "./pages/ProfileSettings";
import CountrySettings from "./pages/CountrySettings";
import MoodTracker from "./pages/MoodTracker";
import LandingPage from "./pages/landing-page";
import AuthPage from "./pages/auth-page";
import AuthTest from "./pages/auth-test";
import { AppProvider } from "./context/AppContext";
import { WebSocketProvider } from "./context/WebSocketContext";
import { LanguageProvider } from "./context/LanguageContext";
import { ProtectedRoute, PublicOnlyRoute } from "./lib/protected-route";
import { AuthProvider, useAuth } from "./hooks/use-auth";
import { Loader2 } from "lucide-react";

// Home component to conditionally render content based on auth status
function Home() {
  const { user, isAuthenticated, isLoading } = useAuth();
  
  console.log("Home component: auth state", { isAuthenticated, isLoading, user });
  
  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-border" />
      </div>
    );
  }
  
  // Redirect authenticated users directly to dashboard
  if (isAuthenticated) {
    console.log("Home: User is authenticated, ACİL YÖNLENDİRME: /dashboard");
    window.location.replace("/dashboard");
    return null;
  }
  
  // Show landing page for non-authenticated users
  return <LandingPage />;
}

function Router() {
  // Use simple routing with explicit auth state handling
  return (
    <Switch>
      {/* Protected routes that require authentication */}
      <ProtectedRoute path="/dashboard" component={MyFlashcards} />
      <ProtectedRoute path="/explore" component={Explore} />
      <ProtectedRoute path="/focus" component={FocusMode} />
      <ProtectedRoute path="/profile" component={Profile} />
      <ProtectedRoute path="/mood" component={MoodTracker} />
      <ProtectedRoute path="/settings/profile" component={ProfileSettings} />
      <ProtectedRoute path="/settings/countries" component={CountrySettings} />
      <ProtectedRoute path="/liked" component={() => <Redirect to="/profile" />} />
      <ProtectedRoute path="/saved" component={() => <Redirect to="/profile" />} />
      
      {/* Public routes */}
      <PublicOnlyRoute path="/auth" component={AuthPage} />
      <Route path="/auth-test" component={AuthTest} />
      
      {/* Root path - directly checks auth state and redirects as needed */}
      <Route path="/">
        {() => {
          const { isAuthenticated, isLoading } = useAuth();
          console.log("Route / mounted with auth state:", { isAuthenticated, isLoading });
          
          if (isLoading) {
            return (
              <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-border" />
              </div>
            );
          }
          
          if (isAuthenticated) {
            console.log("/ route ACİL YÖNLENDİRME: /dashboard");
            window.location.replace("/dashboard");
            return null;
          }
          
          return <LandingPage />;
        }}
      </Route>
      
      {/* 404 route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <AppProvider>
          <WebSocketProvider>
            <Router />
          </WebSocketProvider>
        </AppProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
