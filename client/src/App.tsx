import { Switch, Route } from "wouter";
import NotFound from "@/pages/not-found";
import MainLayout from "./layouts/MainLayout";
import MyFlashcards from "./pages/MyFlashcards";
import Explore from "./pages/Explore";
import FocusMode from "./pages/FocusMode";
import Profile from "./pages/Profile";
import MoodTracker from "./pages/MoodTracker";
import { AppProvider } from "./context/AppContext";
import { WebSocketProvider } from "./context/WebSocketContext";

function Router() {
  return (
    <Switch>
      <Route path="/" component={MyFlashcards} />
      <Route path="/explore" component={Explore} />
      <Route path="/focus" component={FocusMode} />
      <Route path="/profile" component={Profile} />
      <Route path="/mood" component={MoodTracker} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <AppProvider>
      <WebSocketProvider>
        <MainLayout>
          <Router />
        </MainLayout>
      </WebSocketProvider>
    </AppProvider>
  );
}

export default App;
