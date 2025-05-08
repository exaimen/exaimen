import { Switch, Route } from "wouter";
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
import { AuthProvider } from "./hooks/use-auth";

function Router() {
  return (
    <Switch>
      <ProtectedRoute path="/" component={MyFlashcards} />
      <ProtectedRoute path="/explore" component={Explore} />
      <ProtectedRoute path="/focus" component={FocusMode} />
      <ProtectedRoute path="/profile" component={Profile} />
      <ProtectedRoute path="/mood" component={MoodTracker} />
      <PublicOnlyRoute path="/landing" component={LandingPage} />
      <PublicOnlyRoute path="/auth" component={AuthPage} />
      <Route path="/" component={LandingPage} /> {/* Default route for unregistered visitors */}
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
