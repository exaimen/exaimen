import { Switch, Route } from "wouter";
import NotFound from "@/pages/not-found";
import MainLayout from "./layouts/MainLayout";
import MyFlashcards from "./pages/MyFlashcards";
import Explore from "./pages/Explore";
import FocusMode from "./pages/FocusMode";
import Profile from "./pages/Profile";
import { AppProvider } from "./context/AppContext";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";

function Router() {
  return (
    <Switch>
      <Route path="/" component={MyFlashcards} />
      <Route path="/explore" component={Explore} />
      <Route path="/focus" component={FocusMode} />
      <Route path="/profile" component={Profile} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <TooltipProvider>
      <AppProvider>
        <MainLayout>
          <Router />
        </MainLayout>
        <Toaster />
      </AppProvider>
    </TooltipProvider>
  );
}

export default App;
